import { describe, expect, it } from 'vitest'
import { eclipse, lenite, mutate, mutationOf, stripDPrefix, unmutate } from './mutation'

describe('lenite', () => {
  it('puts an h after the consonants that lenite', () => {
    expect(lenite('déan')).toBe('dhéan')
    expect(lenite('tagann')).toBe('thagann')
    expect(lenite('bíonn')).toBe('bhíonn')
    expect(lenite('feic')).toBe('fheic')
    expect(lenite('cloiseann')).toBe('chloiseann')
    expect(lenite('géill')).toBe('ghéill')
    expect(lenite('pós')).toBe('phós')
    expect(lenite('mol')).toBe('mhol')
  })

  it('leaves vowels, l, n, r and the s-clusters alone', () => {
    for (const w of ['ól', 'ith', 'labhair', 'nigh', 'rug', 'scríobh', 'smaoinigh', 'stad', 'spól']) {
      expect(lenite(w)).toBe(w)
    }
  })

  it('lenites s before a vowel', () => {
    expect(lenite('suigh')).toBe('shuigh')
  })

  it('does not lenite twice', () => {
    expect(lenite('dhéan')).toBe('dhéan')
  })
})

describe('eclipse', () => {
  it('applies the urú to the seven consonants that take one', () => {
    expect(eclipse('bíonn')).toBe('mbíonn')
    expect(eclipse('cloiseann')).toBe('gcloiseann')
    expect(eclipse('déan')).toBe('ndéan')
    expect(eclipse('fuair')).toBe('bhfuair')
    expect(eclipse('gearr')).toBe('ngearr')
    expect(eclipse('pós')).toBe('bpós')
    expect(eclipse('téann')).toBe('dtéann')
  })

  it('leaves everything else alone', () => {
    for (const w of ['ith', 'rachaidh', 'ól', 'labhair', 'mol', 'sábháil']) expect(eclipse(w)).toBe(w)
  })
})

describe('unmutate', () => {
  it('takes lenition, eclipsis and d’ off', () => {
    expect(unmutate('dhearna')).toBe('dearna')
    expect(unmutate('ndearna')).toBe('dearna')
    expect(unmutate('bhfuair')).toBe('fuair')
    expect(unmutate('dtéann')).toBe('téann')
    expect(unmutate('mbíonn')).toBe('bíonn')
    expect(unmutate('gcloiseann')).toBe('cloiseann')
    expect(unmutate('d’fheicfeadh')).toBe('feicfeadh')
    expect(unmutate('tháinig')).toBe('táinig')
  })

  it('leaves an unmutated word alone', () => {
    for (const w of ['deir', 'dúirt', 'rug', 'itheann', 'déanfaidh']) expect(unmutate(w)).toBe(w)
  })

  it('undoes what lenite and eclipse do', () => {
    for (const w of ['déan', 'tagann', 'bíonn', 'fuair', 'cloisfidh', 'rug', 'ith']) {
      expect(unmutate(lenite(w))).toBe(w)
      expect(unmutate(eclipse(w))).toBe(w)
    }
  })
})

describe('mutationOf', () => {
  it('names the mutation a word carries', () => {
    expect(mutationOf('bhfuair')).toBe('eclipsis')
    expect(mutationOf('ndeachaigh')).toBe('eclipsis')
    expect(mutationOf('dhéanann')).toBe('lenition')
    expect(mutationOf('chuala')).toBe('lenition')
    expect(mutationOf('deir')).toBe('none')
    expect(mutationOf('rug')).toBe('none')
    expect(mutationOf('itheann')).toBe('none')
  })
})

describe('mutate / stripDPrefix', () => {
  it('re-mutates from the bare form, whatever it was before', () => {
    expect(mutate('dhéanfainn', 'eclipsis')).toBe('ndéanfainn')
    expect(mutate('déanaim', 'lenition')).toBe('dhéanaim')
    expect(mutate('d’fhaighinn', 'eclipsis')).toBe('bhfaighinn')
    expect(mutate('thugas', 'none')).toBe('tugas')
  })

  it('strips the d’ prefix', () => {
    expect(stripDPrefix('d’ith')).toBe('ith')
    expect(stripDPrefix('déan')).toBe('déan')
  })
})
