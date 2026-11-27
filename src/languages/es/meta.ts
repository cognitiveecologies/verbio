import type { LanguageMeta } from '../types'
import { withHints } from '../hints'
import { HINTS } from './hints'

/**
 * Spanish.
 *
 * The deep pack: it exercises nearly every canonical cell, and it is the one
 * language here with a genuine three-way past contrast (pretérito / imperfecto /
 * pretérito perfecto) plus a live two-tense subjunctive. If the colour system
 * survives Spanish it will survive the others.
 */
export const meta: LanguageMeta = {
  code: 'es',
  name: 'Spanish',
  nativeName: 'Español',
  script: 'latin',
  dir: 'ltr',

  // "ñ" is a letter, not an accented n. Folding it would score "anos" as an
  // almost-right "años" and teach the error.
  protect: ['ñ', 'Ñ'],

  persons: [
    { id: '1s', label: 'yo', en: 'I' },
    { id: '2s', label: 'tú', en: 'you (sg.)' },
    { id: '2s_vos', label: 'vos', en: 'you (sg., Rioplatense)', variant: true },
    { id: '3s', label: 'él / ella / usted', en: 'he / she / you (formal)' },
    { id: '1p', label: 'nosotros', en: 'we' },
    { id: '2p', label: 'vosotros', en: 'you (pl., Spain)', variant: true },
    { id: '3p', label: 'ellos / ustedes', en: 'they / you (pl.)' },
  ],

  paradigms: withHints(HINTS, [
    // ---- Indicative, simple ------------------------------------------
    {
      id: 'presente',
      native: 'presente',
      en: 'present',
      cell: 'present.simple',
      formation: 'Stem + -o/-as/-a/-amos/-áis/-an (‑er and ‑ir take e/i vowels).',
    },
    {
      id: 'preterito',
      native: 'pretérito indefinido',
      en: 'preterite',
      cell: 'past.perfective',
      formation:
        'A single completed event. Regular: -é/-aste/-ó… — but the high-frequency verbs use irregular "pretérito fuerte" stems with unstressed endings.',
    },
    {
      id: 'imperfecto',
      native: 'pretérito imperfecto',
      en: 'imperfect',
      cell: 'past.imperfective',
      formation:
        'Used to / was ‑ing / background description. -aba… or -ía…; only ir, ser and ver are irregular.',
    },
    {
      id: 'futuro',
      native: 'futuro simple',
      en: 'future',
      cell: 'future.simple',
      formation: 'Whole infinitive + -é/-ás/-á/-emos/-éis/-án, on an irregular stem for a dozen verbs.',
    },
    {
      id: 'condicional',
      native: 'condicional simple',
      en: 'conditional',
      cell: 'cond.simple',
      formation: 'Same stem as the future + the imperfect -ía endings.',
    },

    // ---- Indicative, compound ---------------------------------------
    {
      id: 'preterito_perfecto',
      native: 'pretérito perfecto compuesto',
      en: 'present perfect',
      cell: 'past.recent_anterior',
      formation: 'presente of haber + participle. Still anchored in the present — not the narrative past.',
      build: { aux: 'haber', auxParadigm: 'presente', part: 'participio' },
    },
    {
      id: 'pluscuamperfecto',
      native: 'pretérito pluscuamperfecto',
      en: 'pluperfect',
      cell: 'past.anterior',
      formation: 'imperfecto of haber + participle. The past behind the past.',
      build: { aux: 'haber', auxParadigm: 'imperfecto', part: 'participio' },
    },
    {
      id: 'futuro_perfecto',
      native: 'futuro perfecto',
      en: 'future perfect',
      cell: 'future.anterior',
      formation: 'futuro of haber + participle.',
      build: { aux: 'haber', auxParadigm: 'futuro', part: 'participio' },
    },
    {
      id: 'condicional_perfecto',
      native: 'condicional perfecto',
      en: 'conditional perfect',
      cell: 'cond.perfect',
      formation: 'condicional of haber + participle. The "would have" of counterfactuals.',
      build: { aux: 'haber', auxParadigm: 'condicional', part: 'participio' },
    },
    {
      id: 'presente_progresivo',
      native: 'presente progresivo',
      en: 'present progressive',
      cell: 'present.progressive',
      formation: 'presente of estar + gerundio.',
      build: { aux: 'estar', auxParadigm: 'presente', part: 'gerundio' },
    },
    {
      id: 'pasado_progresivo',
      native: 'pasado progresivo',
      en: 'past progressive',
      cell: 'past.progressive',
      formation: 'imperfecto of estar + gerundio.',
      build: { aux: 'estar', auxParadigm: 'imperfecto', part: 'gerundio' },
    },
    {
      id: 'futuro_perifrastico',
      native: 'futuro perifrástico',
      en: 'near future (ir a)',
      cell: 'future.periphrastic',
      formation: 'presente of ir + a + infinitive.',
      build: { aux: 'ir', auxParadigm: 'presente', part: 'infinitivo', join: 'a ' },
    },

    // ---- Subjunctive -------------------------------------------------
    {
      id: 'subjuntivo_presente',
      native: 'presente de subjuntivo',
      en: 'present subjunctive',
      cell: 'subj.present',
      formation:
        'Take the 1st person singular present, drop the -o, swap the vowel: hablo → hable, como → coma.',
    },
    {
      id: 'subjuntivo_imperfecto',
      native: 'imperfecto de subjuntivo',
      en: 'imperfect subjunctive',
      cell: 'subj.past',
      formation:
        'From the 3rd person plural preterite: hablaron → hablara / hablase. Both series are fully interchangeable.',
    },
    {
      id: 'subjuntivo_perfecto',
      native: 'pretérito perfecto de subjuntivo',
      en: 'perfect subjunctive',
      cell: 'subj.perfect',
      formation: 'subjuntivo presente of haber + participle.',
      build: { aux: 'haber', auxParadigm: 'subjuntivo_presente', part: 'participio' },
    },
    {
      id: 'subjuntivo_pluscuamperfecto',
      native: 'pluscuamperfecto de subjuntivo',
      en: 'pluperfect subjunctive',
      cell: 'subj.pluperfect',
      formation: 'subjuntivo imperfecto of haber + participle. The "si hubiera…" of lost chances.',
      build: { aux: 'haber', auxParadigm: 'subjuntivo_imperfecto', part: 'participio' },
    },

    // ---- Imperative --------------------------------------------------
    {
      id: 'imperativo',
      native: 'imperativo afirmativo',
      en: 'affirmative imperative',
      cell: 'imp.affirmative',
      formation:
        'tú takes the 3rd person singular present; everything else borrows the present subjunctive.',
      persons: ['2s', '3s', '1p', '3p'],
    },
    {
      id: 'imperativo_negativo',
      native: 'imperativo negativo',
      en: 'negative imperative',
      cell: 'imp.negative',
      formation: 'no + present subjunctive, for every person including tú.',
      wrap: { from: 'subjuntivo_presente', prefix: 'no ' },
      persons: ['2s', '3s', '1p', '3p'],
    },

    // ---- Non-finite --------------------------------------------------
    {
      id: 'infinitivo',
      native: 'infinitivo',
      en: 'infinitive',
      cell: 'nonfinite.infinitive',
      persons: [],
    },
    {
      id: 'gerundio',
      native: 'gerundio',
      en: 'gerund',
      cell: 'nonfinite.gerund',
      formation: '-ando / -iendo. Stem-changing ‑ir verbs raise the vowel: dormir → durmiendo.',
      persons: [],
    },
    {
      id: 'participio',
      native: 'participio',
      en: 'past participle',
      cell: 'nonfinite.participle',
      formation: '-ado / -ido, with a set of irregulars: hecho, dicho, visto, puesto, escrito.',
      persons: [],
    },
  ]),
}
