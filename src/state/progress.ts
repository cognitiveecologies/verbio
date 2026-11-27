/**
 * Progress, kept in localStorage.
 *
 * Two things are tracked that ordinary "score" tracking would miss:
 *
 *  - **speed**, as a rolling median rather than a mean, because the drill is about
 *    reflex and one interrupted answer shouldn't drag a cell's number around
 *  - **confusions**, as a directed matrix of what you picked when the answer was
 *    something else. Accuracy tells you the subjunctive is weak; the confusion
 *    matrix tells you that you keep reading it as the imperfect, which is the
 *    thing you can actually act on.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type CellStat = {
  seen: number
  correct: number
  almost: number
  /** Recent answer times in ms, newest last, capped. */
  times: number[]
  lastSeen: number
}

export type SessionRecord = {
  mode: 'sprint' | 'open' | 'identify'
  language: string
  startedAt: number
  durationMs: number
  items: number
  correct: number
}

/** language -> paradigm -> person -> stat. Conjugation drill only. */
type Stats = Record<string, Record<string, Record<string, CellStat>>>
/** language -> correct paradigm -> chosen paradigm -> count */
type Confusion = Record<string, Record<string, Record<string, number>>>
/**
 * language -> paradigm -> tally, for identification mode.
 *
 * Kept apart from `stats` on purpose. Recognising a tense in a passage and
 * producing one from scratch are different skills, and levels gate on production
 * — letting identification answers count towards them would let you level out of
 * the scaffolding without ever having typed the forms.
 */
type IdentifyStats = Record<string, Record<string, { seen: number; correct: number }>>

const MAX_TIMES = 20

type ProgressState = {
  stats: Stats
  identify: IdentifyStats
  confusion: Confusion
  sessions: SessionRecord[]

  record: (args: {
    language: string
    paradigmId: string
    person: string
    verdict: 'correct' | 'almost' | 'wrong'
    ms: number
  }) => void

  /** Identification mode. Does not feed levels — see IdentifyStats. */
  recordIdentification: (language: string, paradigmId: string, correct: boolean) => void
  recordConfusion: (language: string, correct: string, chosen: string) => void
  endSession: (record: SessionRecord) => void
  reset: () => void
  importAll: (
    data: Partial<Pick<ProgressState, 'stats' | 'identify' | 'confusion' | 'sessions'>>,
  ) => void
}

const emptyStat = (): CellStat => ({ seen: 0, correct: 0, almost: 0, times: [], lastSeen: 0 })

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      stats: {},
      identify: {},
      confusion: {},
      sessions: [],

      record: ({ language, paradigmId, person, verdict, ms }) =>
        set((state) => {
          const stats = structuredClone(state.stats)
          const byParadigm = (stats[language] ??= {})
          const byPerson = (byParadigm[paradigmId] ??= {})
          const stat = (byPerson[person] ??= emptyStat())

          stat.seen += 1
          if (verdict === 'correct') stat.correct += 1
          if (verdict === 'almost') stat.almost += 1
          stat.lastSeen = Date.now()

          // Only time the answers you got right — how long a wrong answer took
          // says nothing useful about how fast you can produce the right one.
          if (verdict !== 'wrong') {
            stat.times = [...stat.times, ms].slice(-MAX_TIMES)
          }

          return { stats }
        }),

      recordIdentification: (language, paradigmId, correct) =>
        set((state) => {
          const identify = structuredClone(state.identify)
          const byLang = (identify[language] ??= {})
          const tally = (byLang[paradigmId] ??= { seen: 0, correct: 0 })
          tally.seen += 1
          if (correct) tally.correct += 1
          return { identify }
        }),

      recordConfusion: (language, correct, chosen) =>
        set((state) => {
          const confusion = structuredClone(state.confusion)
          const byLang = (confusion[language] ??= {})
          const byCorrect = (byLang[correct] ??= {})
          byCorrect[chosen] = (byCorrect[chosen] ?? 0) + 1
          return { confusion }
        }),

      endSession: (record) =>
        set((state) => ({ sessions: [...state.sessions, record].slice(-200) })),

      reset: () => set({ stats: {}, identify: {}, confusion: {}, sessions: [] }),

      importAll: (data) =>
        set({
          stats: data.stats ?? {},
          identify: data.identify ?? {},
          confusion: data.confusion ?? {},
          sessions: data.sessions ?? [],
        }),
    }),
    { name: 'verbio.progress' },
  ),
)

// ---- Derived views ----------------------------------------------------

export function median(values: number[]): number | null {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2)
}

export type ParadigmSummary = {
  paradigmId: string
  seen: number
  correct: number
  almost: number
  accuracy: number
  medianMs: number | null
  lastSeen: number
}

/** Rolls the per-person stats up to one row per paradigm. */
export function summarise(stats: Stats, language: string): ParadigmSummary[] {
  const byParadigm = stats[language] ?? {}

  return Object.entries(byParadigm)
    .map(([paradigmId, persons]) => {
      const cells = Object.values(persons)
      const seen = cells.reduce((n, c) => n + c.seen, 0)
      const correct = cells.reduce((n, c) => n + c.correct, 0)
      const almost = cells.reduce((n, c) => n + c.almost, 0)
      const times = cells.flatMap((c) => c.times)

      return {
        paradigmId,
        seen,
        correct,
        almost,
        accuracy: seen ? (correct + almost) / seen : 0,
        medianMs: median(times),
        lastSeen: Math.max(0, ...cells.map((c) => c.lastSeen)),
      }
    })
    .filter((s) => s.seen > 0)
}

/**
 * Sampling weight for one slot. Higher means "show me this sooner".
 *
 * Deliberately a plain readable formula rather than a scheduling algorithm: it
 * leans on weak cells, then slow cells, then anything not seen in a while, and
 * you can tell at a glance why a card came up.
 */
export function slotWeight(stat: CellStat | undefined, now = Date.now()): number {
  if (!stat || stat.seen === 0) return 3 // unseen slots come first

  const accuracy = (stat.correct + stat.almost) / stat.seen
  const weakness = 1 + (1 - accuracy) * 4

  const med = median(stat.times)
  const slowness = med ? Math.min(2, med / 4000) : 1

  const hoursSince = (now - stat.lastSeen) / 3_600_000
  const staleness = 1 + Math.min(1, hoursSince / 48)

  return weakness * (1 + slowness) * staleness
}

export function getStat(
  stats: Stats,
  language: string,
  paradigmId: string,
  person: string,
): CellStat | undefined {
  return stats[language]?.[paradigmId]?.[person]
}
