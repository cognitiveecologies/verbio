/**
 * Attaches teaching hints (a short rule and worked examples) to paradigms.
 *
 * These live in a separate `hints.ts` per language rather than inline in
 * `meta.ts`, because the two files answer different questions: meta.ts is about
 * structure — which persons exist, which canonical colour cell a paradigm maps
 * onto — and the hints are about pedagogy. Keeping them apart means the colour
 * mapping stays scannable instead of buried under example sentences.
 */

import type { Paradigm, ParadigmExample, ParadigmId, PersonHint, PersonId } from './types'

export type ParadigmHint = {
  /** One glanceable line: what the tense means, plus the mechanical step. */
  rule: string
  /**
   * At least two, so the drill can always find one whose verb is not the verb
   * currently on the card.
   */
  examples: ParadigmExample[]
  /**
   * Hints for person slots that are built unlike the rest of the row (Irish
   * saorbhriathar). Shown instead of `examples` when the card asks for that slot.
   */
  persons?: Record<PersonId, PersonHint>
}

export type HintMap = Record<ParadigmId, ParadigmHint>

export function withHints(hints: HintMap, paradigms: Paradigm[]): Paradigm[] {
  return paradigms.map((paradigm) => {
    const hint = hints[paradigm.id]
    if (!hint) return paradigm
    return {
      ...paradigm,
      rule: hint.rule,
      examples: hint.examples,
      ...(hint.persons && { personHints: hint.persons }),
    }
  })
}

/**
 * Picks the example to show, preferring one built on a different verb than the
 * card is asking about — an example that conjugates the very verb under test
 * would just be the answer.
 */
function pickExample(
  examples: ParadigmExample[] | undefined,
  avoidLemma: string,
): ParadigmExample | null {
  if (!examples?.length) return null
  return examples.find((e) => e.lemma !== avoidLemma) ?? examples[0]
}

export function exampleFor(
  paradigm: Paradigm,
  avoidLemma: string,
  person?: PersonId,
): ParadigmExample | null {
  const personHint = person ? paradigm.personHints?.[person] : undefined
  return pickExample(personHint?.examples ?? paradigm.examples, avoidLemma)
}
