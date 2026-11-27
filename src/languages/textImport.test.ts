import { describe, expect, it } from 'vitest'
import { buildImportedText } from './textImport'
import { makePack } from './registry'
import { meta as esMeta } from './es/meta'
import { verbs as esVerbs } from './es/verbs'
import { meta as frMeta } from './fr/meta'
import { verbs as frVerbs } from './fr/verbs'

const es = makePack(esMeta, esVerbs, [])
const fr = makePack(frMeta, frVerbs, [])

describe('buildImportedText', () => {
  it('tags a recognised conjugated form with its paradigm', () => {
    const { text, stats } = buildImportedText(es, 'Test', 'Ayer hablé con mi hermana.')
    const hableTag = text.verbs.find((v) => v.surface === 'hablé')
    expect(hableTag?.paradigmId).toBe('preterito')
    expect(hableTag?.lemma).toBe('hablar')
    expect(stats.tagged).toBeGreaterThanOrEqual(1)
  })

  it('leaves unrecognised words untagged', () => {
    const { text } = buildImportedText(es, 'Test', 'Xyzzy plugh.')
    expect(text.verbs).toHaveLength(0)
  })

  it('keeps offsets consistent with the stored body', () => {
    const { text } = buildImportedText(es, 'Test', 'Ella come mucho y él bebe poco.')
    for (const v of text.verbs) {
      expect(text.body.slice(v.start, v.end)).toBe(v.surface)
    }
    expect(text.verbs.length).toBeGreaterThan(0)
  })

  it('records genuine cross-paradigm spelling collisions as alternates', () => {
    // French "parle" is both présent (1s/3s) and présent du subjonctif (1s/3s).
    const { text } = buildImportedText(fr, 'Test', 'Il parle beaucoup.')
    const parle = text.verbs.find((v) => v.surface === 'parle')
    expect(parle).toBeDefined()
    expect(parle?.altParadigmIds?.length).toBeGreaterThan(0)
  })

  it('recovers a verb hidden behind an elided clitic', () => {
    // "j'ai" = j' + ai (avoir, présent, 1s), joined by an apostrophe.
    const { text } = buildImportedText(fr, 'Test', "J'ai faim.")
    const ai = text.verbs.find((v) => v.surface.toLowerCase() === 'ai')
    expect(ai?.lemma).toBe('avoir')
  })

  it('is idempotent on an empty verb match — plain punctuation stays untouched', () => {
    const { text } = buildImportedText(es, 'Test', '¡Hola! ¿Qué tal?')
    for (const v of text.verbs) {
      expect(text.body.slice(v.start, v.end)).toBe(v.surface)
    }
  })
})
