import { UNLIMITED } from './vintageSets'
import type { ManualCard } from '../lib/manualSet'
import type { SetVariant } from '../types'

/**
 * The 30th anniversary's extras, as one set: the Mega Evolution Black Star
 * Promos that came with 30th Celebration products, and the cards reprinted
 * with the "What's Your Favorite?" 30th anniversary stamp as store purchase
 * bonuses through 2026.
 *
 * No feed lists either group as a set. The promos sit among a hundred other
 * MEP numbers, and the stamped cards share their numbers with their sets'
 * ordinary prints. Promo numbers are kept as printed ("094"); stamped cards
 * keep their set number ("063/128"), with the set named beside it.
 *
 * Gathered from collector checklists in December 2026. Victini and Zeraora
 * (102, 103) rest on a single source. More promos and stamps are still being
 * released; adding them here adds them to every copy of the set.
 */
export const THIRTIETH_SOURCE_ID = 'thirtieth-promos'
export const THIRTIETH_NAME = '30th Promos & Stamps'

export const THIRTIETH_CARDS: ManualCard[] = [
  { number: '094', name: 'Alolan Exeggutor', rarity: 'Promo · Tech Sticker Collection', find: 'promo' },
  { number: '095', name: 'Lucario', rarity: 'Promo · Tech Sticker Collection', find: 'promo' },
  { number: '096', name: 'Moltres', rarity: 'Promo · Poster Collection', find: 'promo' },
  { number: '097', name: 'Articuno', rarity: 'Promo · Poster Collection', find: 'promo' },
  { number: '098', name: 'Zapdos', rarity: 'Promo · Poster Collection', find: 'promo' },
  { number: '099', name: 'Greninja ex', rarity: 'Promo · Greninja ex Tin', find: 'promo' },
  { number: '100', name: 'Sylveon ex', rarity: 'Promo · Sylveon ex Tin', find: 'promo' },
  { number: '101', name: 'Nidorina', rarity: 'Promo · Elite Trainer Box', find: 'promo' },
  { number: '102', name: 'Victini', rarity: 'Promo', find: 'promo' },
  { number: '103', name: 'Zeraora', rarity: 'Promo', find: 'promo' },
  { number: '104', name: 'Mewtwo', rarity: 'Promo · Figure Collection', find: 'promo' },
  { number: '105', name: 'Mew', rarity: 'Promo · Figure Collection', find: 'promo' },
  { number: '106', name: 'Ditto', rarity: 'Promo · Ditto Premium Collection', find: 'promo' },
  { number: '107', name: 'Pikachu ex', rarity: 'Promo · Ultra-Premium Collection (Day)', find: 'promo' },
  { number: '108', name: 'Espeon ex', rarity: 'Promo · Ultra-Premium Collection (Day)', find: 'promo' },
  { number: '109', name: 'Pikachu ex', rarity: 'Promo · Ultra-Premium Collection (Night)', find: 'promo' },
  { number: '110', name: 'Umbreon ex', rarity: 'Promo · Ultra-Premium Collection (Night)', find: 'promo' },
  { number: '063/128', name: 'Mewtwo', rarity: '30th Celebration · What’s Your Favorite? stamp', find: '30th Celebration' },
  { number: '012/084', name: 'Armarouge', rarity: 'Pitch Black · What’s Your Favorite? stamp', find: 'Pitch Black' },
  { number: '020/084', name: 'Primarina', rarity: 'Pitch Black · What’s Your Favorite? stamp', find: 'Pitch Black' },
  { number: '056/084', name: 'Zarude', rarity: 'Pitch Black · What’s Your Favorite? stamp', find: 'Pitch Black' },
  { number: '026/103', name: 'Kyogre', rarity: 'Delta Reign · What’s Your Favorite? stamp', find: 'Delta Reign' },
  { number: '045/103', name: 'Giratina', rarity: 'Delta Reign · What’s Your Favorite? stamp', find: 'Delta Reign' },
  { number: '053/103', name: 'Groudon', rarity: 'Delta Reign · What’s Your Favorite? stamp', find: 'Delta Reign' },
]

/** One run: each card here exists in one form. */
export const THIRTIETH_RUN: SetVariant = {
  ...UNLIMITED,
  label: 'Promo',
  short: 'Promo',
  genericFallback: false,
  note: 'A promo number, or the "What’s Your Favorite?" stamp on the artwork.',
}
