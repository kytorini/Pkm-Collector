/**
 * Set names cut down to what a collector would actually say.
 *
 * "Scarlet & Violet Black Star Promos" is 33 characters riding in a row that
 * already carries a card name, a number, a print run and a price. On a phone
 * it either wrapped or was cut off mid-word, and neither told you anything.
 * Nobody says it in full anyway — it's the S&V promos.
 *
 * Two tactics, both a name's settled short form rather than a cut:
 *
 *  1. Series everyone already writes as initials: Scarlet & Violet is S&V.
 *  2. Phrases with a settled short form: Black Star Promos is just Promos.
 *
 * Nothing else is dropped or cut off with an ellipsis: a long name wraps.
 */

/**
 * Series prefixes, abbreviated only when something follows them: the set
 * actually *named* "Scarlet & Violet" would become a bare "S&V", which reads
 * as the era rather than the set.
 */
const SERIES: Array<[RegExp, string]> = [
  [/^Scarlet & Violet (?=\S)/, 'S&V '],
  [/^Sword & Shield (?=\S)/, 'S&S '],
  [/^Sun & Moon (?=\S)/, 'S&M '],
  [/^Diamond & Pearl (?=\S)/, 'D&P '],
  [/^Black & White (?=\S)/, 'B&W '],
  [/^HeartGold & SoulSilver (?=\S)/, 'HGSS '],
  [/^Legend Maker (?=\S)/, 'LM '],
]

/** Phrases collectors have their own shorthand for. */
const PHRASES: Array<[RegExp, string]> = [
  [/\bBlack Star Promos\b/g, 'Promos'],
  [/\bTrainer Gallery\b/g, 'TG'],
  [/\bGalarian Gallery\b/g, 'GG'],
  [/\bAnniversary\b/g, 'Anniv.'],
]

export function shortSetName(name: string): string {
  let out = name.trim()
  for (const [pattern, short] of SERIES) out = out.replace(pattern, short)
  for (const [pattern, short] of PHRASES) out = out.replace(pattern, short)
  // Nothing is cut or dropped beyond the settled short forms above:
  // "30th Celebration:…" lost the part that tells two sets apart. A long name
  // wraps onto a second line instead.
  return out
}
