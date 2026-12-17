import { convertEurToUsd } from './fx'
import { nearMintPrice } from './justTcgPrices'
import { AUTO, JUSTTCG_NM, isRecorded, labelFor, matchesVariant, readBucket, recordedKey, recordedPrice } from './priceSources'
import { variantRuleKey, type PriceRules } from './priceRules'
import type { PriceSourceId } from './priceSources'
import type { ApiCard, CollectionEntry, SetVariant, TcgPriceBucket } from '../types'

export interface VariantPrice {
  /** Best available "what it trades at" number, in USD. */
  market: number | null
  low: number | null
  high: number | null
  /** Which TCGplayer bucket this came from, e.g. "1stEditionHolofoil". */
  bucket: string | null
  /** True when the bucket does not exactly match the variation (Shadowless). */
  approximate: boolean
  updatedAt?: string
  url?: string
  /** Everything is reported in USD; euro sources are converted. */
  currency: 'USD'
  /** True when the figure came from a euro source and was converted. */
  converted?: boolean
  /** The source that produced this figure, for the UI to name. */
  sourceId: PriceSourceId
  /**
   * True when a source was chosen explicitly and has nothing for this card.
   * Distinguishes "no price anywhere" from "no price from the feed you picked",
   * which is the difference between a gap and a bad choice of source.
   */
  sourceEmpty?: boolean
}

const EMPTY: VariantPrice = { market: null, low: null, high: null, bucket: null, approximate: false, currency: 'USD', sourceId: AUTO }

const toUsd = (value: number | null | undefined): number | null =>
  value == null ? null : convertEurToUsd(value)

/** Market price only — see readBucket for why never mid or low. */
const pick = (bucket: TcgPriceBucket): number | null => readBucket(bucket)

/**
 * Which source applies to one slot, most specific first: the card's own
 * choice, else this print run's, else the set's, else the collection's, else
 * automatic.
 */
export function resolveSourceId(
  setId: string,
  variantId: string,
  entry: CollectionEntry | undefined,
  rules: PriceRules,
): PriceSourceId {
  return (
    entry?.priceSource ??
    rules.byVariant?.[variantRuleKey(setId, variantId)] ??
    rules.bySet[setId] ??
    rules.collection ??
    AUTO
  )
}

/**
 * A price reader bound to the current rules and collection. Passing this
 * around keeps every total, tile and panel reading the same sources.
 */
export type PriceResolver = (card: ApiCard, variant: SetVariant) => VariantPrice

export function makePriceResolver(
  rules: PriceRules,
  entryFor: (cardId: string, variantId: string) => CollectionEntry | undefined,
): PriceResolver {
  return (card, variant) => {
    const entry = entryFor(card.id, variant.id)
    return priceFor(card, variant, {
      source: resolveSourceId(card.set.id, variant.id, entry, rules),
      entry,
    })
  }
}

export interface PriceOptions {
  source?: PriceSourceId
  entry?: CollectionEntry
}

/**
 * Resolves the market price for one card in one print variation.
 *
 * On 'auto' this walks the variation's preferred TCGplayer buckets and then
 * its permitted fallback. Any other source is read literally: if the bucket
 * you picked has nothing for this card, the answer is "nothing", not a
 * quietly substituted figure from a different print run.
 */
export function priceFor(card: ApiCard, variant: SetVariant, options: PriceOptions = {}): VariantPrice {
  const source = options.source ?? AUTO

  if (isRecorded(source)) {
    const value = recordedPrice(options.entry, recordedKey(source))
    if (value == null) {
      return { ...EMPTY, url: card.tcgplayer?.url, sourceId: source, sourceEmpty: true }
    }
    return {
      market: value,
      low: null,
      high: null,
      // A figure you read off the site itself is not an approximation of it.
      bucket: `${labelFor(source)} price you recorded`,
      approximate: false,
      url: card.tcgplayer?.url,
      currency: 'USD',
      sourceId: source,
    }
  }

  if (source.startsWith('tcg:')) {
    const key = source.slice(4)
    const value = readBucket(card.tcgplayer?.prices?.[key])
    if (value == null) {
      return { ...EMPTY, url: card.tcgplayer?.url, sourceId: source, sourceEmpty: true }
    }
    const bucket = card.tcgplayer?.prices?.[key]
    return {
      market: value,
      low: bucket?.low ?? null,
      high: bucket?.high ?? null,
      bucket: key,
      // A hand-picked bucket from another print run is a reference, not a quote.
      approximate: !matchesVariant(source, variant) || Boolean(variant.approximatePrice),
      updatedAt: card.tcgplayer?.updatedAt,
      url: card.tcgplayer?.url,
      currency: 'USD',
      sourceId: source,
    }
  }

  if (source === JUSTTCG_NM) {
    return justTcgPrice(card, variant, source) ?? { ...EMPTY, url: card.tcgplayer?.url, sourceId: source, sourceEmpty: true }
  }

  if (source.startsWith('cm:')) {
    const stat = source.slice(3) as 'trendPrice' | 'averageSellPrice' | 'lowPrice'
    const value = card.cardmarket?.prices?.[stat]
    if (value == null) {
      return { ...EMPTY, url: card.cardmarket?.url, sourceId: source, sourceEmpty: true }
    }
    return {
      market: toUsd(value),
      low: toUsd(card.cardmarket?.prices?.lowPrice),
      high: null,
      bucket: `cardmarket ${labelFor(source).toLowerCase()}`,
      // Cardmarket quotes a set-wide figure, not a per-print-run one.
      approximate: true,
      converted: true,
      updatedAt: card.cardmarket?.updatedAt,
      url: card.cardmarket?.url,
      currency: 'USD',
      sourceId: source,
    }
  }

  return autoPrice(card, variant)
}

/** TCGplayer's market price for this run, from its own buckets only. */
function tcgMarket(card: ApiCard, variant: SetVariant): number | null {
  const buckets = card.tcgplayer?.prices ?? {}
  for (const key of variant.priceKeys) {
    const bucket = buckets[key]
    const value = bucket ? pick(bucket) : null
    if (value != null) return value
  }
  return null
}

/** JustTCG's near-mint figure, when it has one for this card and run. */
function justTcgPrice(card: ApiCard, variant: SetVariant, sourceId: PriceSourceId): VariantPrice | null {
  const nm = nearMintPrice(card, variant)
  if (!nm) return null
  return {
    market: nm.price,
    low: null,
    high: null,
    bucket: `JustTCG near mint · ${nm.printing}`,
    approximate: false,
    url: card.tcgplayer?.url,
    currency: 'USD',
    sourceId,
  }
}

function autoPrice(card: ApiCard, variant: SetVariant): VariantPrice {
  // Near mint by condition first: the figure a collection is valued at. The
  // TCGplayer market price below mixes every condition sold.
  const nm = justTcgPrice(card, variant, AUTO)
  // A near-mint copy doesn't sell for less than half what copies in every
  // condition average. When JustTCG says it does, it has matched the wrong
  // listing (a stray printing, a different card on the same number), so the
  // market price stands instead.
  const market = tcgMarket(card, variant)
  if (nm && !(market != null && nm.market != null && nm.market < market * 0.5)) return nm

  const buckets = card.tcgplayer?.prices ?? {}
  for (const key of variant.priceKeys) {
    const bucket = buckets[key]
    if (bucket && pick(bucket) != null) {
      return {
        market: pick(bucket),
        low: bucket.low ?? null,
        high: bucket.high ?? null,
        bucket: key,
        approximate: Boolean(variant.approximatePrice),
        updatedAt: card.tcgplayer?.updatedAt,
        url: card.tcgplayer?.url,
        currency: 'USD',
        sourceId: AUTO,
      }
    }
  }

  // The variation's own buckets are missing. Only variations that trade close
  // to the set's baseline may borrow a generic price — never fall back onto
  // another variation's bucket, which would price an Unlimited Charizard off
  // the 1st Edition listing.
  if (!variant.genericFallback) return { ...EMPTY, url: card.tcgplayer?.url }

  const cm = card.cardmarket?.prices
  const cmPrice = cm?.trendPrice ?? cm?.averageSellPrice ?? null
  if (cmPrice != null) {
    // Cardmarket quotes euros. Convert so this can be added to USD prices
    // without producing a total that means nothing.
    return {
      market: toUsd(cmPrice),
      low: toUsd(cm?.lowPrice),
      high: null,
      bucket: 'cardmarket',
      approximate: true,
      converted: true,
      updatedAt: card.cardmarket?.updatedAt,
      url: card.cardmarket?.url,
      currency: 'USD',
      sourceId: AUTO,
    }
  }

  return { ...EMPTY, url: card.tcgplayer?.url }
}

export function formatMoney(value: number | null | undefined, currency: 'USD' = 'USD'): string {
  if (value == null || Number.isNaN(value)) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: value >= 100 ? 0 : 2,
  }).format(value)
}
