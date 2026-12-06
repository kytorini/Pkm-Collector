import { findCardArt } from '../api/pokemonTcg'
import { THIRTIETH_CARDS } from '../data/thirtiethPromos'
import type { ManualCard } from './manualSet'
import { setManualArt, thirtiethPromosId, type TrackedSet } from './trackedSets'

/**
 * Pictures for the built-in sets whose checklist came without them.
 *
 * Their cards are in the card database, filed under their parent sets or its
 * promo set; the checklist just didn't know the image addresses when it was
 * written. So the app asks, once per card, and keeps what it finds on the set
 * itself — which then travels to other devices over sync like any edit.
 *
 * The search hints are read from the built-in list, not the saved copy, so a
 * set added before the hints existed is still covered. A card the database
 * doesn't have yet is asked about again after a few days: new promos reach it
 * late.
 */
const BUILT_IN: Array<{ id: () => string; cards: ManualCard[] }> = [{ id: thirtiethPromosId, cards: THIRTIETH_CARDS }]

const RETRY_AFTER_MS = 3 * 24 * 60 * 60 * 1000
// v2: misses under the stricter first matching are retried rather than waited out.
const missKey = (setId: string, number: string) => `pkm-collector:artMiss2:${setId}:${number}`

function recentlyMissed(setId: string, number: string): boolean {
  try {
    return Date.now() - Number(localStorage.getItem(missKey(setId, number)) ?? 0) < RETRY_AFTER_MS
  } catch {
    return false
  }
}

function noteMiss(setId: string, number: string): void {
  try {
    localStorage.setItem(missKey(setId, number), String(Date.now()))
  } catch {
    /* it will simply be asked about again */
  }
}

let running = false

export async function fillBuiltinArt(sets: readonly TrackedSet[]): Promise<void> {
  if (running) return
  running = true
  try {
    for (const { id, cards } of BUILT_IN) {
      const setId = id()
      const set = sets.find((s) => s.id === setId)
      if (!set?.manualCards) continue
      const hints = new Map(cards.map((c) => [c.number, c.find]))
      const found: Record<string, { image: string; imageLarge: string }> = {}
      for (const card of set.manualCards) {
        const where = hints.get(card.number)
        if (card.image || !where || recentlyMissed(setId, card.number)) continue
        const art = await findCardArt(card.name, where, card.number).catch(() => null)
        if (art) found[card.number] = { image: art.small, imageLarge: art.large }
        else noteMiss(setId, card.number)
      }
      setManualArt(setId, found)
    }
  } finally {
    running = false
  }
}
