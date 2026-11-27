/**
 * Builder for French verb entries. Same principle as the Spanish one: curate what
 * is unpredictable, derive what a grammar states without exceptions.
 *
 *   curated    présent, participe passé, the future stem, the passé simple stem
 *   derived    imparfait      (nous-stem + fixed endings; only être escapes it)
 *              futur          (stem + fixed endings, no exceptions)
 *              conditionnel   (future stem + imparfait endings, no exceptions)
 *              passé simple   (stem + one of four ending sets)
 *              subjonctif     (ils-stem for the singular and 3rd plural,
 *                              nous-stem for nous/vous — reliable enough that the
 *                              seven verbs it fails on are simply overridden)
 *              participe présent, impératif
 */

import { NONFINITE, type VerbEntry, type VerbTag } from '../types'

type Six = [string, string, string, string, string, string]

const PERSON_KEYS = ['1s', '2s', '3s', '1p', '2p', '3p'] as const

function table(forms: Six): Record<string, string> {
  return Object.fromEntries(PERSON_KEYS.map((k, i) => [k, forms[i]]))
}

function suffix(stem: string, endings: Six): Six {
  return endings.map((e) => stem + e) as Six
}

const FUT: Six = ['ai', 'as', 'a', 'ons', 'ez', 'ont']
const IMPF: Six = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient']

/** The four passé simple ending sets. A verb declares which one it takes. */
const PS_ENDINGS: Record<'a' | 'i' | 'u' | 'in', Six> = {
  a: ['ai', 'as', 'a', 'âmes', 'âtes', 'èrent'],
  i: ['is', 'is', 'it', 'îmes', 'îtes', 'irent'],
  u: ['us', 'us', 'ut', 'ûmes', 'ûtes', 'urent'],
  in: ['ins', 'ins', 'int', 'înmes', 'întes', 'inrent'],
}

/**
 * The vowel each passé simple class adds to its stem. The imperfect subjunctive
 * is built on stem + this vowel (parl + a -> parlasse, parlât), not on the bare
 * stem.
 */
const PS_THEME: Record<'a' | 'i' | 'u' | 'in', string> = { a: 'a', i: 'i', u: 'u', in: 'in' }

const CIRCUMFLEX: Record<string, string> = { a: 'â', e: 'ê', i: 'î', o: 'ô', u: 'û' }

function circumflexLastVowel(stem: string): string {
  for (let i = stem.length - 1; i >= 0; i--) {
    const hat = CIRCUMFLEX[stem[i]]
    if (hat) return stem.slice(0, i) + hat + stem.slice(i + 1)
  }
  return stem
}

/**
 * Imperfect subjunctive from the passé simple stem: parla -> parlasse, parlât.
 * Literary only, and excluded from drills by default, but it belongs in the
 * colour key and shows up in anything written before about 1950.
 */
function imperfectSubjunctive(psStem: string): Six {
  const hat = circumflexLastVowel(psStem)
  return [
    `${psStem}sse`,
    `${psStem}sses`,
    `${hat}t`,
    `${psStem}ssions`,
    `${psStem}ssiez`,
    `${psStem}ssent`,
  ]
}

export type VerbSpec = {
  lemma: string
  gloss: string
  freqRank?: number
  tags?: VerbTag[]
  /** présent — curated. Everything else keys off it. */
  pres: Six
  /** Future/conditional stem, including its final -r: parler-, ir-, ser-, aur-. */
  futStem: string
  /** Passé simple stem and which ending set it takes. */
  ps: [stem: string, type: 'a' | 'i' | 'u' | 'in']
  /** Only être needs this. */
  impf?: Six
  /** Override for the seven verbs the ils-stem rule does not predict. */
  subj?: Six
  /** Override for être, avoir, savoir, vouloir. */
  imper?: [string, string, string]
  /** Override for être (étant), avoir (ayant), savoir (sachant). */
  ppres?: string
  part: string | string[]
  /** être for motion and change-of-state verbs; defaults to avoir. */
  aux?: 'être' | 'avoir'
  /** Paradigms this verb must not be drilled in. See VerbEntry.excludeFrom. */
  excludeFrom?: string[]
}

export function verb(spec: VerbSpec): VerbEntry {
  const { lemma, pres, futStem } = spec

  // The nous form minus -ons is the stem for the imperfect, the present
  // participle, and the nous/vous of the subjunctive.
  const nousStem = pres[3].replace(/ons$/, '')
  const ilsStem = pres[5].replace(/ent$/, '')

  const impf = spec.impf ?? suffix(nousStem, IMPF)
  const subj: Six = spec.subj ?? [
    `${ilsStem}e`,
    `${ilsStem}es`,
    `${ilsStem}e`,
    `${nousStem}ions`,
    `${nousStem}iez`,
    `${ilsStem}ent`,
  ]

  // -er verbs drop the final -s of the tu form in the imperative: parle, not "parles".
  const tu = lemma.endsWith('er') ? pres[1].replace(/s$/, '') : pres[1]
  const [imp2s, imp1p, imp2p] = spec.imper ?? [tu, pres[3], pres[4]]

  const [psStem, psType] = spec.ps

  return {
    lemma,
    gloss: spec.gloss,
    freqRank: spec.freqRank,
    tags: spec.tags ?? [],
    aux: spec.aux,
    excludeFrom: spec.excludeFrom,
    forms: {
      present: table(pres),
      imparfait: table(impf),
      passe_simple: table(suffix(psStem, PS_ENDINGS[psType])),
      futur_simple: table(suffix(futStem, FUT)),
      conditionnel: table(suffix(futStem, IMPF)),
      subjonctif_present: table(subj),
      subjonctif_imparfait: table(imperfectSubjunctive(psStem + PS_THEME[psType])),
      imperatif: { '2s': imp2s, '1p': imp1p, '2p': imp2p },
      infinitif: { [NONFINITE]: lemma },
      participe_present: { [NONFINITE]: spec.ppres ?? `${nousStem}ant` },
      participe_passe: { [NONFINITE]: spec.part },
    },
  }
}
