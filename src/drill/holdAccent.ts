/**
 * Hold-to-accent: press and hold a vowel key while typing an answer to get an
 * accented form, instead of reaching for a separate key combo.
 *
 * Spanish and Irish both have exactly one diacritic in their vowels —
 * the acute (á é í ó ú) — so "hold the vowel" has nothing to disambiguate.
 * Spanish also gets ñ on a held n, and ¿ ¡ on a held ? or !. ñ is a letter in
 * its own right, so scoring still never folds it into n (see es/meta.ts); this
 * is only about typing it. `holdAccentFor` covers this single-result case.
 *
 * French has up to four results per vowel (é è ê ë), so a plain hold is
 * ambiguous there and needs `holdCycleFor` instead — see below.
 */

import type { LanguageCode } from '../languages/types'

const ACUTE: Record<string, string> = {
  a: 'á',
  e: 'é',
  i: 'í',
  o: 'ó',
  u: 'ú',
  A: 'Á',
  E: 'É',
  I: 'Í',
  O: 'Ó',
  U: 'Ú',
}

const SPANISH: Record<string, string> = {
  ...ACUTE,
  n: 'ñ',
  N: 'Ñ',
  '?': '¿',
  '!': '¡',
}

const HOLD_ACCENT: Partial<Record<LanguageCode, Record<string, string>>> = {
  es: SPANISH,
  ga: ACUTE,
}

/** The held form of `key` in this language's answer input, if it has one. */
export function holdAccentFor(code: LanguageCode, key: string): string | undefined {
  return HOLD_ACCENT[code]?.[key]
}

/**
 * French: a held vowel steps through its diacritic variants instead of jumping
 * straight to one, since a single hold is ambiguous between up to four results
 * (é è ê ë). Each cycle starts and ends on the bare letter, so holding past every
 * variant gets you back to plain and out — you're never stuck one option away
 * from what you wanted.
 */
const FRENCH_CYCLES: Record<string, string[]> = {
  e: ['e', 'é', 'è', 'ê', 'ë'],
  E: ['E', 'É', 'È', 'Ê', 'Ë'],
  a: ['a', 'à', 'â'],
  A: ['A', 'À', 'Â'],
  u: ['u', 'ù', 'û'],
  U: ['U', 'Ù', 'Û'],
  i: ['i', 'î', 'ï'],
  I: ['I', 'Î', 'Ï'],
  o: ['o', 'ô'],
  O: ['O', 'Ô'],
  c: ['c', 'ç'],
  C: ['C', 'Ç'],
}

const HOLD_CYCLE: Partial<Record<LanguageCode, Record<string, string[]>>> = {
  fr: FRENCH_CYCLES,
}

/** The ordered diacritic cycle for `key` in this language, if it has one. */
export function holdCycleFor(code: LanguageCode, key: string): string[] | undefined {
  return HOLD_CYCLE[code]?.[key]
}
