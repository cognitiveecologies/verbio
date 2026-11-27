/**
 * Builds a TaggedText from a passage plus a list of verbs in the order they
 * appear.
 *
 * Character offsets are computed by scanning rather than written by hand. Hand
 * offsets are the single most fragile thing in a dataset like this — edit one
 * word of the passage and every tag after it silently points at the wrong span —
 * and the failure is invisible until you're mid-drill wondering why "vivía" is
 * highlighted half a word to the left.
 *
 * Matching is word-boundary aware and consumes left to right, so a short surface
 * like "vi" cannot match inside "vivía", and a form that occurs twice picks up
 * its occurrences in order.
 */

import type { ParadigmId, PersonId, TaggedText, TaggedVerb } from './types'

/** [surface, lemma, paradigm, person?, note?] — in document order. */
export type VerbTagSpec = [
  surface: string,
  lemma: string,
  paradigmId: ParadigmId,
  person?: PersonId,
  note?: string,
]

const LETTER = /\p{L}/u

function isBoundary(char: string | undefined): boolean {
  return char === undefined || !LETTER.test(char)
}

/** First whole-word occurrence of `surface` at or after `from`. */
function findWord(body: string, surface: string, from: number): number {
  let at = body.indexOf(surface, from)
  while (at !== -1) {
    if (isBoundary(body[at - 1]) && isBoundary(body[at + surface.length])) return at
    at = body.indexOf(surface, at + 1)
  }
  return -1
}

export function taggedText(spec: {
  id: string
  title: string
  level: string
  source?: string
  body: string
  verbs: VerbTagSpec[]
}): TaggedText {
  const verbs: TaggedVerb[] = []
  let cursor = 0

  for (const [surface, lemma, paradigmId, person, note] of spec.verbs) {
    const start = findWord(spec.body, surface, cursor)
    if (start === -1) {
      throw new Error(
        `Text "${spec.id}": could not find "${surface}" (${lemma}, ${paradigmId}) after ` +
          `offset ${cursor}. Tags must be listed in the order they appear in the passage.`,
      )
    }
    const end = start + surface.length
    verbs.push({ start, end, surface, lemma, paradigmId, person, note })
    cursor = end
  }

  return {
    id: spec.id,
    title: spec.title,
    level: spec.level,
    source: spec.source,
    body: spec.body,
    verbs,
  }
}
