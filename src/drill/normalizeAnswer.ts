/**
 * Grading a typed answer.
 *
 * Three verdicts, not two. "Almost" exists because being made to retype a whole
 * form over one missing acute accent kills the rhythm the drill is trying to
 * build — but silently accepting it would let the diacritics rot. So an
 * accent-only miss counts as correct and is shown to you anyway.
 *
 * The subtle part is which characters count as accents. In Spanish "ñ" decomposes
 * to n + combining tilde under NFD, so a naive diacritic strip folds "anos" into
 * "años" and cheerfully tells you a genuinely different word was almost right.
 * Each language therefore declares its `protect` list, and protected characters
 * are shielded before folding.
 */

import type { LanguageMeta } from '../languages/types'

export type Verdict = 'correct' | 'almost' | 'wrong'

export type Grade = {
  verdict: Verdict
  /** The canonical spelling, for display. */
  expected: string
  /** Which of the accepted alternatives the answer matched, if any. */
  matched: string | null
}

/** Private-use code points — no real text contains these. */
const SHIELD_BASE = 0xe000

export function stripDiacritics(input: string, protect: readonly string[] = []): string {
  // Shield protected characters so NFD can't decompose them, fold, then restore.
  let shielded = input
  protect.forEach((ch, i) => {
    shielded = shielded.split(ch).join(String.fromCodePoint(SHIELD_BASE + i))
  })

  let folded = shielded.normalize('NFD').replace(/\p{Diacritic}/gu, '')

  protect.forEach((ch, i) => {
    folded = folded.split(String.fromCodePoint(SHIELD_BASE + i)).join(ch)
  })

  return folded
}

/** Whitespace, case and punctuation normalisation applied to both sides. */
function baseNormalize(input: string): string {
  return input
    .normalize('NFC')
    .toLowerCase()
    .replace(/[’`´]/g, "'")
    .replace(/[¡!¿?.,;:]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** The comparison key for an exact match: everything but the diacritics. */
export function exactKey(input: string, meta: LanguageMeta): string {
  let s = baseNormalize(input)
  for (const [written, accepted] of meta.equivalents ?? []) {
    s = s.split(written).join(accepted)
  }
  return s
}

/** The comparison key for an accent-forgiven match. */
export function foldedKey(input: string, meta: LanguageMeta): string {
  return stripDiacritics(exactKey(input, meta), meta.protect)
}

/**
 * Grades an answer against every acceptable form.
 *
 * `strictAccents` turns the "almost" tier off, so a missing accent is simply wrong.
 */
export function grade(
  answer: string,
  accepted: readonly string[],
  meta: LanguageMeta,
  strictAccents = false,
): Grade {
  const expected = accepted[0] ?? ''
  const given = exactKey(answer, meta)

  if (!given) return { verdict: 'wrong', expected, matched: null }

  for (const form of accepted) {
    if (exactKey(form, meta) === given) {
      return { verdict: 'correct', expected, matched: form }
    }
  }

  if (!strictAccents) {
    const givenFolded = stripDiacritics(given, meta.protect)
    for (const form of accepted) {
      if (foldedKey(form, meta) === givenFolded) {
        return { verdict: 'almost', expected: form, matched: form }
      }
    }
  }

  return { verdict: 'wrong', expected, matched: null }
}

/**
 * Character positions in `expected` that carry a diacritic the answer missed, so
 * an "almost" can point at exactly what was dropped rather than just saying
 * "accents". Compares the two strings position by position after case folding,
 * which is safe here because an "almost" match differs only in diacritics.
 */
export function accentGaps(answer: string, expected: string): number[] {
  const a = baseNormalize(answer)
  const e = baseNormalize(expected)
  const gaps: number[] = []

  if (a.length !== e.length) return gaps
  for (let i = 0; i < e.length; i++) {
    if (a[i] !== e[i]) gaps.push(i)
  }
  return gaps
}
