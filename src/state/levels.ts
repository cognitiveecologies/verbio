/**
 * Levels: what the drill asks you for, and how much help it gives.
 *
 *   Level 1   Indicative tenses only, unlocked ONE AT A TIME. Rule + example.
 *   Level 2   The whole inventory — moods as well as tenses. Rule + example.
 *   Level 3   Everything, with the worked example but no rule.
 *   Level 4   Everything, unprompted: just the verb, the tense and the subject.
 *
 * Two separate things ramp up, and keeping them separate is the point. Levels 1→2
 * widen the *scope* (tenses, then tenses and moods together) while the help stays
 * constant; levels 2→4 hold the scope and withdraw the *help*. Trying to learn a
 * new mood and lose your scaffolding in the same step is how people stall.
 *
 * The gate is deliberately harsh: your level is set by your *weakest* paradigm in
 * scope, never by a total or an average. 500 preterites buy nothing while the
 * future perfect sits at zero. A level here is a claim about a whole system, and
 * scaffolding you could outrun by drilling one easy corner would be worthless.
 */

import { FAMILIES, type FamilyKind } from '../theme/families'
import { resolveCell } from '../theme/resolveColor'
import type { Paradigm, ParadigmId } from '../languages/types'
import type { CellStat } from './progress'

/** Correct answers required *per paradigm* to clear each level. */
export const CORRECT_PER_LEVEL = 15

export type Scaffold = 'rule+example' | 'example' | 'none'
/** Which paradigms a level draws on. */
export type LevelScope = 'tenses' | 'all'

export type LevelSpec = {
  level: number
  scope: LevelScope
  scaffold: Scaffold
  /** Correct-per-paradigm needed to leave this level. */
  target: number
  /** True only for level 1, where tenses arrive one at a time. */
  staged: boolean
  label: string
  blurb: string
}

export const LEVELS: LevelSpec[] = [
  {
    level: 1,
    scope: 'tenses',
    scaffold: 'rule+example',
    target: CORRECT_PER_LEVEL,
    staged: true,
    label: 'One tense at a time',
    blurb:
      'Indicative tenses only, and only one at a time — a new one unlocks each time you get 15 right.',
  },
  {
    level: 2,
    scope: 'all',
    scaffold: 'rule+example',
    target: CORRECT_PER_LEVEL,
    staged: false,
    label: 'Tenses and moods',
    blurb: 'The whole inventory now, moods included. You still get the rule and an example.',
  },
  {
    level: 3,
    scope: 'all',
    scaffold: 'example',
    target: CORRECT_PER_LEVEL * 2,
    staged: false,
    label: 'Example only',
    blurb: 'A worked example, but you work out the rule yourself.',
  },
  {
    level: 4,
    scope: 'all',
    scaffold: 'none',
    target: Number.POSITIVE_INFINITY,
    staged: false,
    label: 'Unprompted',
    blurb: 'Just the verb, the tense and the subject.',
  },
]

export const MAX_LEVEL = LEVELS.length

export function levelSpec(level: number): LevelSpec {
  return LEVELS[Math.min(LEVELS.length, Math.max(1, level)) - 1]
}

export function scaffoldForLevel(level: number): Scaffold {
  return levelSpec(level).scaffold
}

/** Tense, mood or neither — read off the paradigm's colour family. */
export function paradigmKind(paradigm: Paradigm): FamilyKind {
  return FAMILIES[resolveCell(paradigm.cell).family].kind
}

export type ParadigmProgress = {
  paradigmId: ParadigmId
  native: string
  correct: number
  target: number
}

export type LevelInfo = {
  level: number
  spec: LevelSpec
  scaffold: Scaffold
  /** Correct-per-paradigm needed for the next level, or null at the top. */
  target: number | null
  /**
   * The paradigms the default drill session draws from right now. At level 1 this
   * is the staged subset; from level 2 on it is everything in scope.
   */
  unlocked: ParadigmId[]
  /** At level 1: the tense that opens up once the current one is mastered. */
  nextUnlock: ParadigmProgress | null
  /** Everything in scope for this level, weakest first. */
  paradigms: ParadigmProgress[]
  /** In scope and short of the target — what is holding the level back. */
  blocking: ParadigmProgress[]
  /** 0–1 across the paradigms in scope, toward the next level. */
  progress: number
}

/**
 * An answer counts if it was right, including the accent-forgiven "almost" tier —
 * the same thing the drill called right on the card, so the tally never disagrees
 * with the feedback you just saw.
 */
function correctCount(byPerson: Record<string, CellStat> | undefined): number {
  if (!byPerson) return 0
  return Object.values(byPerson).reduce((n, c) => n + c.correct + c.almost, 0)
}

/**
 * Which paradigms count towards a level at all.
 *
 * Literary forms are excluded — you should not be held to 15 productions of the
 * passé simple before the app stops helping you. `hasData` comes from the caller,
 * since a paradigm with nothing seeded cannot be drilled and would otherwise pin
 * you at level 1 forever.
 */
export function countedParadigms(
  paradigms: Paradigm[],
  hasData: (paradigmId: ParadigmId) => boolean,
): Paradigm[] {
  return paradigms.filter((p) => !p.archaic && hasData(p.id))
}

function inScope(counted: Paradigm[], scope: LevelScope): Paradigm[] {
  if (scope === 'all') return counted
  return counted.filter((p) => paradigmKind(p) === 'tense')
}

export function levelFor(
  stats: Record<string, Record<string, Record<string, CellStat>>>,
  language: string,
  counted: Paradigm[],
): LevelInfo {
  const byParadigm = stats[language] ?? {}
  const tally = (p: Paradigm) => correctCount(byParadigm[p.id])

  const tenses = inScope(counted, 'tenses')
  const all = counted

  // Walk up while every paradigm in that level's scope clears its target.
  let level = 1
  for (const spec of LEVELS) {
    if (spec.level === MAX_LEVEL) break
    const scoped = inScope(counted, spec.scope)
    // No paradigms in scope means nothing has been demonstrated, so nothing is
    // cleared — Math.min() of an empty list is Infinity and would promote to the
    // top on an empty pack.
    if (!scoped.length) break
    if (Math.min(...scoped.map(tally)) >= spec.target) level = spec.level + 1
    else break
  }

  const spec = levelSpec(level)
  const scoped = inScope(counted, spec.scope)
  const target = spec.level === MAX_LEVEL ? null : spec.target

  const paradigms: ParadigmProgress[] = scoped
    .map((p) => ({
      paradigmId: p.id,
      native: p.native,
      correct: tally(p),
      target: target ?? 0,
    }))
    .sort((a, b) => a.correct - b.correct)

  const blocking = target === null ? [] : paradigms.filter((p) => p.correct < target)

  const progress =
    target === null || !paradigms.length
      ? paradigms.length
        ? 1
        : 0
      : paradigms.reduce((sum, p) => sum + Math.min(1, p.correct / target), 0) / paradigms.length

  // Level 1 stages the tenses. Everything already mastered stays open, plus one
  // more — so there is always exactly one new thing in front of you, and nothing
  // you have earned is ever taken away.
  let unlocked: ParadigmId[]
  let nextUnlock: ParadigmProgress | null = null

  if (spec.staged) {
    const ordered = tenses // declaration order in meta.ts is the teaching order
    const mastered = ordered.filter((p) => tally(p) >= spec.target)
    const unmastered = ordered.filter((p) => tally(p) < spec.target)

    // Everything earned stays open, plus exactly one tense you have not finished.
    // Mastering something out of order (via focused practice) still counts, so the
    // set is "what you've done, and the next thing" rather than a prefix.
    const open = new Set(mastered.map((p) => p.id))
    if (unmastered.length) open.add(unmastered[0].id)
    unlocked = ordered.filter((p) => open.has(p.id)).map((p) => p.id)

    const next = unmastered.find((p) => !open.has(p.id))
    if (next) {
      nextUnlock = {
        paradigmId: next.id,
        native: next.native,
        correct: tally(next),
        target: spec.target,
      }
    }
  } else {
    unlocked = all.map((p) => p.id)
  }

  return { level, spec, scaffold: spec.scaffold, target, unlocked, nextUnlock, paradigms, blocking, progress }
}
