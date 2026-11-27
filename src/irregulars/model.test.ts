import { describe, expect, it } from 'vitest'
import {
  REQUIRED_CORRECT,
  answersFor,
  buildLevels,
  cellKey,
  levelProgress,
  levelStatuses,
  pickNext,
  type Tallies,
} from './model'
import { irregulars } from '../languages/ga/irregulars'
import { meta } from '../languages/ga/meta'

const PERSONS = meta.persons.filter((p) => !p.variant).map((p) => p.id)
const levels = buildLevels(irregulars, PERSONS)
const [present, past] = levels

/** Answers every cell of a level correctly `times` times. */
const filled = (level: (typeof levels)[number], times = REQUIRED_CORRECT): Tallies =>
  Object.fromEntries(level.cells.map((c) => [c.key, { right: times, wrong: 0 }]))

describe('buildLevels', () => {
  it('makes a level per tense, in order', () => {
    expect(levels.map((l) => l.spec.id)).toEqual([
      'present', 'past', 'future', 'conditional', 'past-habitual',
    ])
    expect(levels.map((l) => l.number)).toEqual([1, 2, 3, 4, 5])
  })

  it('has a cell for every verb in every form in every person', () => {
    // 11 verbs × 3 forms × 7 persons, plus bí's habitual present on the present level.
    expect(PERSONS).toHaveLength(7)
    expect(present.cells).toHaveLength((11 + 1) * 3 * 7)
    expect(past.cells).toHaveLength(11 * 3 * 7)
  })

  it('leaves out a person a verb has no forms for', () => {
    const noMuid = buildLevels(
      {
        ...irregulars,
        verbs: irregulars.verbs.map((v) => ({
          ...v,
          forms: Object.fromEntries(
            Object.entries(v.forms).map(([id, f]) => [
              id,
              { ...f, statement: { ...f.statement, '1p': [] } },
            ]),
          ),
        })),
      },
      PERSONS,
    )
    expect(noMuid[1].cells.some((c) => c.person === '1p' && c.polarity === 'statement')).toBe(false)
    expect(noMuid[1].cells.some((c) => c.person === '1p' && c.polarity === 'negative')).toBe(true)
  })

  it('gives each cell a distinct key', () => {
    const keys = levels.flatMap((l) => l.cells.map((c) => c.key))
    expect(new Set(keys).size).toBe(keys.length)
  })
})

describe('levelProgress', () => {
  it('requires every form of every verb, twice', () => {
    expect(REQUIRED_CORRECT).toBe(2)
    expect(levelProgress(past, {}).passed).toBe(false)
    expect(levelProgress(past, filled(past, 1)).passed).toBe(false)
    expect(levelProgress(past, filled(past, 2)).passed).toBe(true)
  })

  it('is held back by one missing form', () => {
    const tallies = filled(past)
    const one = past.cells.find((c) => c.lemma === 'faigh' && c.polarity === 'question' && c.person === '1p')!
    tallies[one.key] = { right: 1, wrong: 0 }
    const p = levelProgress(past, tallies)
    expect(p.passed).toBe(false)
    expect(p.mastered).toBe(past.cells.length - 1)
  })

  it('does not take credit away for wrong answers', () => {
    const tallies = filled(past)
    const some = past.cells[0]
    tallies[some.key] = { right: 2, wrong: 9 }
    expect(levelProgress(past, tallies).passed).toBe(true)
  })

  it('caps banked answers per cell, so extra practice cannot cover for another cell', () => {
    const tallies: Tallies = { [past.cells[0].key]: { right: 50, wrong: 0 } }
    expect(levelProgress(past, tallies).banked).toBe(REQUIRED_CORRECT)
  })
})

describe('levelStatuses', () => {
  it('opens only the first level to begin with', () => {
    expect(levelStatuses(levels, {}).map((l) => l.status)).toEqual([
      'open', 'locked', 'locked', 'locked', 'locked',
    ])
  })

  it('opens the next level on a pass, and keeps the passed one open for revision', () => {
    const statuses = levelStatuses(levels, filled(present))
    expect(statuses.map((l) => l.status)).toEqual([
      'passed', 'open', 'locked', 'locked', 'locked',
    ])
  })

  it('does not unlock past a gap', () => {
    const statuses = levelStatuses(levels, { ...filled(levels[2]) })
    expect(statuses.map((l) => l.status)).toEqual([
      'open', 'locked', 'passed', 'locked', 'locked',
    ])
  })
})

describe('pickNext', () => {
  it('draws only from cells that still need answers', () => {
    const tallies = filled(past)
    const left = past.cells[5]
    tallies[left.key] = { right: 1, wrong: 0 }
    for (let i = 0; i < 20; i++) {
      expect(pickNext(past, tallies, null, Math.random)?.key).toBe(left.key)
    }
  })

  it('never repeats the card it just showed, while there is a choice', () => {
    for (let i = 0; i < 100; i++) {
      const last = past.cells[i % past.cells.length].key
      expect(pickNext(past, {}, last)?.key).not.toBe(last)
    }
  })

  it('prefers a different verb from the last one', () => {
    const last = past.cells.find((c) => c.lemma === 'téigh' && c.polarity === 'statement')!
    for (let i = 0; i < 100; i++) {
      expect(pickNext(past, {}, last.key)?.lemma).not.toBe('téigh')
    }
  })

  it('still serves a card when only the last one is left', () => {
    const tallies = filled(past)
    const only = past.cells[3]
    tallies[only.key] = { right: 0, wrong: 0 }
    expect(pickNext(past, tallies, only.key)?.key).toBe(only.key)
  })

  it('weights cells you have missed more heavily', () => {
    const missed = past.cells[7]
    const tallies: Tallies = { [missed.key]: { right: 0, wrong: 5 } }
    const draws = 40000
    let hits = 0
    for (let i = 0; i < draws; i++) if (pickNext(past, tallies, null)?.key === missed.key) hits++

    // Missing a form three or more times gives it 4 shares against 1 for every
    // other cell, so it should come up about four times as often as chance.
    const uniform = 1 / past.cells.length
    const expected = 4 / (past.cells.length - 1 + 4)
    expect(hits / draws).toBeGreaterThan(uniform * 3)
    expect(hits / draws).toBeLessThan(expected * 1.6)
  })

  it('revises a passed level rather than running dry', () => {
    expect(pickNext(past, filled(past), null)).not.toBeNull()
  })

  it('returns null for a level with nothing in it', () => {
    expect(pickNext({ number: 9, spec: past.spec, cells: [] }, {}, null)).toBeNull()
  })
})

describe('answersFor', () => {
  it('is the cell’s own person and polarity, canonical form first', () => {
    const cell = past.cells.find(
      (c) => c.lemma === 'téigh' && c.polarity === 'negative' && c.person === '1s',
    )!
    expect(answersFor(cell)).toEqual(['ní dheachaigh mé', 'ní dheachas'])
  })

  it('differs by person', () => {
    const forPerson = (person: string) =>
      answersFor(past.cells.find((c) => c.lemma === 'téigh' && c.polarity === 'question' && c.person === person)!)
    expect(forPerson('3s')).toEqual(['an ndeachaigh sé', 'an ndeachaigh sí'])
    expect(forPerson('saor')).toEqual(['an ndeachthas'])
  })
})

describe('cellKey', () => {
  it('names the verb, the tense, the form and the person', () => {
    expect(cellKey('aimsir_chaite', 'téigh', 'negative', '1p')).toBe('aimsir_chaite|téigh|negative|1p')
  })
})
