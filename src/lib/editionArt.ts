import { useEffect, useState } from 'react'
import { baseSetUnlimitedPhoto, stampAt } from '../data/editionStamps'
import { eraseStamp } from './eraseStamp'
import { idbGet, idbSet } from './idb'
import type { ApiCard, SetVariant } from '../types'

/**
 * The picture for one edition of a vintage card.
 *
 * The card database has one scan per card, and for every set printed in 1st
 * Edition that scan is a 1st Edition copy, stamp and all. So switching a card
 * to Unlimited used to show the same stamped card, and nothing on screen said
 * which edition was open.
 *
 * - 1st Edition: the scan as it is.
 * - Unlimited Base Set: TCGplayer's photo of the Unlimited card, the one set
 *   it lists per edition. That photo has the drop shadow beside the art box,
 *   which a painted-out scan can't have.
 * - Every other Unlimited copy, and Shadowless: the scan with its stamp
 *   painted out. Base Set's scan is a 1st Edition Shadowless print, so with
 *   the stamp gone it is a true Shadowless picture.
 *
 * The painting happens here on the device, once per picture, and the result
 * is kept in IndexedDB; after that it shows as fast as any other image.
 */

const PAINTED = 'stampless:v1:'

/** Where the image comes from for this card in this run. */
function plan(card: ApiCard, variant: SetVariant | undefined, large: boolean) {
  const scan = large ? card.images.large || card.images.small : card.images.small
  if (!variant || variant.id === 'first-edition') return { src: scan }
  if (variant.id !== 'unlimited' && variant.id !== 'shadowless') return { src: scan }
  const stamp = stampAt(card.set.id, card.number)
  if (!stamp) return { src: scan }
  if (card.set.id === 'base1' && variant.id === 'unlimited') {
    const photo = baseSetUnlimitedPhoto(card.number)
    if (photo) return { src: large ? photo.large : photo.small }
  }
  return { src: scan, stamp }
}

/** Where this run's picture comes from, for saying so beside it. */
export function artSource(card: ApiCard, variant: SetVariant | undefined): 'scan' | 'photo' | 'painted' {
  const { src, stamp } = plan(card, variant, true)
  if (stamp) return 'painted'
  return src !== (card.images.large || card.images.small) ? 'photo' : 'scan'
}

const ready = new Map<string, string>()
const pending = new Map<string, Promise<string | null>>()
const failed = new Set<string>()
let running = 0
const queue: Array<() => void> = []

/** At most two paint jobs at once, so a grid of 100 cards doesn't stall the phone. */
async function slot<T>(job: () => Promise<T>): Promise<T> {
  if (running >= 2) await new Promise<void>((go) => queue.push(go))
  running++
  try {
    return await job()
  } finally {
    running--
    queue.shift()?.()
  }
}

async function paint(src: string, stamp: [number, number]): Promise<string | null> {
  const key = PAINTED + src
  const kept = await idbGet<Blob>(key)
  if (kept instanceof Blob) return URL.createObjectURL(kept)
  return slot(async () => {
    // Its own address: the offline cache keeps <img> loads in a form a canvas
    // may not read, so this asks the image host directly, which allows it.
    const res = await fetch(`${src}${src.includes('?') ? '&' : '?'}paint=1`, { mode: 'cors' })
    if (!res.ok) return null
    const bitmap = await createImageBitmap(await res.blob())
    const canvas = document.createElement('canvas')
    canvas.width = bitmap.width
    canvas.height = bitmap.height
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    ctx.drawImage(bitmap, 0, 0)
    bitmap.close?.()
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
    eraseStamp(pixels.data, canvas.width, canvas.height, stamp[0], stamp[1])
    ctx.putImageData(pixels, 0, 0)
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.9))
    if (!blob) return null
    await idbSet(key, blob)
    return URL.createObjectURL(blob)
  })
}

/**
 * The address to show for this card in this run. A picture still being
 * painted shows nothing rather than the stamped scan, so a stamp never
 * flashes up on a card that hasn't got one.
 */
export function useEditionArt(card: ApiCard, variant: SetVariant | undefined, large: boolean): { src: string; waiting: boolean } {
  const { src, stamp } = plan(card, variant, large)
  const key = stamp ? src : ''
  const [, rerender] = useState(0)

  useEffect(() => {
    if (!key || ready.has(key) || failed.has(key)) return
    let live = true
    let job = pending.get(key)
    if (!job) {
      job = paint(src, stamp!).catch(() => null)
      pending.set(key, job)
    }
    job.then((url) => {
      pending.delete(key)
      if (url) ready.set(key, url)
      else failed.add(key)
      if (live) rerender((n) => n + 1)
    })
    return () => {
      live = false
    }
    // The stamp position follows from src; no need to watch it separately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  if (!key) return { src, waiting: false }
  const painted = ready.get(key)
  if (painted) return { src: painted, waiting: false }
  // Painting failed (offline, an old browser): the scan beats an empty card.
  if (failed.has(key)) return { src, waiting: false }
  return { src: '', waiting: true }
}
