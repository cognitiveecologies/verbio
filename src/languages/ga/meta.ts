import type { LanguageMeta } from '../types'
import { withHints } from '../hints'
import { HINTS } from './hints'

/**
 * Irish.
 *
 * Two things here that the Romance packs don't have:
 *
 * 1. The **saorbhriathar** (autonomous form) is modelled as a person slot rather
 *    than as a separate paradigm. It is a voice, not a tense — and in the colour
 *    system voice is deliberately never a hue. Irish grammar tables list it as a
 *    row inside each tense, so a person slot is both the honest model and the
 *    one that keeps it out of the palette.
 *
 * 2. **Synthetic and analytic forms** coexist (bhí mé / bhíos). Both are correct,
 *    so they are authored as alternatives and both are accepted.
 *
 * Note that the past habitual maps to `past.imperfective` — the same swatch as the
 * Spanish imperfecto and the French imparfait — while the plain past maps to
 * `past.perfective`, the same swatch as the pretérito. Irish has no pluperfect and
 * no compound perfect, so those cells simply stay empty here.
 */
export const meta: LanguageMeta = {
  code: 'ga',
  name: 'Irish',
  nativeName: 'Gaeilge',
  script: 'latin',
  dir: 'ltr',
  irregularDrill: true,

  // The síneadh fada (á é í ó ú) is foldable — it marks length, and typing it
  // wrong is a diacritic slip rather than a different word for drilling purposes.
  protect: [],

  persons: [
    { id: '1s', label: 'mé', en: 'I' },
    { id: '2s', label: 'tú', en: 'you (sg.)' },
    { id: '3s', label: 'sé / sí', en: 'he / she' },
    { id: '1p', label: 'muid / sinn', en: 'we' },
    { id: '2p', label: 'sibh', en: 'you (pl.)' },
    { id: '3p', label: 'siad', en: 'they' },
    { id: 'saor', label: 'saorbhriathar', short: 'saor', en: 'autonomous ("one does")' },
  ],

  paradigms: withHints(HINTS, [
    {
      id: 'aimsir_laithreach',
      native: 'an aimsir láithreach',
      en: 'present',
      cell: 'present.simple',
      formation: 'Root + -(a)im / -(e)ann. First conjugation is monosyllabic; second ends in -igh/-il.',
    },
    {
      id: 'aimsir_ghnathlaithreach',
      native: 'an aimsir ghnáthláithreach',
      en: 'present habitual',
      cell: 'present.habitual',
      formation:
        'Only bí has this: bíonn = habitually is, as opposed to tá = is right now. A distinction the Romance languages collapse.',
    },
    {
      id: 'aimsir_chaite',
      native: 'an aimsir chaite',
      en: 'past',
      cell: 'past.perfective',
      formation:
        'Lenite the initial consonant (or prefix d’ to a vowel): labhair → labhair mé, ól → d’ól mé.',
    },
    {
      id: 'aimsir_ghnathchaite',
      native: 'an aimsir ghnáthchaite',
      en: 'past habitual',
      cell: 'past.imperfective',
      formation:
        'Lenition + -(a)inn / -(e)adh: used to do. The same job as the Spanish imperfecto.',
    },
    {
      id: 'aimsir_fhaistineach',
      native: 'an aimsir fháistineach',
      en: 'future',
      cell: 'future.simple',
      formation: 'Root + -f(a)idh, or -óidh/-eoidh for second-conjugation verbs.',
    },
    {
      id: 'modh_coinniollach',
      native: 'an modh coinníollach',
      en: 'conditional',
      cell: 'cond.simple',
      formation: 'Lenition + future stem + imperfect-style endings: -f(a)inn, -f(e)adh.',
    },
    {
      id: 'modh_foshuiteach_laithreach',
      native: 'an modh foshuiteach láithreach',
      en: 'present subjunctive',
      cell: 'subj.present',
      formation: 'Chiefly in set wishes: go raibh maith agat, go n-éirí leat.',
    },
    {
      id: 'modh_ordaitheach',
      native: 'an modh ordaitheach',
      en: 'imperative',
      cell: 'imp.affirmative',
      formation: 'The bare root is the 2nd person singular command.',
      persons: ['2s', '1p', '2p'],
    },
    {
      id: 'modh_ordaitheach_diultach',
      native: 'an modh ordaitheach diúltach',
      en: 'negative imperative',
      cell: 'imp.negative',
      formation: 'ná + imperative, with an h inserted before a vowel: ná hól.',
      wrap: { from: 'modh_ordaitheach', prefix: 'ná ', beforeVowel: 'ná h' },
      persons: ['2s', '1p', '2p'],
    },

    // Irish expresses the progressive with bí + ag + verbal noun, which is a
    // compound exactly like the Romance ones and composes the same way.
    {
      id: 'laithreach_leantach',
      native: 'tá + ag + ainm briathartha',
      en: 'present progressive',
      cell: 'present.progressive',
      formation: 'aimsir láithreach of bí + ag + verbal noun: tá mé ag labhairt.',
      build: { aux: 'bí', auxParadigm: 'aimsir_laithreach', part: 'ainm_briathartha', join: 'ag ' },
    },
    {
      id: 'caite_leantach',
      native: 'bhí + ag + ainm briathartha',
      en: 'past progressive',
      cell: 'past.progressive',
      formation: 'aimsir chaite of bí + ag + verbal noun: bhí mé ag labhairt.',
      build: { aux: 'bí', auxParadigm: 'aimsir_chaite', part: 'ainm_briathartha', join: 'ag ' },
    },

    {
      id: 'ainm_briathartha',
      native: 'an ainm briathartha',
      en: 'verbal noun',
      cell: 'nonfinite.verbal_noun',
      formation: 'Does the work of the infinitive, but grammatically a noun. Endings are unpredictable.',
      persons: [],
    },
    {
      id: 'aidiacht_bhriathartha',
      native: 'an aidiacht bhriathartha',
      en: 'verbal adjective',
      cell: 'nonfinite.participle',
      formation: 'Root + -ta / -te / -tha / -the. Equivalent to a past participle.',
      persons: [],
    },
  ]),
}
