import { UNLIMITED } from './vintageSets'
import type { ManualCard } from '../lib/manualSet'
import type { SetVariant } from '../types'

/**
 * The 2026 First Partner Illustration Collection: every region's three
 * starters as Mega Evolution Black Star promos (MEP 037–063), each with the
 * 30th anniversary logo, released in three series of nine — Kanto, Sinnoh and
 * Alola; Johto, Unova and Galar; Hoenn, Kalos and Paldea.
 *
 * Numbers, names and pictures from TCGplayer's MEP listings, December 2026.
 */
export const FIRST_PARTNER_SOURCE_ID = 'first-partner-2026'
export const FIRST_PARTNER_NAME = 'First Partner Collection'

const tcgplayer = (productId: number) => ({
  image: `https://tcgplayer-cdn.tcgplayer.com/product/${productId}_400w.jpg`,
  imageLarge: `https://tcgplayer-cdn.tcgplayer.com/product/${productId}_in_1000x1000.jpg`,
})

export const FIRST_PARTNER_CARDS: ManualCard[] = [
  { number: '037', name: 'Bulbasaur', rarity: 'Series 1 · Kanto', ...tcgplayer(684461) },
  { number: '038', name: 'Charmander', rarity: 'Series 1 · Kanto', ...tcgplayer(684462) },
  { number: '039', name: 'Squirtle', rarity: 'Series 1 · Kanto', ...tcgplayer(684463) },
  { number: '040', name: 'Turtwig', rarity: 'Series 1 · Sinnoh', ...tcgplayer(684464) },
  { number: '041', name: 'Chimchar', rarity: 'Series 1 · Sinnoh', ...tcgplayer(684465) },
  { number: '042', name: 'Piplup', rarity: 'Series 1 · Sinnoh', ...tcgplayer(684466) },
  { number: '043', name: 'Rowlet', rarity: 'Series 1 · Alola', ...tcgplayer(684467) },
  { number: '044', name: 'Litten', rarity: 'Series 1 · Alola', ...tcgplayer(684468) },
  { number: '045', name: 'Popplio', rarity: 'Series 1 · Alola', ...tcgplayer(684469) },
  { number: '046', name: 'Chikorita', rarity: 'Series 2 · Johto', ...tcgplayer(699870) },
  { number: '047', name: 'Cyndaquil', rarity: 'Series 2 · Johto', ...tcgplayer(699871) },
  { number: '048', name: 'Totodile', rarity: 'Series 2 · Johto', ...tcgplayer(699872) },
  { number: '049', name: 'Snivy', rarity: 'Series 2 · Unova', ...tcgplayer(699873) },
  { number: '050', name: 'Tepig', rarity: 'Series 2 · Unova', ...tcgplayer(699874) },
  { number: '051', name: 'Oshawott', rarity: 'Series 2 · Unova', ...tcgplayer(699875) },
  { number: '052', name: 'Grookey', rarity: 'Series 2 · Galar', ...tcgplayer(699876) },
  { number: '053', name: 'Scorbunny', rarity: 'Series 2 · Galar', ...tcgplayer(699877) },
  { number: '054', name: 'Sobble', rarity: 'Series 2 · Galar', ...tcgplayer(699878) },
  { number: '055', name: 'Treecko', rarity: 'Series 3 · Hoenn', ...tcgplayer(709969) },
  { number: '056', name: 'Torchic', rarity: 'Series 3 · Hoenn', ...tcgplayer(709970) },
  { number: '057', name: 'Mudkip', rarity: 'Series 3 · Hoenn', ...tcgplayer(709971) },
  { number: '058', name: 'Chespin', rarity: 'Series 3 · Kalos', ...tcgplayer(709972) },
  { number: '059', name: 'Fennekin', rarity: 'Series 3 · Kalos', ...tcgplayer(709973) },
  { number: '060', name: 'Froakie', rarity: 'Series 3 · Kalos', ...tcgplayer(709974) },
  { number: '061', name: 'Sprigatito', rarity: 'Series 3 · Paldea', ...tcgplayer(709975) },
  { number: '062', name: 'Fuecoco', rarity: 'Series 3 · Paldea', ...tcgplayer(709976) },
  { number: '063', name: 'Quaxly', rarity: 'Series 3 · Paldea', ...tcgplayer(709977) },
]

export const FIRST_PARTNER_RUN: SetVariant = {
  ...UNLIMITED,
  label: 'Promo',
  short: 'Promo',
  genericFallback: false,
  note: 'A Black Star promo from the First Partner Illustration Collection.',
}
