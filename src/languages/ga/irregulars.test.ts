import { describe, expect, it } from 'vitest'
import { irregulars } from './irregulars'
import { meta } from './meta'
import { verbs } from './verbs'
import { mutationOf, unmutate } from './mutation'
import { POLARITIES, type IrregularVerb } from '../types'

const ELEVEN = [
  'abair', 'beir', 'bí', 'clois', 'déan', 'faigh', 'feic', 'ith', 'tabhair', 'tar', 'téigh',
]

const PERSONS = meta.persons.filter((p) => !p.variant).map((p) => p.id)

const TENSE: Record<string, string> = {
  pres: 'aimsir_laithreach',
  habPres: 'aimsir_ghnathlaithreach',
  past: 'aimsir_chaite',
  fut: 'aimsir_fhaistineach',
  cond: 'modh_coinniollach',
  habPast: 'aimsir_ghnathchaite',
}

const verb = (lemma: string): IrregularVerb => {
  const v = irregulars.verbs.find((x) => x.lemma === lemma)
  if (!v) throw new Error(`no ${lemma}`)
  return v
}

describe('Irish irregular verbs — the set', () => {
  it('is exactly the eleven irregular verbs', () => {
    expect(irregulars.verbs.map((v) => v.lemma).sort()).toEqual([...ELEVEN].sort())
  })

  it('has every level paradigm in the pack, and no paradigm in two levels', () => {
    const ids = new Set(meta.paradigms.map((p) => p.id))
    const seen = new Set<string>()
    for (const level of irregulars.levels) {
      for (const id of level.paradigmIds) {
        expect(ids.has(id), `${level.id}: unknown paradigm ${id}`).toBe(true)
        expect(seen.has(id), `${id} appears in two levels`).toBe(false)
        seen.add(id)
      }
    }
  })

  it('gives every verb every level tense, bar the habitual present, which only bí has', () => {
    const wanted = irregulars.levels.flatMap((l) => l.paradigmIds)
    for (const v of irregulars.verbs) {
      for (const id of wanted) {
        if (id === 'aimsir_ghnathlaithreach' && v.lemma !== 'bí') {
          expect(v.forms[id], `${v.lemma} should have no habitual present`).toBeUndefined()
        } else {
          expect(v.forms[id], `${v.lemma} is missing ${id}`).toBeDefined()
        }
      }
    }
  })

  it('fills every person in every polarity with real forms', () => {
    let cells = 0
    for (const v of irregulars.verbs) {
      for (const [id, forms] of Object.entries(v.forms)) {
        for (const polarity of POLARITIES) {
          for (const person of PERSONS) {
            const list = forms[polarity][person]
            const where = `${v.lemma}/${id}/${polarity}/${person}`
            expect(list?.length, where).toBeGreaterThan(0)
            for (const f of list) {
              expect(f.trim(), where).toBe(f)
              expect(f, where).not.toMatch(/undefined|null/)
            }
            cells += 1
          }
        }
      }
    }
    // 56 verb-tenses (11 verbs × 5, plus bí's habitual) × 3 polarities × 7 persons.
    expect(cells).toBe(56 * 3 * 7)
  })
})

describe('Irish irregular verbs — agrees with the main pack', () => {
  it('has the main pack’s statement forms, in order, for every person', () => {
    for (const v of irregulars.verbs) {
      const main = verbs.find((x) => x.lemma === v.lemma)!
      for (const [id, forms] of Object.entries(v.forms)) {
        for (const person of PERSONS) {
          const expected = [main.forms[id][person]].flat()
          expect(forms.statement[person].slice(0, expected.length), `${v.lemma}/${id}/${person}`).toEqual(expected)
        }
      }
    }
  })

  it('adds only the sí and sinn twins of analytic forms', () => {
    for (const v of irregulars.verbs) {
      const main = verbs.find((x) => x.lemma === v.lemma)!
      for (const [id, forms] of Object.entries(v.forms)) {
        for (const person of PERSONS) {
          const given = new Set([main.forms[id][person]].flat())
          for (const f of forms.statement[person]) {
            if (given.has(f)) continue
            const original = f.replace(/ sí$/, ' sé').replace(/ sinn$/, ' muid')
            expect(given.has(original), `${v.lemma}/${id}/${person}: unexpected "${f}"`).toBe(true)
          }
        }
      }
    }
  })
})

/**
 * Forms checked by hand against the published inflection tables (Wiktionary's Irish
 * verb entries, which give each tense's independent and dependent forms for every
 * person). Every case where the dependent form is a different word, every
 * autonomous form that is not simply the 3rd person, and a spread of derived ones.
 */
type Golden = [lemma: string, tense: string, person: string, polarity: 'negative' | 'question', forms: string[]]

const GOLDEN: Golden[] = [
  // bí — tá / níl / an bhfuil, bhí / raibh
  ['bí', 'pres', '1s', 'negative', ['níl mé', 'nílim']],
  ['bí', 'pres', '1s', 'question', ['an bhfuil mé', 'an bhfuilim']],
  ['bí', 'pres', '1p', 'negative', ['níl muid', 'nílimid', 'níl sinn']],
  ['bí', 'pres', 'saor', 'negative', ['níltear']],
  ['bí', 'pres', 'saor', 'question', ['an bhfuiltear']],
  ['bí', 'past', '1s', 'negative', ['ní raibh mé', 'ní rabhas']],
  ['bí', 'past', '2s', 'negative', ['ní raibh tú', 'ní rabhais']],
  ['bí', 'past', '1p', 'question', ['an raibh muid', 'an rabhamar', 'an raibh sinn']],
  ['bí', 'past', 'saor', 'negative', ['ní rabhthas']],
  ['bí', 'habPres', '1s', 'question', ['an mbíonn mé', 'an mbím']],
  ['bí', 'habPres', 'saor', 'negative', ['ní bhítear']],
  ['bí', 'fut', '1s', 'negative', ['ní bheidh mé', 'ní bhead', 'ní bheadsa']],
  ['bí', 'cond', '2s', 'negative', ['ní bheifeá']],
  ['bí', 'habPast', '1s', 'question', ['an mbínn']],
  // déan — rinne / dearna
  ['déan', 'past', '1s', 'negative', ['ní dhearna mé', 'ní dhearnas']],
  ['déan', 'past', '1p', 'negative', ['ní dhearna muid', 'ní dhearnamar', 'ní dhearna sinn']],
  ['déan', 'past', 'saor', 'question', ['an ndearnadh']],
  ['déan', 'pres', '1s', 'negative', ['ní dhéanaim', 'ní dhéanann mé']],
  ['déan', 'pres', 'saor', 'negative', ['ní dhéantar']],
  ['déan', 'cond', '1s', 'question', ['an ndéanfainn']],
  // abair — never mutated after ní
  ['abair', 'pres', '1s', 'negative', ['ní deirim', 'ní deir mé']],
  ['abair', 'pres', 'saor', 'question', ['an ndeirtear']],
  ['abair', 'past', '1s', 'negative', ['ní dúirt mé', 'ní dúras']],
  ['abair', 'past', 'saor', 'negative', ['ní dúradh']],
  ['abair', 'fut', '1s', 'negative', ['ní déarfaidh mé', 'ní déarfad']],
  // téigh — chuaigh / deachaigh
  ['téigh', 'past', '1s', 'negative', ['ní dheachaigh mé', 'ní dheachas']],
  ['téigh', 'past', '1p', 'negative', ['ní dheachaigh muid', 'ní dheachamar', 'ní dheachaigh sinn']],
  ['téigh', 'past', 'saor', 'question', ['an ndeachthas']],
  ['téigh', 'fut', '1s', 'negative', ['ní rachaidh mé', 'ní rachad']],
  ['téigh', 'fut', 'saor', 'question', ['an rachfar']],
  ['téigh', 'habPast', '2s', 'question', ['an dtéiteá']],
  // tar — níor tháinig
  ['tar', 'past', '1s', 'negative', ['níor tháinig mé', 'níor thánag']],
  ['tar', 'past', '1p', 'question', ['ar tháinig muid', 'ar thángamar', 'ar tháinig sinn']],
  ['tar', 'past', 'saor', 'negative', ['níor thángthas']],
  ['tar', 'pres', 'saor', 'negative', ['ní thagtar']],
  ['tar', 'fut', '1s', 'negative', ['ní thiocfaidh mé', 'ní thiocfad']],
  // feic — chonaic / faca
  ['feic', 'past', '1s', 'negative', ['ní fhaca mé', 'ní fhacas']],
  ['feic', 'past', '1p', 'negative', ['ní fhaca muid', 'ní fhacamar', 'ní fhaca sinn']],
  ['feic', 'past', 'saor', 'question', ['an bhfacthas']],
  ['feic', 'cond', '1s', 'question', ['an bhfeicfinn']],
  ['feic', 'habPast', 'saor', 'negative', ['ní fheictí']],
  // beir
  ['beir', 'past', '1s', 'negative', ['níor rug mé', 'níor rugas']],
  ['beir', 'past', 'saor', 'question', ['ar rugadh']],
  ['beir', 'habPast', 'saor', 'question', ['an mbeirtí']],
  ['beir', 'fut', '1s', 'negative', ['ní bhéarfaidh mé', 'ní bhéarfad']],
  // clois
  ['clois', 'past', '1s', 'question', ['ar chuala mé', 'ar chualas']],
  ['clois', 'past', 'saor', 'negative', ['níor chualathas']],
  ['clois', 'cond', '2s', 'negative', ['ní chloisfeá']],
  ['clois', 'pres', 'saor', 'question', ['an gcloistear']],
  // faigh — eclipsis after ní, and the faigh- dependent stem
  ['faigh', 'past', '1s', 'negative', ['ní bhfuair mé', 'ní bhfuaireas']],
  ['faigh', 'past', '1p', 'negative', ['ní bhfuair muid', 'ní bhfuaireamar', 'ní bhfuair sinn']],
  ['faigh', 'past', 'saor', 'question', ['an bhfuarthas']],
  ['faigh', 'fut', '1s', 'negative', ['ní bhfaighidh mé', 'ní bhfaighead']],
  ['faigh', 'fut', '1p', 'question', ['an bhfaighidh muid', 'an bhfaighimid', 'an bhfaighidh sinn']],
  ['faigh', 'fut', 'saor', 'negative', ['ní bhfaighfear']],
  ['faigh', 'cond', '2s', 'negative', ['ní bhfaighfeá']],
  ['faigh', 'cond', '3p', 'question', ['an bhfaighidís']],
  ['faigh', 'cond', 'saor', 'question', ['an bhfaighfí']],
  ['faigh', 'habPast', '1s', 'negative', ['ní fhaighinn']],
  ['faigh', 'habPast', 'saor', 'question', ['an bhfaightí']],
  ['faigh', 'pres', '1s', 'negative', ['ní fhaighim', 'ní fhaigheann mé']],
  // ith
  ['ith', 'past', '1s', 'negative', ['níor ith mé', 'níor itheas']],
  ['ith', 'past', 'saor', 'negative', ['níor itheadh']],
  ['ith', 'fut', '1s', 'question', ['an íosfaidh mé', 'an íosfad']],
  ['ith', 'habPast', '2s', 'negative', ['ní iteá']],
  ['ith', 'habPast', 'saor', 'question', ['an ití']],
  ['ith', 'pres', 'saor', 'negative', ['ní itear']],
  // tabhair — the autonomous past stays unlenited
  ['tabhair', 'past', '1s', 'negative', ['níor thug mé', 'níor thugas']],
  ['tabhair', 'past', 'saor', 'negative', ['níor tugadh']],
  ['tabhair', 'past', 'saor', 'question', ['ar tugadh']],
  ['tabhair', 'habPast', 'saor', 'negative', ['ní thugtaí']],
  ['tabhair', 'habPast', 'saor', 'question', ['an dtugtaí']],
  ['tabhair', 'pres', '1s', 'negative', ['ní thugaim', 'ní thugann mé']],
  ['tabhair', 'cond', '2s', 'question', ['an dtabharfá']],
]

describe('Irish irregular verbs — forms checked against the published tables', () => {
  it.each(GOLDEN)('%s %s %s %s', (lemma, tense, person, polarity, expected) => {
    expect(verb(lemma).forms[TENSE[tense]][polarity][person]).toEqual(expected)
  })
})

const NI_FUSED = /^(níl|an bhfuil)/

type Row = { lemma: string; tense: string; id: string; forms: IrregularVerb['forms'][string] }
const rows: Row[] = irregulars.verbs.flatMap((v) =>
  Object.entries(TENSE).flatMap(([tense, id]) =>
    v.forms[id] ? [{ lemma: v.lemma, tense, id, forms: v.forms[id] }] : [],
  ),
)

const stem = (form: string) => form.replace(/^(ní|níor|an|ar) /, '')

describe('Irish irregular verbs — negative and question forms', () => {
  it('use the right particles, and níor goes with ar', () => {
    for (const { lemma, tense, forms } of rows) {
      for (const person of PERSONS) {
        for (let i = 0; i < forms.negative[person].length; i++) {
          const n = forms.negative[person][i]
          const q = forms.question[person][i]
          const where = `${lemma}/${tense}/${person}: ${n} | ${q}`
          expect(n, where).toMatch(/^(ní |níl|níor )/)
          expect(q, where).toMatch(/^(an |ar )/)
          expect(n.startsWith('níor '), where).toBe(q.startsWith('ar '))
        }
      }
    }
  })

  it('keep the same pronoun, and the same alternatives, in all three forms', () => {
    for (const { lemma, tense, forms } of rows) {
      for (const person of PERSONS) {
        const s = forms.statement[person]
        expect(forms.negative[person].length, `${lemma}/${tense}/${person}`).toBe(s.length)
        expect(forms.question[person].length, `${lemma}/${tense}/${person}`).toBe(s.length)
        s.forEach((f, i) => {
          const pronoun = / (mé|tú|sé|sí|muid|sinn|sibh|siad)$/.exec(f)?.[1]
          for (const dep of [forms.negative[person][i], forms.question[person][i]]) {
            const has = / (mé|tú|sé|sí|muid|sinn|sibh|siad)$/.exec(dep)?.[1]
            expect(has, `${lemma}/${tense}/${person}: ${f} → ${dep}`).toBe(pronoun)
          }
        })
      }
    }
  })

  it('give the negative and the question of a form the same dependent form', () => {
    for (const { lemma, tense, forms } of rows) {
      for (const person of PERSONS) {
        forms.negative[person].forEach((n, i) => {
          if (NI_FUSED.test(n)) return // níl / nílim: fused with ní, not ní + a form
          const q = forms.question[person][i]
          expect(unmutate(stem(n)), `${lemma}/${tense}/${person}: ${n} | ${q}`).toBe(unmutate(stem(q)))
        })
      }
    }
  })

  /**
   * One tense of one verb mutates the same way after the same particle in every
   * person — except the autonomous past, which is not lenited, and neither is what
   * follows níor and ar. Anything else differing is a typo.
   */
  it('mutate every person of a tense the way its 3rd singular does', () => {
    for (const { lemma, tense, forms } of rows) {
      for (const polarity of ['negative', 'question'] as const) {
        const reference = mutationOf(stem(forms[polarity]['3s'][0]))
        for (const person of PERSONS) {
          forms[polarity][person].forEach((form, i) => {
            if (NI_FUSED.test(form)) return
            const where = `${lemma}/${tense}/${polarity}/${person}: ${form}`
            const actual = mutationOf(stem(form))
            if (actual === reference) return
            const unlenitedAutonomous =
              person === 'saor' &&
              tense === 'past' &&
              reference === 'lenition' &&
              actual === 'none' &&
              mutationOf(forms.statement.saor[i]) === 'none'
            expect(unlenitedAutonomous, where).toBe(true)
          })
        }
      }
    }
  })
})
