import { UNLIMITED } from './vintageSets'
import type { ManualCard } from '../lib/manualSet'
import type { SetVariant } from '../types'

/**
 * The 30th anniversary's extras, as one set: the Mega Evolution Black Star
 * Promos that came with 30th Celebration products, and the cards reprinted
 * with the "What's Your Favorite?" 30th anniversary stamp as store purchase
 * bonuses through 2026, and the two Pokémon Day 2026 stamps: Pikachu in
 * the Pokémon Day 2026 Collection, Bulbasaur at store events.
 *
 * No feed lists either group as a set. The promos sit among a hundred other
 * MEP numbers, and the stamped cards share their numbers with their sets'
 * ordinary prints. Promo numbers are kept as printed ("094"); stamped cards
 * keep their set number ("063/128"), with the set named beside it.
 *
 * Gathered from collector checklists in December 2026; promo pictures from
 * PokéCottage's 30th anniversary card list, stamped pictures from TCGplayer's
 * listings of each "What's Your Favorite Stamp" product, which also confirms Victini and
 * Zeraora (the Espeon ex and Umbreon ex decks) and lists the Pokémon Center
 * stamped Nidorina, and the two Pokémon Day 2026 cards (retailer listings
 * for the Collection, and Notebookcheck on the Bulbasaur store promo). More promos and stamps are still being released; adding
 * them here adds them to every copy of the set.
 */
export const THIRTIETH_SOURCE_ID = 'thirtieth-promos'
export const THIRTIETH_NAME = '30th Promos & Stamps'

/** TCGplayer's photo of a stamped print: the stamp shows, unlike the parent card's scan. */
const tcgplayer = (productId: number) => ({
  image: `https://tcgplayer-cdn.tcgplayer.com/product/${productId}_400w.jpg`,
  imageLarge: `https://tcgplayer-cdn.tcgplayer.com/product/${productId}_in_1000x1000.jpg`,
})

export const THIRTIETH_CARDS: ManualCard[] = [
  { number: '094', name: 'Alolan Exeggutor', rarity: 'Promo · Tech Sticker Collection', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/eb96106a-a939-464d-b283-36bf2f16a2b0/Pokemon+30th+Anniversary+Promos+Card+List1.webp?content-type=image%2Fwebp' },
  { number: '095', name: 'Lucario', rarity: 'Promo · Tech Sticker Collection', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/42f216ca-0d19-44ed-929c-6c7b7e8065a6/Pokemon+30th+Anniversary+Promos+Card+List2.webp?content-type=image%2Fwebp' },
  { number: '096', name: 'Moltres', rarity: 'Promo · Poster Collection', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/b29785cf-4c56-41cd-b754-c6630f0119ee/Pokemon+30th+Anniversary+Promos+Card+List3.webp?content-type=image%2Fwebp' },
  { number: '097', name: 'Articuno', rarity: 'Promo · Poster Collection', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/f20b92fd-ed5b-4261-b30a-18de8b156f82/Pokemon+30th+Anniversary+Promos+Card+List4.webp?content-type=image%2Fwebp' },
  { number: '098', name: 'Zapdos', rarity: 'Promo · Poster Collection', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/5c2b7924-616c-45d8-8b01-e624a2c68a9c/Pokemon+30th+Anniversary+Promos+Card+List5.webp?content-type=image%2Fwebp' },
  { number: '099', name: 'Greninja ex', rarity: 'Promo · Greninja ex Tin', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/3b958689-0670-4451-8631-68e4ce5bc4ce/Pokemon+30th+Anniversary+Promos+Card+List6.webp?content-type=image%2Fwebp' },
  { number: '100', name: 'Sylveon ex', rarity: 'Promo · Sylveon ex Tin', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/3690d23c-9c8d-4658-9dff-5b75e316cfb9/Pokemon+30th+Anniversary+Promos+Card+List7.webp?content-type=image%2Fwebp' },
  { number: '101', name: 'Nidorina', rarity: 'Promo · Elite Trainer Box', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/968c0749-2172-410f-881f-52684f2e38b6/Pokemon+30th+Anniversary+Promos+Card+List8.webp?content-type=image%2Fwebp' },
  { number: '101 PC', name: 'Nidorina', rarity: 'Promo · Pokémon Center Elite Trainer Box · Pokémon Center stamp', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/604365fa-add5-47e6-b241-22fb0f1388ad/Pokemon+30th+Anniversary+Promos+Card+List9.webp?content-type=image%2Fwebp' },
  { number: '102', name: 'Victini', rarity: 'Promo', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/0a95584c-2812-4166-bbb2-402eef876d32/Pokemon+30th+Anniversary+Promos+Card+List10.webp?content-type=image%2Fwebp' },
  { number: '103', name: 'Zeraora', rarity: 'Promo', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/ee0bdd81-dd73-4eb4-8237-f8a03fc015c0/Pokemon+30th+Anniversary+Promos+Card+List11.webp?content-type=image%2Fwebp' },
  { number: '104', name: 'Mewtwo', rarity: 'Promo · Figure Collection', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/12d8da7f-4491-471c-84e6-e6dd2a06010e/Pokemon+30th+Anniversary+Promos+Card+List12.webp?content-type=image%2Fwebp' },
  { number: '105', name: 'Mew', rarity: 'Promo · Figure Collection', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/5ea40cd5-b1d2-4765-aada-05d938d75149/Pokemon+30th+Anniversary+Promos+Card+List13.webp?content-type=image%2Fwebp' },
  { number: '106', name: 'Ditto', rarity: 'Promo · Ditto Premium Collection', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/6f78282c-bed1-4508-9a32-9bdebd66ad2f/Pokemon+30th+Anniversary+Promos+Card+List14.webp?content-type=image%2Fwebp' },
  { number: '107', name: 'Pikachu ex', rarity: 'Promo · Ultra-Premium Collection (Day)', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/3ccd47eb-7e4f-48c4-abc1-57177268079c/Pokemon+30th+Anniversary+Card+List1.webp?content-type=image%2Fwebp' },
  { number: '108', name: 'Espeon ex', rarity: 'Promo · Ultra-Premium Collection (Day)', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/a22919b2-dfb4-4dad-a675-44e534960c30/Pokemon+30th+Anniversary+Card+List2.webp?content-type=image%2Fwebp' },
  { number: '109', name: 'Pikachu ex', rarity: 'Promo · Ultra-Premium Collection (Night)', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/82d82b71-fb94-49ff-90cf-9bf4539fc2c7/Pokemon+30th+Anniversary+Card+List3.webp?content-type=image%2Fwebp' },
  { number: '110', name: 'Umbreon ex', rarity: 'Promo · Ultra-Premium Collection (Night)', find: 'promo', image: 'https://images.squarespace-cdn.com/content/682a3307f6bd950e4b98cbb9/7e2063b1-4f04-4b74-8781-96e6035ea96c/Pokemon+30th+Anniversary+Card+List4.webp?content-type=image%2Fwebp' },
  { number: '063/128', name: 'Mewtwo', rarity: '30th Celebration · What’s Your Favorite? stamp', find: '30th Celebration', ...tcgplayer(717729) },
  { number: '012/084', name: 'Armarouge', rarity: 'Pitch Black · What’s Your Favorite? stamp', find: 'Pitch Black', ...tcgplayer(705528) },
  { number: '020/084', name: 'Primarina', rarity: 'Pitch Black · What’s Your Favorite? stamp', find: 'Pitch Black', ...tcgplayer(705526) },
  { number: '056/084', name: 'Zarude', rarity: 'Pitch Black · What’s Your Favorite? stamp', find: 'Pitch Black', ...tcgplayer(705527) },
  { number: '026/103', name: 'Kyogre', rarity: 'Delta Reign · What’s Your Favorite? stamp', find: 'Delta Reign', ...tcgplayer(728528) },
  { number: '045/103', name: 'Giratina', rarity: 'Delta Reign · What’s Your Favorite? stamp', find: 'Delta Reign', ...tcgplayer(728590) },
  { number: '053/103', name: 'Groudon', rarity: 'Delta Reign · What’s Your Favorite? stamp', find: 'Delta Reign', ...tcgplayer(728534) },
  { number: '051/162', name: 'Pikachu', rarity: 'Temporal Forces · Pokémon Day 2026 stamp · Pokémon Day 2026 Collection', find: 'Temporal Forces', ...tcgplayer(673358) },
  { number: '001/132', name: 'Bulbasaur', rarity: 'Mega Evolution · Pokémon Day 2026 stamp · store event promo', find: 'Mega Evolution', ...tcgplayer(678169) },
]

/** One run: each card here exists in one form. */
export const THIRTIETH_RUN: SetVariant = {
  ...UNLIMITED,
  label: 'Promo',
  short: 'Promo',
  genericFallback: false,
  note: 'A promo number, or the "What’s Your Favorite?" stamp on the artwork.',
}
