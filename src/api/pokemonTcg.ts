import type { ApiCard } from '../types'
import { idbGet, idbSet, idbDelete } from '../lib/idb'

const BASE_URL = 'https://api.pokemontcg.io/v2'
const API_KEY_STORAGE = 'pkm-collector:apiKey'

/** Card text/art never changes; prices ride along on the same payload. */
const CARDS_TTL_MS = 30 * 24 * 60 * 60 * 1000
/** Prices are stale-ish after a day, so we re-fetch in the background. */
const PRICES_TTL_MS = 24 * 60 * 60 * 1000

export interface CachedSet {
  setId: string
  cards: ApiCard[]
  fetchedAt: number
}

export interface ApiSetMeta {
  id: string
  name: string
  series?: string
  releaseDate: string
  printedTotal: number
  total: number
  images: { symbol: string; logo: string }
}

export function getApiKey(): string {
  return localStorage.getItem(API_KEY_STORAGE) ?? import.meta.env.VITE_POKEMONTCG_API_KEY ?? ''
}

export function setApiKey(key: string): void {
  const trimmed = key.trim()
  if (trimmed) localStorage.setItem(API_KEY_STORAGE, trimmed)
  else localStorage.removeItem(API_KEY_STORAGE)
}

function headers(): HeadersInit {
  const key = getApiKey()
  return key ? { 'X-Api-Key': key } : {}
}

/** A request that never returns would otherwise leave the UI on "Loading…". */
const REQUEST_TIMEOUT_MS = 25_000

/** Server errors and dropped connections are usually transient here. */
const MAX_ATTEMPTS = 3
const RETRY_BASE_MS = 800

/** Marks the errors worth trying again, so permanent ones fail fast. */
class TransientError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'TransientError'
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function getJson<T>(path: string): Promise<T> {
  let lastError: unknown
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      return await requestJson<T>(path)
    } catch (err) {
      lastError = err
      if (!(err instanceof TransientError) || attempt === MAX_ATTEMPTS) throw err
      // Back off so a struggling API isn't hammered: 0.8s, then 1.6s.
      await wait(RETRY_BASE_MS * 2 ** (attempt - 1))
    }
  }
  throw lastError
}

async function requestJson<T>(path: string): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: headers(),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch (err) {
    // fetch only rejects for transport-level problems, and the browser hides
    // the detail — so name the likely causes rather than saying "failed".
    if (err instanceof DOMException && err.name === 'TimeoutError') {
      throw new TransientError(`The Pokémon TCG API didn't respond within ${REQUEST_TIMEOUT_MS / 1000}s. It may be down or slow right now.`)
    }
    throw new TransientError(
      'Could not reach the Pokémon TCG API (api.pokemontcg.io). Check your connection — if you are online, the API itself may be down.',
    )
  }

  if (!res.ok) {
    if (res.status === 429) {
      throw new Error('Pokémon TCG API rate limit reached. Add a free API key in Settings, or try again later.')
    }
    if (res.status === 401 || res.status === 403) {
      throw new Error(`Pokémon TCG API rejected the request (${res.status}). If you set an API key in Settings, check it — or clear it and try without one.`)
    }
    if (res.status >= 500) {
      throw new TransientError(`The Pokémon TCG API is having trouble (${res.status}). This is on their end — it usually passes; try again shortly.`)
    }
    throw new Error(`Pokémon TCG API returned ${res.status}.`)
  }

  try {
    return (await res.json()) as T
  } catch {
    throw new Error('The Pokémon TCG API returned a response that could not be read as JSON.')
  }
}

/** One cheap request, for reporting what the API is actually doing. */
export interface ConnectionCheck {
  ok: boolean
  detail: string
  status?: number
  ms: number
}

export async function checkConnection(): Promise<ConnectionCheck> {
  const started = performance.now()
  try {
    const res = await fetch(`${BASE_URL}/sets?q=id:base1&pageSize=1`, {
      headers: headers(),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    const ms = Math.round(performance.now() - started)
    if (!res.ok) return { ok: false, detail: `API responded ${res.status} ${res.statusText}`, status: res.status, ms }
    const body = (await res.json()) as { data?: unknown[] }
    const count = Array.isArray(body.data) ? body.data.length : 0
    return { ok: count > 0, detail: count > 0 ? `API reachable, responded in ${ms}ms` : 'API responded but returned no data', status: res.status, ms }
  } catch (err) {
    const ms = Math.round(performance.now() - started)
    if (err instanceof DOMException && err.name === 'TimeoutError') {
      return { ok: false, detail: `No response within ${REQUEST_TIMEOUT_MS / 1000}s`, ms }
    }
    return { ok: false, detail: `Could not connect${navigator.onLine ? '' : ' — this device reports it is offline'}`, ms }
  }
}

/**
 * Every English set there is, for choosing which ones to track.
 *
 * One request rather than a search: the list is about 170 sets and a few tens
 * of kilobytes, and having all of it makes the picker's own filtering instant
 * and free of a round trip per keystroke.
 */
export async function listPokemonTcgSets(): Promise<ApiSetMeta[]> {
  const body = await getJson<{ data: ApiSetMeta[] }>('/sets?pageSize=250&orderBy=releaseDate')
  return Array.isArray(body.data) ? body.data.filter((s) => typeof s?.id === 'string') : []
}

/**
 * Cards across every set — including ones you don't track.
 *
 * The collection's own search only knows the sets you've downloaded, which is
 * right for "where am I on this set" and useless for "I bought a Van Gogh
 * Pikachu". This asks the API instead, so a single can be found before its
 * set is anything to this app.
 *
 * Crucially it searches the set's name too. "Van Gogh pikachu" is how anyone
 * would look for that card, and no card is *named* that: "Van Gogh" is the
 * set and "Pikachu with Grey Felt Hat" is the card. Matching names alone
 * found nothing at all.
 */
export async function findCardsByName(query: string): Promise<ApiCard[]> {
  const q = query.trim()
  if (q.length < 2) return []
  const tokens = q.split(/\s+/).map((t) => t.replace(/["\\()]/g, '')).filter(Boolean)
  if (tokens.length === 0) return []

  // Every word has to match something, but each is free to match the card or
  // the set it came from.
  const precise = tokens.map((t) => `(name:*${t}* OR set.name:*${t}*)`).join(' ')
  const found = await search(precise)
  if (found.length > 0) return found

  /*
   * Nothing, which may mean the card isn't there or may mean the API didn't
   * take that query. Fall back to the plainest form it certainly takes —
   * one field, one term — on the word most likely to be distinctive, and let
   * the caller sift the rest.
   */
  const longest = [...tokens].sort((a, b) => b.length - a.length)[0]
  const wide = await search(`name:*${longest}*`)
  if (wide.length > 0) return wide
  return search(`set.name:*${longest}*`)
}

/**
 * The database's own picture of one card, for a hand-built checklist that has
 * none: found by name in the set it's filed under, then pinned down by number.
 * `where` is that set's name, or "promo" for a Mega Evolution Black Star promo.
 */
export async function findCardArt(
  name: string,
  where: string,
  number: string,
): Promise<{ small: string; large: string } | null> {
  /*
   * Compared on digits alone: promo numbers are written "094", "94" or
   * "MEP094" depending on who wrote them, and a set number as "063/128".
   */
  const digits = (n: string) => (n.split('/')[0].match(/\d+/)?.[0] ?? '').replace(/^0+(?=\d)/, '')
  const want = digits(number)
  const quoted = name.replace(/["\\]/g, '')
  const promo = where === 'promo'
  const isPromoSet = (c: ApiCard) => /promo/i.test(c.set.name) || /^mep/i.test(c.set.id)
  const inSet = (c: ApiCard) => c.set.name.toLowerCase() === where.toLowerCase()
  // Narrowest first; the last asks by name alone and sifts the answer here,
  // in case the database names the set differently than expected.
  const queries = promo
    ? [`name:"${quoted}" set.name:*Promo*`, `name:"${quoted}" set.id:mep*`, `name:"${quoted}"`]
    : [`name:"${quoted}" set.name:"${where.replace(/["\\]/g, '')}"`, `name:"${quoted}"`]
  for (const q of queries) {
    const found = await search(q)
    const match = found.find(
      (c) => digits(c.number) === want && (promo ? isPromoSet(c) : inSet(c)) && c.images?.small,
    )
    if (match) return { small: match.images.small, large: match.images.large || match.images.small }
  }
  return null
}

async function search(q: string): Promise<ApiCard[]> {
  try {
    const body = await getJson<{ data: ApiCard[] }>(
      `/cards?q=${encodeURIComponent(q)}&pageSize=250&orderBy=-set.releaseDate`,
    )
    return Array.isArray(body.data) ? body.data.filter((c) => typeof c?.id === 'string') : []
  } catch {
    // A query this API won't parse is a 400, not an outage. The caller has
    // another shape to try, and a thrown error would stop it trying.
    return []
  }
}

/** Fetches every card in a set, following pagination. */
async function fetchAllCards(setId: string): Promise<ApiCard[]> {
  const cards: ApiCard[] = []
  const pageSize = 250
  for (let page = 1; page <= 10; page++) {
    const body = await getJson<{ data: ApiCard[]; totalCount: number }>(
      `/cards?q=set.id:${encodeURIComponent(setId)}&page=${page}&pageSize=${pageSize}`,
    )
    cards.push(...body.data)
    if (body.data.length < pageSize) break
  }
  return sortCards(cards)
}

/** Card numbers are strings ("4", "H12", "SH1") — sort numerically where we can. */
export function sortCards(cards: ApiCard[]): ApiCard[] {
  return [...cards].sort((a, b) => {
    const na = parseInt(a.number.replace(/\D/g, ''), 10)
    const nb = parseInt(b.number.replace(/\D/g, ''), 10)
    const pa = a.number.replace(/[0-9]/g, '')
    const pb = b.number.replace(/[0-9]/g, '')
    if (pa !== pb) return pa.localeCompare(pb)
    if (Number.isNaN(na) || Number.isNaN(nb)) return a.number.localeCompare(b.number)
    return na - nb
  })
}

export interface LoadResult {
  cards: ApiCard[]
  fetchedAt: number
  fromCache: boolean
}

/**
 * Returns a set's cards, preferring the local cache. Pass `force` to bypass it
 * (the "Refresh prices" button). `stale` tells the caller the prices are older
 * than a day so it can refresh in the background.
 */
export async function loadSetCards(setId: string, force = false): Promise<LoadResult> {
  const cacheKey = `cards:${setId}`
  if (!force) {
    const cached = await idbGet<CachedSet>(cacheKey)
    if (cached && Date.now() - cached.fetchedAt < CARDS_TTL_MS) {
      return { cards: cached.cards, fetchedAt: cached.fetchedAt, fromCache: true }
    }
  }
  try {
    const cards = await fetchAllCards(setId)
    const fetchedAt = Date.now()
    await idbSet(cacheKey, { setId, cards, fetchedAt } satisfies CachedSet)
    return { cards, fetchedAt, fromCache: false }
  } catch (err) {
    // Offline or rate-limited: fall back to whatever we have rather than
    // showing an empty binder.
    const cached = await idbGet<CachedSet>(cacheKey)
    if (cached) return { cards: cached.cards, fetchedAt: cached.fetchedAt, fromCache: true }
    throw err
  }
}

export function pricesAreStale(fetchedAt: number): boolean {
  return Date.now() - fetchedAt > PRICES_TTL_MS
}

export async function dropSetCache(setId: string): Promise<void> {
  await idbDelete(`cards:${setId}`)
}

export async function loadSetMeta(setId: string): Promise<ApiSetMeta | undefined> {
  const cacheKey = `set:${setId}`
  const cached = await idbGet<{ meta: ApiSetMeta; fetchedAt: number }>(cacheKey)
  if (cached && Date.now() - cached.fetchedAt < CARDS_TTL_MS) return cached.meta
  try {
    const body = await getJson<{ data: ApiSetMeta }>(`/sets/${encodeURIComponent(setId)}`)
    await idbSet(cacheKey, { meta: body.data, fetchedAt: Date.now() })
    return body.data
  } catch {
    return cached?.meta
  }
}

/** Cache-only read, used to hydrate the app on start without hitting the network. */
export async function readCachedSet(setId: string): Promise<CachedSet | undefined> {
  return idbGet<CachedSet>(`cards:${setId}`)
}
