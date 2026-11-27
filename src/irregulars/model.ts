/**
 * The irregular-verb drill's rules, kept apart from the screen so they can be
 * tested without one.
 *
 * A *cell* is one verb in one paradigm in one polarity in one person — "téigh,
 * past, negative, muid". A level is a set of paradigms, and it is passed when every
 * cell in it has been answered correctly REQUIRED_CORRECT times. That is deliberately harsher than a
 * score: ten right answers on the easy verbs buy nothing while *faigh* in the
 * conditional question form sits at zero, which is the same reasoning the main
 * drill's levels use (see state/levels.ts).
 *
 * Correct answers accumulate and a wrong one takes nothing away. "Twice" is about
 * having produced the form, not about a streak you can lose to a typo.
 */

import {
  POLARITIES,
  type IrregularForms,
  type IrregularLevelSpec,
  type IrregularSet,
  type ParadigmId,
  type PersonId,
  type Polarity,
} from '../languages/types'

export const REQUIRED_CORRECT = 2

export type Tally = { right: number; wrong: number }
/** cell key -> tally, for one language. */
export type Tallies = Record<string, Tally>

export type Cell = {
  key: string
  paradigmId: ParadigmId
  lemma: string
  gloss: string
  polarity: Polarity
  person: PersonId
  /** This verb in this tense, every polarity and person — for showing the whole row. */
  forms: IrregularForms
}

/** The acceptable answers for one cell, canonical first. */
export const answersFor = (cell: Cell): string[] => cell.forms[cell.polarity][cell.person]

export type Level = {
  /** 1-based, in teaching order. */
  number: number
  spec: IrregularLevelSpec
  cells: Cell[]
}

export const cellKey = (
  paradigmId: ParadigmId,
  lemma: string,
  polarity: Polarity,
  person: PersonId,
) => `${paradigmId}|${lemma}|${polarity}|${person}`

/**
 * Verbs in the data's order, so the most useful ones (bí, déan, abair…) lead, and
 * persons in `personIds` order. A person a verb has no forms for is simply absent.
 */
export function buildLevels(set: IrregularSet, personIds: PersonId[]): Level[] {
  return set.levels.map((spec, i) => {
    const cells: Cell[] = []
    for (const paradigmId of spec.paradigmIds) {
      for (const verb of set.verbs) {
        const forms = verb.forms[paradigmId]
        if (!forms) continue
        for (const polarity of POLARITIES) {
          for (const person of personIds) {
            if (!forms[polarity][person]?.length) continue
            cells.push({
              key: cellKey(paradigmId, verb.lemma, polarity, person),
              paradigmId,
              lemma: verb.lemma,
              gloss: verb.gloss,
              polarity,
              person,
              forms,
            })
          }
        }
      }
    }
    return { number: i + 1, spec, cells }
  })
}

export const rightCount = (tallies: Tallies, key: string) => tallies[key]?.right ?? 0

export type LevelProgress = {
  level: Level
  /** Cells with their full REQUIRED_CORRECT answers. */
  mastered: number
  total: number
  /** Correct answers banked, capped per cell — drives the progress bar. */
  banked: number
  needed: number
  passed: boolean
}

export function levelProgress(level: Level, tallies: Tallies): LevelProgress {
  let mastered = 0
  let banked = 0
  for (const cell of level.cells) {
    const right = rightCount(tallies, cell.key)
    banked += Math.min(right, REQUIRED_CORRECT)
    if (right >= REQUIRED_CORRECT) mastered += 1
  }
  const total = level.cells.length
  return {
    level,
    mastered,
    total,
    banked,
    needed: total * REQUIRED_CORRECT,
    // An empty level has demonstrated nothing, so it cannot be passed.
    passed: total > 0 && mastered === total,
  }
}

export type LevelStatus = LevelProgress & { status: 'locked' | 'open' | 'passed' }

/**
 * Levels unlock in order: a level is open only when every level before it has
 * been passed. A passed level stays passed, and stays open for revision.
 */
export function levelStatuses(levels: Level[], tallies: Tallies): LevelStatus[] {
  let allEarlierPassed = true
  return levels.map((level) => {
    const progress = levelProgress(level, tallies)
    const status: LevelStatus['status'] = progress.passed
      ? 'passed'
      : allEarlierPassed
        ? 'open'
        : 'locked'
    if (!progress.passed) allEarlierPassed = false
    return { ...progress, status }
  })
}

/**
 * The next card. Draws from cells that still need answers; once the level is
 * passed it draws from all of them, so a passed level can be revised. Never
 * repeats the card just shown, and prefers a different verb from it, so the same
 * answer cannot be banked twice in a row by reflex. Cells you have got wrong are
 * weighted up so they come back sooner.
 */
export function pickNext(
  level: Level,
  tallies: Tallies,
  lastKey: string | null,
  rand: () => number = Math.random,
): Cell | null {
  if (!level.cells.length) return null

  const needing = level.cells.filter((c) => rightCount(tallies, c.key) < REQUIRED_CORRECT)
  let pool = needing.length ? needing : level.cells

  const notLast = pool.filter((c) => c.key !== lastKey)
  if (notLast.length) pool = notLast

  const lastLemma = level.cells.find((c) => c.key === lastKey)?.lemma
  const otherVerb = pool.filter((c) => c.lemma !== lastLemma)
  if (otherVerb.length) pool = otherVerb

  const weights = pool.map((c) => 1 + Math.min(tallies[c.key]?.wrong ?? 0, 3))
  let roll = rand() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i]
    if (roll < 0) return pool[i]
  }
  return pool[pool.length - 1]
}
