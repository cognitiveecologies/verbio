import { describe, expect, it } from 'vitest'
import { conjugate, enumerateSlots, personsFor } from './conjugate'
import { makePack } from './registry'
import { taggedText } from './text-builder'
import { NONFINITE } from './types'

import { meta as esMeta } from './es/meta'
import { verbs as esVerbs } from './es/verbs'
import { meta as frMeta } from './fr/meta'
import { verbs as frVerbs } from './fr/verbs'
import { meta as gaMeta } from './ga/meta'
import { verbs as gaVerbs } from './ga/verbs'

const es = makePack(esMeta, esVerbs, [])
const fr = makePack(frMeta, frVerbs, [])
const ga = makePack(gaMeta, gaVerbs, [])

const verbOf = (pack: typeof es, lemma: string) => {
  const v = pack.verbs.find((x) => x.lemma === lemma)
  if (!v) throw new Error(`no ${lemma}`)
  return v
}
const form = (pack: typeof es, lemma: string, paradigm: string, person: string) =>
  conjugate(pack, verbOf(pack, lemma), paradigm, person)

describe('Spanish — curated forms', () => {
  it('reads the preterite and present straight out of the data', () => {
    expect(form(es, 'hablar', 'preterito', '1s')).toEqual(['hablé'])
    expect(form(es, 'tener', 'presente', '1s')).toEqual(['tengo'])
    expect(form(es, 'ser', 'imperfecto', '1p')).toEqual(['éramos'])
  })
})

describe('Spanish — derived forms', () => {
  it('builds the future and conditional from the declared stem', () => {
    expect(form(es, 'tener', 'futuro', '1s')).toEqual(['tendré'])
    expect(form(es, 'hacer', 'condicional', '3p')).toEqual(['harían'])
    // oír's infinitive accent is not carried into the stem.
    expect(form(es, 'oír', 'futuro', '1s')).toEqual(['oiré'])
  })

  it('derives the imperfect subjunctive from the 3rd plural preterite, both series', () => {
    expect(form(es, 'hablar', 'subjuntivo_imperfecto', '1s')).toEqual(['hablara', 'hablase'])
    // The nosotros form takes an accent on the stem's last vowel.
    expect(form(es, 'hablar', 'subjuntivo_imperfecto', '1p')).toEqual(['habláramos', 'hablásemos'])
    expect(form(es, 'decir', 'subjuntivo_imperfecto', '1p')).toEqual(['dijéramos', 'dijésemos'])
    expect(form(es, 'ser', 'subjuntivo_imperfecto', '3s')).toEqual(['fuera', 'fuese'])
  })

  it('respells the subjunctive stem where the sound would otherwise change', () => {
    expect(form(es, 'buscar', 'subjuntivo_presente', '1s')).toEqual(['busque'])
    expect(form(es, 'llegar', 'subjuntivo_presente', '1s')).toEqual(['llegue'])
    expect(form(es, 'conocer', 'subjuntivo_presente', '1s')).toEqual(['conozca'])
  })

  it('keeps the unstressed stem in nosotros for -ar/-er stem changers', () => {
    expect(form(es, 'pensar', 'subjuntivo_presente', '1p')).toEqual(['pensemos'])
    expect(form(es, 'pensar', 'subjuntivo_presente', '1s')).toEqual(['piense'])
    // -ir stem changers do change there.
    expect(form(es, 'dormir', 'subjuntivo_presente', '1p')).toEqual(['durmamos'])
  })

  it('uses the irregular tú commands', () => {
    expect(form(es, 'tener', 'imperativo', '2s')).toEqual(['ten'])
    expect(form(es, 'hacer', 'imperativo', '2s')).toEqual(['haz'])
    expect(form(es, 'hablar', 'imperativo', '2s')).toEqual(['habla'])
  })
})

describe('Spanish — compounds', () => {
  it('composes auxiliary and participle', () => {
    expect(form(es, 'hablar', 'preterito_perfecto', '1s')).toEqual(['he hablado'])
    expect(form(es, 'volver', 'pluscuamperfecto', '3p')).toEqual(['habían vuelto'])
    expect(form(es, 'ver', 'futuro_perfecto', '2s')).toEqual(['habrás visto'])
  })

  it('composes the progressive and the periphrastic future', () => {
    expect(form(es, 'leer', 'presente_progresivo', '1s')).toEqual(['estoy leyendo'])
    expect(form(es, 'hablar', 'futuro_perifrastico', '1s')).toEqual(['voy a hablar'])
  })

  it('spreads over both alternatives of a multi-valued auxiliary slot', () => {
    // haber's imperfect subjunctive has -ra and -se series, so the pluperfect
    // subjunctive has to offer both.
    expect(form(es, 'hablar', 'subjuntivo_pluscuamperfecto', '1s')).toEqual([
      'hubiera hablado',
      'hubiese hablado',
    ])
  })

  it('wraps the negative imperative around the subjunctive', () => {
    expect(form(es, 'llegar', 'imperativo_negativo', '2s')).toEqual(['no llegues'])
    expect(form(es, 'hablar', 'imperativo_negativo', '1p')).toEqual(['no hablemos'])
  })

  it('refuses to run an auxiliary through its own compound', () => {
    expect(form(es, 'estar', 'presente_progresivo', '1s')).toBeNull()
    expect(form(es, 'haber', 'pluscuamperfecto', '1s')).toBeNull()
    // But a genuinely idiomatic self-pairing is kept.
    expect(form(es, 'ir', 'futuro_perifrastico', '1s')).toEqual(['voy a ir'])
  })
})

describe('French', () => {
  it('picks the auxiliary per verb', () => {
    expect(form(fr, 'parler', 'passe_compose', '1s')).toEqual(['ai parlé'])
    expect(form(fr, 'aller', 'passe_compose', '1s')).toEqual(['suis allé', 'suis allée'])
  })

  it('accepts every agreement variant with être, masculine first', () => {
    expect(form(fr, 'aller', 'passe_compose', '1p')).toEqual(['sommes allés', 'sommes allées'])
    expect(form(fr, 'partir', 'plus_que_parfait', '3s')).toEqual(['était parti', 'était partie'])
  })

  it('leaves avoir participles invariable', () => {
    expect(form(fr, 'parler', 'passe_compose', '1p')).toEqual(['avons parlé'])
  })

  it('builds the passé simple from its class', () => {
    expect(form(fr, 'parler', 'passe_simple', '3s')).toEqual(['parla'])
    expect(form(fr, 'être', 'passe_simple', '3s')).toEqual(['fut'])
    expect(form(fr, 'être', 'passe_simple', '3p')).toEqual(['furent'])
    expect(form(fr, 'venir', 'passe_simple', '3p')).toEqual(['vinrent'])
  })

  it('builds the imperfect subjunctive on the passé simple theme vowel', () => {
    expect(form(fr, 'parler', 'subjonctif_imparfait', '3s')).toEqual(['parlât'])
    expect(form(fr, 'être', 'subjonctif_imparfait', '3s')).toEqual(['fût'])
    expect(form(fr, 'avoir', 'subjonctif_imparfait', '3s')).toEqual(['eût'])
    expect(form(fr, 'venir', 'subjonctif_imparfait', '3s')).toEqual(['vînt'])
  })

  it('derives the subjunctive from the ils and nous stems', () => {
    expect(form(fr, 'prendre', 'subjonctif_present', '1s')).toEqual(['prenne'])
    expect(form(fr, 'prendre', 'subjonctif_present', '1p')).toEqual(['prenions'])
  })

  it('drops the -s of the tu imperative for -er verbs only', () => {
    expect(form(fr, 'parler', 'imperatif', '2s')).toEqual(['parle'])
    expect(form(fr, 'finir', 'imperatif', '2s')).toEqual(['finis'])
  })

  it('elides ne before a vowel in the negative imperative', () => {
    expect(form(fr, 'parler', 'imperatif_negatif', '2s')).toEqual(['ne parle pas'])
    expect(form(fr, 'avoir', 'imperatif_negatif', '2s')).toEqual(['n’aie pas'])
  })

  it('elides the progressive joiner before a vowel', () => {
    expect(form(fr, 'parler', 'present_progressif', '1s')).toEqual(['suis en train de parler'])
    expect(form(fr, 'écrire', 'present_progressif', '1s')).toEqual(['suis en train d’écrire'])
  })
})

describe('Irish', () => {
  it('accepts synthetic and analytic forms alike', () => {
    expect(form(ga, 'bí', 'aimsir_chaite', '1s')).toEqual(['bhí mé', 'bhíos'])
  })

  it('keeps the autonomous form as a person slot, not a paradigm', () => {
    expect(form(ga, 'glan', 'aimsir_chaite', 'saor')).toEqual(['glanadh'])
    // …which is what keeps it out of the colour system entirely.
    const chaite = ga.meta.paradigms.find((p) => p.id === 'aimsir_chaite')!
    expect(chaite.cell).toBe('past.perfective')
  })

  it('inserts h after ná before a vowel', () => {
    expect(form(ga, 'ól', 'modh_ordaitheach_diultach', '2s')).toEqual(['ná hól'])
    expect(form(ga, 'bris', 'modh_ordaitheach_diultach', '2s')).toEqual(['ná bris'])
  })

  it('composes the progressive from bí + ag + verbal noun', () => {
    expect(form(ga, 'labhair', 'caite_leantach', '3s')).toEqual(['bhí sé ag labhairt'])
  })

  it('gives bí no progressive of its own', () => {
    expect(form(ga, 'bí', 'laithreach_leantach', '1s')).toBeNull()
  })
})

describe('personsFor and enumerateSlots', () => {
  it('collapses non-finite paradigms to a single slot', () => {
    const infinitive = es.meta.paradigms.find((p) => p.id === 'infinitivo')!
    expect(personsFor(es, infinitive)).toEqual([NONFINITE])
  })

  it('excludes regional persons unless asked for', () => {
    const present = es.meta.paradigms.find((p) => p.id === 'presente')!
    expect(personsFor(es, present)).not.toContain('2s_vos')
    expect(personsFor(es, present)).not.toContain('2p')
    expect(personsFor(es, present, true)).toContain('2p')
  })

  it('restricts a paradigm to the persons it declares', () => {
    const imperative = es.meta.paradigms.find((p) => p.id === 'imperativo')!
    expect(personsFor(es, imperative)).not.toContain('1s')
  })

  it('omits literary paradigms by default', () => {
    const ids = new Set(enumerateSlots(fr).map((s) => s.paradigmId))
    expect(ids.has('passe_simple')).toBe(false)
    expect(ids.has('subjonctif_imparfait')).toBe(false)
    expect(ids.has('passe_compose')).toBe(true)
  })

  it('honours a paradigm filter', () => {
    const slots = enumerateSlots(es, { paradigmIds: ['preterito'] })
    expect(slots.length).toBeGreaterThan(0)
    expect(slots.every((s) => s.paradigmId === 'preterito')).toBe(true)
  })

  it('never emits a slot it cannot answer', () => {
    for (const slot of enumerateSlots(es)) {
      expect(conjugate(es, slot.verb, slot.paradigmId, slot.person)).not.toBeNull()
    }
  })
})

describe('taggedText', () => {
  it('resolves offsets that slice back to the surface', () => {
    const text = taggedText({
      id: 't',
      title: 'T',
      level: 'A1',
      body: 'Cuando era niña, vivía allí.',
      verbs: [
        ['era', 'ser', 'imperfecto', '1s'],
        ['vivía', 'vivir', 'imperfecto', '1s'],
      ],
    })
    for (const v of text.verbs) {
      expect(text.body.slice(v.start, v.end)).toBe(v.surface)
    }
  })

  it('will not match a surface inside a longer word', () => {
    // "vi" must land on the standalone word, not on the "vi" inside "vivía".
    const text = taggedText({
      id: 't',
      title: 'T',
      level: 'A1',
      body: 'Ella vivía aquí y yo vi el gato.',
      verbs: [['vi', 'ver', 'preterito', '1s']],
    })
    expect(text.verbs[0].start).toBe(21)
    expect(text.body.slice(text.verbs[0].start, text.verbs[0].end)).toBe('vi')
  })

  it('takes repeated forms in order', () => {
    const text = taggedText({
      id: 't',
      title: 'T',
      level: 'A1',
      body: 'Bhí mé ann agus bhí sé ann.',
      verbs: [
        ['Bhí', 'bí', 'aimsir_chaite', '1s'],
        ['bhí', 'bí', 'aimsir_chaite', '3s'],
      ],
    })
    expect(text.verbs[0].start).toBeLessThan(text.verbs[1].start)
  })

  it('fails loudly when a tag does not occur in the passage', () => {
    expect(() =>
      taggedText({
        id: 'broken',
        title: 'T',
        level: 'A1',
        body: 'Cuando era niña.',
        verbs: [['hablaba', 'hablar', 'imperfecto', '1s']],
      }),
    ).toThrow(/could not find "hablaba"/)
  })
})
