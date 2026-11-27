import { describe, expect, it } from 'vitest'
import {
  CORRECT_PER_LEVEL,
  LEVELS,
  MAX_LEVEL,
  countedParadigms,
  levelFor,
  paradigmKind,
  scaffoldForLevel,
} from './levels'
import type { CellStat } from './progress'
import type { Paradigm } from '../languages/types'
import { meta as esMeta } from '../languages/es/meta'
import { meta as frMeta } from '../languages/fr/meta'
import { meta as gaMeta } from '../languages/ga/meta'
import { exampleFor } from '../languages/hints'

/** Tense-family by default; pass a mood cell to make a mood. */
const paradigm = (id: string, cell = 'present.simple'): Paradigm => ({
  id,
  native: id,
  en: id,
  cell,
})

const TENSE_CELLS = ['present.simple', 'past.perfective', 'future.simple']
const MOOD_CELLS = ['subj.present', 'cond.simple', 'imp.affirmative']

const stat = (correct: number, almost = 0): CellStat => ({
  seen: correct + almost,
  correct,
  almost,
  times: [],
  lastSeen: Date.now(),
})

/** Builds a stats tree where each paradigm has the given number of correct answers. */
function statsWith(counts: Record<string, number>) {
  return {
    es: Object.fromEntries(Object.entries(counts).map(([id, n]) => [id, { '1s': stat(n) }])),
  }
}

const three = TENSE_CELLS.map((cell, i) => paradigm(['a', 'b', 'c'][i], cell))
const mixed = [
  ...three,
  ...MOOD_CELLS.map((cell, i) => paradigm(['m1', 'm2', 'm3'][i], cell)),
]

/** Counts high enough to clear every gate for the given ids. */
const maxed = (ids: string[], n: number) =>
  statsWith(Object.fromEntries(ids.map((id) => [id, n])))

describe('the ladder', () => {
  it('widens scope first, then withdraws help', () => {
    // Levels 1->2 change what you are asked; 2->4 change how much help you get.
    expect(LEVELS.map((l) => l.scope)).toEqual(['tenses', 'all', 'all', 'all'])
    expect(LEVELS.map((l) => l.scaffold)).toEqual([
      'rule+example',
      'rule+example',
      'example',
      'none',
    ])
  })

  it('only stages at level 1', () => {
    expect(LEVELS.filter((l) => l.staged).map((l) => l.level)).toEqual([1])
  })

  it('keeps the rule through the scope change, so nothing is lost twice at once', () => {
    expect(scaffoldForLevel(1)).toBe('rule+example')
    expect(scaffoldForLevel(2)).toBe('rule+example')
    expect(scaffoldForLevel(3)).toBe('example')
    expect(scaffoldForLevel(4)).toBe('none')
    expect(scaffoldForLevel(9)).toBe('none')
  })
})

describe('paradigmKind', () => {
  it('reads tense and mood off the colour family', () => {
    expect(paradigmKind(paradigm('x', 'past.perfective'))).toBe('tense')
    expect(paradigmKind(paradigm('x', 'present.simple'))).toBe('tense')
    expect(paradigmKind(paradigm('x', 'future.anterior'))).toBe('tense')
    expect(paradigmKind(paradigm('x', 'subj.present'))).toBe('mood')
    expect(paradigmKind(paradigm('x', 'imp.affirmative'))).toBe('mood')
    expect(paradigmKind(paradigm('x', 'nonfinite.infinitive'))).toBe('nonfinite')
  })

  it('files the conditional as a mood', () => {
    // Deliberate: it is irrealis, and level 1 is about placing events in time.
    expect(paradigmKind(paradigm('x', 'cond.simple'))).toBe('mood')
  })
})

describe('levelFor — progression', () => {
  it('starts everyone at level 1', () => {
    expect(levelFor({}, 'es', mixed).level).toBe(1)
  })

  it('holds you at level 1 until every tense clears 15, moods ignored', () => {
    expect(levelFor(maxed(['a', 'b'], 15), 'es', mixed).level).toBe(1)
    // Tenses done, moods untouched — that is exactly level 2.
    expect(levelFor(maxed(['a', 'b', 'c'], 15), 'es', mixed).level).toBe(2)
  })

  it('needs the moods too for level 3', () => {
    expect(levelFor(maxed(['a', 'b', 'c', 'm1', 'm2'], 15), 'es', mixed).level).toBe(2)
    expect(levelFor(maxed(['a', 'b', 'c', 'm1', 'm2', 'm3'], 15), 'es', mixed).level).toBe(3)
  })

  it('needs another full round for level 4', () => {
    const ids = ['a', 'b', 'c', 'm1', 'm2', 'm3']
    expect(levelFor(maxed(ids, 29), 'es', mixed).level).toBe(3)
    expect(levelFor(maxed(ids, 30), 'es', mixed).level).toBe(4)
  })

  it('is set by the weakest paradigm, not by the total', () => {
    const stats = statsWith({ a: 500, b: 500, c: 0, m1: 500, m2: 500, m3: 500 })
    const info = levelFor(stats, 'es', mixed)
    expect(info.level).toBe(1)
    expect(info.blocking.map((p) => p.paradigmId)).toEqual(['c'])
  })

  it('scopes the blocking list to the current level', () => {
    // At level 1 the moods are not yet your problem and should not be listed.
    const info = levelFor(maxed(['a', 'b'], 15), 'es', mixed)
    expect(info.level).toBe(1)
    expect(info.paradigms.map((p) => p.paradigmId).sort()).toEqual(['a', 'b', 'c'])

    const two = levelFor(maxed(['a', 'b', 'c'], 15), 'es', mixed)
    expect(two.paradigms).toHaveLength(6)
  })

  it('caps at the top level and stops setting a target', () => {
    const info = levelFor(maxed(['a', 'b', 'c', 'm1', 'm2', 'm3'], 999), 'es', mixed)
    expect(info.level).toBe(MAX_LEVEL)
    expect(info.target).toBeNull()
    expect(info.blocking).toEqual([])
    expect(info.progress).toBe(1)
  })

  it('counts accent-forgiven answers, matching what the card called right', () => {
    const stats = {
      es: { a: { '1s': stat(10, 5) }, b: { '1s': stat(15) }, c: { '1s': stat(15) } },
    }
    expect(levelFor(stats, 'es', three).level).toBeGreaterThan(1)
  })

  it('aggregates across persons within a tense', () => {
    const stats = {
      es: { a: { '1s': stat(8), '2s': stat(7) }, b: { '1s': stat(15) }, c: { '3p': stat(15) } },
    }
    expect(levelFor(stats, 'es', three).level).toBeGreaterThan(1)
  })

  it('reports progress as the mean in scope, not the weakest', () => {
    const info = levelFor(statsWith({ a: 15, b: 15, c: 0 }), 'es', three)
    expect(info.progress).toBeCloseTo(2 / 3)
  })

  it('lists blocking paradigms weakest first', () => {
    const info = levelFor(statsWith({ a: 10, b: 2, c: 7 }), 'es', three)
    expect(info.blocking.map((p) => p.paradigmId)).toEqual(['b', 'c', 'a'])
  })

  it('does not divide by zero when a language has no counted paradigms', () => {
    const info = levelFor({}, 'es', [])
    expect(info.level).toBe(1)
    expect(info.progress).toBe(0)
  })

  it('ignores progress from other languages', () => {
    expect(levelFor({ fr: { a: { '1s': stat(99) } } }, 'es', mixed).level).toBe(1)
  })
})

describe('levelFor — level 1 staging', () => {
  it('opens exactly one tense to begin with', () => {
    const info = levelFor({}, 'es', mixed)
    expect(info.unlocked).toEqual(['a'])
    expect(info.nextUnlock?.paradigmId).toBe('b')
  })

  it('unlocks the next tense once the current one is mastered', () => {
    const info = levelFor(maxed(['a'], 15), 'es', mixed)
    expect(info.unlocked).toEqual(['a', 'b'])
    expect(info.nextUnlock?.paradigmId).toBe('c')
  })

  it('never takes back a tense you have earned', () => {
    const info = levelFor(maxed(['a', 'b'], 15), 'es', mixed)
    expect(info.unlocked).toEqual(['a', 'b', 'c'])
    expect(info.nextUnlock).toBeNull()
  })

  it('opens a tense mastered out of order, and still only adds one more', () => {
    // Focused practice can master something ahead of the sequence; that must
    // count rather than being ignored.
    const info = levelFor(maxed(['c'], 15), 'es', mixed)
    expect(info.unlocked).toContain('c')
    expect(info.unlocked).toContain('a')
    expect(info.unlocked).toHaveLength(2)
  })

  it('never unlocks a mood at level 1', () => {
    const info = levelFor(maxed(['a', 'm1'], 15), 'es', mixed)
    expect(info.unlocked).not.toContain('m1')
  })

  it('stops staging once you reach level 2 — everything is open', () => {
    const info = levelFor(maxed(['a', 'b', 'c'], 15), 'es', mixed)
    expect(info.level).toBe(2)
    expect(info.spec.staged).toBe(false)
    expect(info.unlocked).toHaveLength(mixed.length)
    expect(info.nextUnlock).toBeNull()
  })

  it('follows declaration order, which is the teaching order', () => {
    const counted = countedParadigms(esMeta.paradigms, () => true)
    const info = levelFor({}, 'es', counted)
    // Spanish declares presente first, and it is the right place to start.
    expect(info.unlocked).toEqual(['presente'])
  })
})

describe('countedParadigms', () => {
  it('excludes literary forms — you should not be held to 15 passés simples', () => {
    const ids = countedParadigms(frMeta.paradigms, () => true).map((p) => p.id)
    expect(ids).not.toContain('passe_simple')
    expect(ids).not.toContain('subjonctif_imparfait')
    expect(ids).toContain('passe_compose')
  })

  it('excludes paradigms with no seeded data, which would pin you at level 1 forever', () => {
    const ids = countedParadigms(esMeta.paradigms, (id) => id !== 'gerundio').map((p) => p.id)
    expect(ids).not.toContain('gerundio')
  })
})

describe('hints coverage', () => {
  // Missing hints are invisible in the UI — the panel just doesn't render — so
  // this is the only thing standing between a gap and a silently unhelpful level 1.
  for (const meta of [esMeta, frMeta, gaMeta]) {
    it(`${meta.code}: every paradigm has a rule and at least two examples`, () => {
      for (const p of meta.paradigms) {
        expect(p.rule, `${meta.code}/${p.id} rule`).toBeTruthy()
        expect(p.examples?.length ?? 0, `${meta.code}/${p.id} examples`).toBeGreaterThanOrEqual(2)
      }
    })

    it(`${meta.code}: every example's highlighted form occurs in its sentence`, () => {
      for (const p of meta.paradigms) {
        for (const example of p.examples ?? []) {
          expect(
            example.text.includes(example.form),
            `${meta.code}/${p.id}: "${example.form}" not in "${example.text}"`,
          ).toBe(true)
        }
      }
    })

    it(`${meta.code}: every example has a translation`, () => {
      for (const p of meta.paradigms) {
        for (const example of p.examples ?? []) {
          expect(example.en, `${meta.code}/${p.id}`).toBeTruthy()
        }
      }
    })
  }
})

describe('exampleFor', () => {
  const p = esMeta.paradigms.find((x) => x.id === 'preterito')!

  it('avoids the verb currently on the card', () => {
    expect(exampleFor(p, 'hablar')?.lemma).not.toBe('hablar')
  })

  it('still returns something when every example uses that verb', () => {
    // Irish present habitual: only bí has the form, so both examples are on bí.
    const habitual = gaMeta.paradigms.find((x) => x.id === 'aimsir_ghnathlaithreach')!
    expect(exampleFor(habitual, 'bí')).not.toBeNull()
  })

  it('returns null for a paradigm with no examples', () => {
    expect(exampleFor(paradigm('x'), 'hablar')).toBeNull()
  })
})

describe('constants', () => {
  it('keeps the gate where the design says it is', () => {
    expect(CORRECT_PER_LEVEL).toBe(15)
    expect(MAX_LEVEL).toBe(4)
  })
})
