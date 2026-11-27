import { describe, expect, it } from 'vitest'
import { accentGaps, grade, stripDiacritics } from './normalizeAnswer'
import { meta as es } from '../languages/es/meta'
import { meta as fr } from '../languages/fr/meta'
import { meta as ga } from '../languages/ga/meta'

describe('stripDiacritics', () => {
  it('folds ordinary accents', () => {
    expect(stripDiacritics('hablé')).toBe('hable')
    expect(stripDiacritics('à côté où')).toBe('a cote ou')
    expect(stripDiacritics('bhíodh sé')).toBe('bhiodh se')
  })

  it('leaves protected letters alone', () => {
    // The whole point: ñ is a letter, not an accented n.
    expect(stripDiacritics('años', es.protect)).toBe('años')
    expect(stripDiacritics('enseñé', es.protect)).toBe('enseñe')
  })

  it('folds ñ when a language does not protect it', () => {
    expect(stripDiacritics('años')).toBe('anos')
  })
})

describe('grade — the three tiers', () => {
  it('accepts an exact answer', () => {
    expect(grade('hablé', ['hablé'], es).verdict).toBe('correct')
  })

  it('calls a dropped accent "almost" and shows the accented form', () => {
    const g = grade('hable', ['hablé'], es)
    expect(g.verdict).toBe('almost')
    expect(g.expected).toBe('hablé')
  })

  it('never lets an ñ error pass as an accent slip', () => {
    // "anos" vs "años" is a different word, and a forgiving grader here would
    // quietly train the mistake.
    expect(grade('anos', ['años'], es).verdict).toBe('wrong')
    // Missing the ñ is an error even when an accent is also missing alongside it.
    expect(grade('ensene', ['enseñé'], es).verdict).toBe('wrong')
    // The ñ is right and only the acute is missing — that is a genuine slip.
    expect(grade('enseñe', ['enseñé'], es).verdict).toBe('almost')
  })

  it('rejects a wrong form outright', () => {
    expect(grade('hablo', ['hablé'], es).verdict).toBe('wrong')
  })

  it('drops the "almost" tier under strict accents', () => {
    expect(grade('hable', ['hablé'], es, true).verdict).toBe('wrong')
  })

  it('treats an empty answer as wrong, not as an accent miss', () => {
    expect(grade('', ['hablé'], es).verdict).toBe('wrong')
    expect(grade('   ', ['hablé'], es).verdict).toBe('wrong')
  })
})

describe('grade — alternatives', () => {
  it('accepts either subjunctive series and reports which one matched', () => {
    expect(grade('hablase', ['hablara', 'hablase'], es)).toMatchObject({
      verdict: 'correct',
      matched: 'hablase',
    })
  })

  it('accepts Irish synthetic and analytic forms equally', () => {
    const forms = ['bhí mé', 'bhíos']
    expect(grade('bhíos', forms, ga).verdict).toBe('correct')
    expect(grade('bhí mé', forms, ga).verdict).toBe('correct')
    expect(grade('bhios', forms, ga).verdict).toBe('almost')
  })

  it('prefers an exact match over an accent-folded one', () => {
    // If one alternative matches exactly, that must win even when another
    // alternative would also match with accents forgiven.
    const g = grade('este', ['esté', 'este'], es)
    expect(g).toMatchObject({ verdict: 'correct', matched: 'este' })
  })
})

describe('grade — normalisation', () => {
  it('ignores case, surrounding space and terminal punctuation', () => {
    expect(grade('  ¡Habla!  ', ['habla'], es).verdict).toBe('correct')
  })

  it('collapses internal whitespace in compound forms', () => {
    expect(grade('he   hablado', ['he hablado'], es).verdict).toBe('correct')
  })

  it('normalises apostrophe styles', () => {
    expect(grade('j’ai parlé', ["j'ai parlé"], fr).verdict).toBe('correct')
  })

  it('accepts declared spelling equivalents', () => {
    expect(grade('coeur', ['cœur'], fr).verdict).toBe('correct')
  })
})

describe('accentGaps', () => {
  it('points at the character that lost its accent', () => {
    expect(accentGaps('hable', 'hablé')).toEqual([4])
    expect(accentGaps('bhiodh', 'bhíodh')).toEqual([2])
  })

  it('returns nothing when the answer was exact', () => {
    expect(accentGaps('hablé', 'hablé')).toEqual([])
  })

  it('gives up rather than guessing when lengths differ', () => {
    expect(accentGaps('habl', 'hablé')).toEqual([])
  })
})
