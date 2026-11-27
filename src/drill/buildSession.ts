/**
 * Picks what to ask next.
 *
 * Weighted sampling without replacement inside a session, so a 60-second sprint
 * doesn't show you the same card three times, but the weighting still pulls
 * toward what you're bad at and slow on (see slotWeight in state/progress).
 */

import { conjugate, enumerateSlots } from '../languages/conjugate'
import type { LanguagePack, ParadigmId, PersonId, VerbEntry } from '../languages/types'
import { getStat, slotWeight } from '../state/progress'

export type DrillItem = {
  verb: VerbEntry
  paradigmId: ParadigmId
  person: PersonId
  accepted: string[]
}

export type SessionFilters = {
  paradigmIds?: ParadigmId[]
  personIds?: PersonId[]
  verbLemmas?: string[]
  includeVariants?: boolean
  includeArchaic?: boolean
}

export type Stats = Parameters<typeof getStat>[0]

/** How many candidate slots the current filters leave. */
export function countSlots(pack: LanguagePack, filters: SessionFilters): number {
  return candidates(pack, filters).length
}

function candidates(pack: LanguagePack, filters: SessionFilters) {
  const slots = enumerateSlots(pack, {
    paradigmIds: filters.paradigmIds,
    personIds: filters.personIds,
    includeVariants: filters.includeVariants,
    includeArchaic: filters.includeArchaic,
  })
  if (!filters.verbLemmas?.length) return slots
  const allowed = new Set(filters.verbLemmas)
  return slots.filter((s) => allowed.has(s.verb.lemma))
}

function pickWeighted<T>(items: T[], weights: number[]): number {
  const total = weights.reduce((a, b) => a + b, 0)
  if (total <= 0) return Math.floor(Math.random() * items.length)

  let roll = Math.random() * total
  for (let i = 0; i < items.length; i++) {
    roll -= weights[i]
    if (roll <= 0) return i
  }
  return items.length - 1
}

/**
 * Builds a session of up to `count` items.
 *
 * Sampling is without replacement while there is anything unused left; if the
 * filters leave fewer slots than requested, the pool is refilled rather than the
 * session being cut short — drilling six forms of one tense on repeat is a
 * legitimate thing to want.
 */
export function buildSession(
  pack: LanguagePack,
  filters: SessionFilters,
  count: number,
  stats: Stats,
): DrillItem[] {
  const pool = candidates(pack, filters)
  if (!pool.length) return []

  const now = Date.now()
  const items: DrillItem[] = []
  let remaining = [...pool]

  while (items.length < count) {
    if (!remaining.length) remaining = [...pool]

    const weights = remaining.map((slot) =>
      slotWeight(getStat(stats, pack.meta.code, slot.paradigmId, slot.person), now),
    )
    const index = pickWeighted(remaining, weights)
    const [slot] = remaining.splice(index, 1)

    const accepted = conjugate(pack, slot.verb, slot.paradigmId, slot.person)
    if (accepted) {
      items.push({ ...slot, accepted })
    } else if (!remaining.length) {
      break
    }
  }

  return items
}
