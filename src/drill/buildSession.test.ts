import { describe, expect, it } from 'vitest'
import { buildSession, countSlots } from './buildSession'
import { makePack } from '../languages/registry'
import { meta as esMeta } from '../languages/es/meta'
import { verbs as esVerbs } from '../languages/es/verbs'
import { slotWeight, type CellStat } from '../state/progress'

const es = makePack(esMeta, esVerbs, [])
const noStats = {}

describe('buildSession', () => {
  it('returns the number of items asked for', () => {
    expect(buildSession(es, {}, 20, noStats)).toHaveLength(20)
  })

  it('honours a paradigm filter', () => {
    const items = buildSession(es, { paradigmIds: ['preterito'] }, 30, noStats)
    expect(items).toHaveLength(30)
    expect(items.every((i) => i.paradigmId === 'preterito')).toBe(true)
  })

  it('honours a person filter', () => {
    const items = buildSession(es, { personIds: ['1s'] }, 25, noStats)
    // Non-finite slots have no person and are exempt from the filter.
    expect(items.every((i) => i.person === '1s' || i.person === '_')).toBe(true)
  })

  it('honours a verb filter', () => {
    const items = buildSession(es, { verbLemmas: ['ser', 'ir'] }, 25, noStats)
    expect(items.every((i) => ['ser', 'ir'].includes(i.verb.lemma))).toBe(true)
  })

  it('combines filters', () => {
    const items = buildSession(
      es,
      { paradigmIds: ['presente'], personIds: ['1s'], verbLemmas: ['ser'] },
      5,
      noStats,
    )
    expect(items.every((i) => i.accepted[0] === 'soy')).toBe(true)
  })

  it('gives every item a non-empty accepted list', () => {
    for (const item of buildSession(es, {}, 60, noStats)) {
      expect(item.accepted.length).toBeGreaterThan(0)
      expect(item.accepted[0]).toBeTruthy()
    }
  })

  it('repeats rather than truncating when the pool is smaller than the session', () => {
    // Drilling one tense of one verb on repeat is a legitimate thing to want, so a
    // narrow filter should not silently cut the session short.
    const filters = { paradigmIds: ['presente'], personIds: ['1s'], verbLemmas: ['ser'] }
    expect(countSlots(es, filters)).toBe(1)
    expect(buildSession(es, filters, 8, noStats)).toHaveLength(8)
  })

  it('returns nothing when the filters match nothing', () => {
    expect(buildSession(es, { paradigmIds: [] }, 10, noStats)).toEqual([])
    expect(buildSession(es, { verbLemmas: ['nonexistent'] }, 10, noStats)).toEqual([])
  })

  it('excludes literary paradigms unless enabled', () => {
    const ids = new Set(buildSession(es, {}, 200, noStats).map((i) => i.paradigmId))
    // Spanish has no archaic paradigm seeded, so this is really a smoke test that
    // the flag threads through; French covers the substantive case.
    expect(ids.size).toBeGreaterThan(1)
  })

  it('does not repeat while unused slots remain', () => {
    const filters = { paradigmIds: ['preterito'], verbLemmas: ['ser'] }
    // Five, not six: vos and vosotros are both regional variants and are off by default.
    const pool = countSlots(es, filters)
    expect(pool).toBe(5)

    const keys = buildSession(es, filters, pool, noStats).map(
      (i) => `${i.verb.lemma}/${i.paradigmId}/${i.person}`,
    )
    expect(new Set(keys).size).toBe(pool)
  })
})

describe('slotWeight', () => {
  const stat = (over: Partial<CellStat> = {}): CellStat => ({
    seen: 10,
    correct: 10,
    almost: 0,
    times: [1000],
    lastSeen: Date.now(),
    ...over,
  })

  it('puts unseen slots ahead of mastered ones', () => {
    expect(slotWeight(undefined)).toBeGreaterThan(slotWeight(stat()))
  })

  it('weights an inaccurate slot above an accurate one', () => {
    expect(slotWeight(stat({ correct: 2 }))).toBeGreaterThan(slotWeight(stat({ correct: 10 })))
  })

  it('weights a slow slot above a fast one at equal accuracy', () => {
    expect(slotWeight(stat({ times: [9000] }))).toBeGreaterThan(slotWeight(stat({ times: [700] })))
  })

  it('weights a stale slot above a fresh one', () => {
    const old = Date.now() - 1000 * 60 * 60 * 72
    expect(slotWeight(stat({ lastSeen: old }))).toBeGreaterThan(slotWeight(stat()))
  })

  it('is always positive, so nothing becomes unreachable', () => {
    expect(slotWeight(stat())).toBeGreaterThan(0)
    expect(slotWeight(stat({ seen: 999, correct: 999, times: [200] }))).toBeGreaterThan(0)
  })
})
