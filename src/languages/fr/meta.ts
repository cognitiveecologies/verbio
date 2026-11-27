import type { LanguageMeta } from '../types'
import { withHints } from '../hints'
import { HINTS } from './hints'

/**
 * French.
 *
 * The interesting case for the colour system: passé composé is *morphologically* a
 * present perfect but *functionally* the narrative past, so it takes
 * `past.perfective` — the same swatch as the Spanish pretérito. Passé simple then
 * needs somewhere to go, since the cell it would want is already occupied by the
 * form that actually does that job in speech; it becomes a derived neighbour, one
 * ramp step away. That is the mechanism working as intended rather than a
 * workaround.
 */
export const meta: LanguageMeta = {
  code: 'fr',
  name: 'French',
  nativeName: 'Français',
  script: 'latin',
  dir: 'ltr',

  // No protected letters: every French diacritic (é è ê ë à ù û ç ï î ô) is an
  // accent on a letter that also exists bare, so all of them are foldable.
  protect: [],
  equivalents: [['œ', 'oe'], ['æ', 'ae']],

  persons: [
    { id: '1s', label: 'je', en: 'I' },
    { id: '2s', label: 'tu', en: 'you (sg.)' },
    { id: '3s', label: 'il / elle / on', en: 'he / she / one' },
    { id: '1p', label: 'nous', en: 'we' },
    { id: '2p', label: 'vous', en: 'you (pl./formal)' },
    { id: '3p', label: 'ils / elles', en: 'they' },
  ],

  paradigms: withHints(HINTS, [
    // ---- Indicative --------------------------------------------------
    {
      id: 'present',
      native: 'présent',
      en: 'present',
      cell: 'present.simple',
      formation: 'Stem + -e/-es/-e/-ons/-ez/-ent, with three other conjugation classes.',
    },
    {
      id: 'passe_compose',
      native: 'passé composé',
      en: 'perfect / narrative past',
      cell: 'past.perfective',
      formation:
        'présent of avoir (or être, for motion and reflexive verbs) + past participle. This is the ordinary spoken past.',
      build: {
        aux: 'avoir',
        auxParadigm: 'present',
        part: 'participe_passe',
        auxFromVerb: true,
        agree: 'subject',
      },
    },
    {
      id: 'imparfait',
      native: 'imparfait',
      en: 'imperfect',
      cell: 'past.imperfective',
      formation:
        'From the nous stem of the present + -ais/-ais/-ait/-ions/-iez/-aient. Only être is irregular.',
    },
    {
      id: 'passe_simple',
      native: 'passé simple',
      en: 'simple past (literary)',
      // Functionally the same job as the passé composé, which already holds
      // past.perfective — so this is a derived neighbour: same family, one step.
      cell: { nearest: 'past.perfective', offset: -1 },
      formation: 'The written narrative past. You read it; you do not say it.',
      archaic: true,
    },
    {
      id: 'plus_que_parfait',
      native: 'plus-que-parfait',
      en: 'pluperfect',
      cell: 'past.anterior',
      formation: 'imparfait of avoir/être + past participle.',
      build: {
        aux: 'avoir',
        auxParadigm: 'imparfait',
        part: 'participe_passe',
        auxFromVerb: true,
        agree: 'subject',
      },
    },
    {
      id: 'futur_simple',
      native: 'futur simple',
      en: 'future',
      cell: 'future.simple',
      formation: 'Infinitive + -ai/-as/-a/-ons/-ez/-ont, on an irregular stem for common verbs.',
    },
    {
      id: 'futur_proche',
      native: 'futur proche',
      en: 'near future (aller)',
      cell: 'future.periphrastic',
      formation: 'présent of aller + infinitive.',
      build: { aux: 'aller', auxParadigm: 'present', part: 'infinitif' },
    },
    {
      id: 'futur_anterieur',
      native: 'futur antérieur',
      en: 'future perfect',
      cell: 'future.anterior',
      formation: 'futur of avoir/être + past participle.',
      build: {
        aux: 'avoir',
        auxParadigm: 'futur_simple',
        part: 'participe_passe',
        auxFromVerb: true,
        agree: 'subject',
      },
    },
    {
      id: 'present_progressif',
      native: 'être en train de',
      en: 'present progressive',
      cell: 'present.progressive',
      formation: 'présent of être + en train de + infinitive. French has no inflected progressive.',
      build: {
        aux: 'être',
        auxParadigm: 'present',
        part: 'infinitif',
        join: 'en train de ',
        joinBeforeVowel: 'en train d’',
      },
    },

    // ---- Conditional -------------------------------------------------
    {
      id: 'conditionnel',
      native: 'conditionnel présent',
      en: 'conditional',
      cell: 'cond.simple',
      formation: 'Future stem + imparfait endings.',
    },
    {
      id: 'conditionnel_passe',
      native: 'conditionnel passé',
      en: 'conditional perfect',
      cell: 'cond.perfect',
      formation: 'conditionnel of avoir/être + past participle.',
      build: {
        aux: 'avoir',
        auxParadigm: 'conditionnel',
        part: 'participe_passe',
        auxFromVerb: true,
        agree: 'subject',
      },
    },

    // ---- Subjunctive -------------------------------------------------
    {
      id: 'subjonctif_present',
      native: 'subjonctif présent',
      en: 'present subjunctive',
      cell: 'subj.present',
      formation:
        'From the ils stem of the present + -e/-es/-e/-ions/-iez/-ent. Triggered by que after doubt, will and emotion.',
    },
    {
      id: 'subjonctif_passe',
      native: 'subjonctif passé',
      en: 'perfect subjunctive',
      cell: 'subj.perfect',
      formation: 'subjonctif présent of avoir/être + past participle.',
      build: {
        aux: 'avoir',
        auxParadigm: 'subjonctif_present',
        part: 'participe_passe',
        auxFromVerb: true,
        agree: 'subject',
      },
    },
    {
      id: 'subjonctif_imparfait',
      native: 'subjonctif imparfait',
      en: 'imperfect subjunctive (literary)',
      cell: 'subj.past',
      formation: 'Built on the passé simple stem. Confined to formal writing.',
      archaic: true,
    },

    // ---- Imperative --------------------------------------------------
    {
      id: 'imperatif',
      native: 'impératif',
      en: 'imperative',
      cell: 'imp.affirmative',
      formation: 'The present without its pronoun; ‑er verbs drop the final -s in the tu form.',
      persons: ['2s', '1p', '2p'],
    },
    {
      id: 'imperatif_negatif',
      native: 'impératif négatif',
      en: 'negative imperative',
      cell: 'imp.negative',
      formation: 'ne + imperative + pas, with ne elided to n’ before a vowel.',
      wrap: { from: 'imperatif', prefix: 'ne ', beforeVowel: 'n’', suffix: ' pas' },
      persons: ['2s', '1p', '2p'],
    },

    // ---- Non-finite --------------------------------------------------
    { id: 'infinitif', native: 'infinitif', en: 'infinitive', cell: 'nonfinite.infinitive', persons: [] },
    {
      id: 'participe_present',
      native: 'participe présent',
      en: 'present participle',
      cell: 'nonfinite.gerund',
      formation: 'nous stem + -ant.',
      persons: [],
    },
    {
      id: 'participe_passe',
      native: 'participe passé',
      en: 'past participle',
      cell: 'nonfinite.participle',
      formation: '-é / -i / -u, with a long list of irregulars.',
      persons: [],
    },
  ]),
}
