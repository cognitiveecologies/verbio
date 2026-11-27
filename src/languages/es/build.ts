/**
 * Builder for Spanish verb entries.
 *
 * Some Spanish paradigms are genuinely unpredictable and have to be written out;
 * others follow rules with *no exceptions at all*, and typing those by hand would
 * only add transcription errors to a dataset whose whole job is to be right. The
 * split:
 *
 *   curated    presente, pretérito, gerundio, participio, and the subjunctive or
 *              imperative of anything stem-changing or irregular
 *   derived    futuro and condicional (one stem + fixed endings, no exceptions)
 *              imperfecto (regular for every verb but ir, ser, ver)
 *              imperfecto de subjuntivo (mechanical from the 3rd person plural
 *              preterite — this is why `pret` must be right)
 *              presente de subjuntivo and imperativo, where the yo-form predicts
 *              them, with an explicit override wherever it does not
 *
 * Everything derived here is a rule a grammar book states without caveats, which
 * is the bar for automating it.
 */

import { NONFINITE, type VerbEntry, type VerbTag } from '../types'

/** yo, tú, vos, él, nosotros, vosotros, ellos — in the order forms are written. */
type Six = [string, string, string, string, string, string]

const PERSON_KEYS = ['1s', '2s', '3s', '1p', '2p', '3p'] as const

function table(forms: Six): Record<string, string> {
  return Object.fromEntries(PERSON_KEYS.map((k, i) => [k, forms[i]]))
}

const ACCENTED: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' }

/** Accents the last vowel of a stem: habla -> hablá, comie -> comié. */
function accentLastVowel(stem: string): string {
  for (let i = stem.length - 1; i >= 0; i--) {
    const accented = ACCENTED[stem[i]]
    if (accented) return stem.slice(0, i) + accented + stem.slice(i + 1)
  }
  return stem
}

function suffix(stem: string, endings: Six): Six {
  return endings.map((e) => stem + e) as Six
}

/** Infinitive + fixed endings. Irregular verbs supply a different stem, not different endings. */
const FUT_ENDINGS: Six = ['é', 'ás', 'á', 'emos', 'éis', 'án']
const COND_ENDINGS: Six = ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían']
const IMPF_AR: Six = ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban']
const IMPF_ER: Six = ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían']

/**
 * The -ra series of the imperfect subjunctive, from the 3rd person plural
 * preterite: hablaron -> hablara. The -se series is equally correct and is
 * offered alongside it, so both are accepted.
 */
function imperfectSubjunctive(pret3p: string): Record<string, string[]> {
  const stem = pret3p.replace(/ron$/, '')
  const accented = accentLastVowel(stem)
  const ra: Six = [`${stem}ra`, `${stem}ras`, `${stem}ra`, `${accented}ramos`, `${stem}rais`, `${stem}ran`]
  const se: Six = [`${stem}se`, `${stem}ses`, `${stem}se`, `${accented}semos`, `${stem}seis`, `${stem}sen`]
  return Object.fromEntries(PERSON_KEYS.map((k, i) => [k, [ra[i], se[i]]]))
}

/**
 * Spelling adjustments that keep a stem's final consonant sounding the same in
 * front of a new vowel — buscar -> busque, not "busce". Orthography, not morphology.
 */
function respell(stem: string, nextVowel: 'e' | 'a'): string {
  if (nextVowel === 'e') {
    if (stem.endsWith('gu')) return stem
    if (stem.endsWith('c')) return `${stem.slice(0, -1)}qu`
    if (stem.endsWith('g')) return `${stem}u`
    if (stem.endsWith('z')) return `${stem.slice(0, -1)}c`
  } else {
    if (stem.endsWith('gu')) return stem.slice(0, -1)
    if (stem.endsWith('g')) return `${stem.slice(0, -1)}j`
  }
  return stem
}

const SUBJ_AR: Six = ['e', 'es', 'e', 'emos', 'éis', 'en']
const SUBJ_ER: Six = ['a', 'as', 'a', 'amos', 'áis', 'an']

/** Present subjunctive from the yo-form, which is what carries the irregularity. */
function subjunctiveFromYo(lemma: string, pres1s: string): Six {
  const isAr = lemma.endsWith('ar')
  const vowel = isAr ? 'e' : 'a'
  const stem = respell(pres1s.replace(/o$/, ''), vowel)
  return suffix(stem, isAr ? SUBJ_AR : SUBJ_ER)
}

export type VerbSpec = {
  lemma: string
  gloss: string
  freqRank?: number
  tags?: VerbTag[]
  /** presente — always curated: stem changes and irregular yo-forms live here. */
  pres: Six
  /** pretérito — always curated. The imperfect subjunctive is derived from its 3pl. */
  pret: Six
  /** Only ir, ser and ver need this; every other Spanish verb is regular here. */
  impf?: Six
  /** Future/conditional stem. Defaults to the infinitive. */
  futStem?: string
  /**
   * Present subjunctive. Required for stem-changing verbs (pensemos, not
   * "piensemos") and for the handful with a wholly irregular subjunctive.
   */
  subjPres?: Six
  /** Irregular tú command: ten, ven, di, haz, pon, sal, sé, ve. */
  imp2s?: string
  ger: string
  part: string | string[]
  aux?: string
  /** Paradigms this verb must not be drilled in. See VerbEntry.excludeFrom. */
  excludeFrom?: string[]
}

export function verb(spec: VerbSpec): VerbEntry {
  const { lemma, pres, pret } = spec
  const root = lemma.slice(0, -2)
  const futStem = spec.futStem ?? lemma

  const impf = spec.impf ?? suffix(root, lemma.endsWith('ar') ? IMPF_AR : IMPF_ER)
  const subjPres = spec.subjPres ?? subjunctiveFromYo(lemma, pres[0])

  // tú takes the 3rd person singular present unless it is one of the eight
  // irregular commands; every other person borrows the present subjunctive.
  const imp2s = spec.imp2s ?? pres[2]

  return {
    lemma,
    gloss: spec.gloss,
    freqRank: spec.freqRank,
    tags: spec.tags ?? [],
    aux: spec.aux,
    excludeFrom: spec.excludeFrom,
    forms: {
      presente: table(pres),
      preterito: table(pret),
      imperfecto: table(impf),
      futuro: table(suffix(futStem, FUT_ENDINGS)),
      condicional: table(suffix(futStem, COND_ENDINGS)),
      subjuntivo_presente: table(subjPres),
      subjuntivo_imperfecto: imperfectSubjunctive(pret[5]),
      imperativo: {
        '2s': imp2s,
        '3s': subjPres[2],
        '1p': subjPres[3],
        '3p': subjPres[5],
      },
      infinitivo: { [NONFINITE]: lemma },
      gerundio: { [NONFINITE]: spec.ger },
      participio: { [NONFINITE]: spec.part },
    },
  }
}

export const __test = { accentLastVowel, imperfectSubjunctive, subjunctiveFromYo, respell }
