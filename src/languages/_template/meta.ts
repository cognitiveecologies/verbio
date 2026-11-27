/**
 * Template for a new language pack. Copy this directory, fill it in, and add the
 * code to LANGUAGE_METAS and LOADERS in ../registry.ts. Nothing else changes —
 * the colour system, the drill and identification mode are all driven from here.
 *
 * The order of work that tends to go smoothest:
 *
 *   1. persons      — including any the Romance languages don't have (duals in
 *                     Arabic, the Irish-style autonomous slot). Model voice and
 *                     impersonality as *person slots*, never as new colours.
 *   2. paradigms    — map each one onto a canonical cell in
 *                     ../../theme/tam-registry.ts by what it *means*, not by how
 *                     it's built. Two languages doing the same job must share the
 *                     same cell; that identity is the whole point.
 *   3. protect      — any letter that decomposes under NFD but is not an accented
 *                     letter. Getting this wrong makes the drill forgive real errors.
 *   4. verbs, texts — see the es/, fr/ and ga/ packs for the two authoring styles:
 *                     a builder (Spanish, French) where the grammar states
 *                     exception-free rules, plain objects (Irish) where it doesn't.
 *
 * Run `npm run validate` as you go. It will tell you about colour collisions,
 * partial paradigms, and text tags that have drifted off their words.
 *
 * Notes on the languages already planned:
 *
 *   Arabic   Set script: 'arabic' and dir: 'rtl'. al-māḍī maps to past.perfective
 *            and al-muḍāriʿ al-marfūʿ to present.simple; al-manṣūb is subj.present.
 *            The jussive (al-majzūm) has no clean canonical home — it spans
 *            negation and command — so give it {nearest: 'imp.affirmative', offset}
 *            rather than forcing it into an existing cell.
 *   Russian  Aspect is lexical, not inflectional. Pair the verbs with
 *            `aspectPartner` and map past-perfective to past.perfective and
 *            past-imperfective to past.imperfective, which is exactly the
 *            Spanish pretérito/imperfecto split on the same two swatches.
 *   Welsh    Literary and colloquial registers are effectively two paradigm sets.
 *            Either pick one, or carry both and use `archaic` to keep the literary
 *            forms out of drills by default the way French passé simple is.
 */

import type { LanguageMeta } from '../types'

export const meta: LanguageMeta = {
  code: 'xx',
  name: 'Language',
  nativeName: 'Language',
  script: 'latin',
  dir: 'ltr',

  protect: [],

  persons: [
    { id: '1s', label: 'I', en: 'I' },
    { id: '2s', label: 'you', en: 'you (sg.)' },
    { id: '3s', label: 'he/she', en: 'he / she' },
    { id: '1p', label: 'we', en: 'we' },
    { id: '2p', label: 'you (pl.)', en: 'you (pl.)' },
    { id: '3p', label: 'they', en: 'they' },
  ],

  paradigms: [
    {
      id: 'present',
      native: 'present',
      en: 'present',
      cell: 'present.simple',
      formation: 'How the form is built — shown when you miss it.',
    },
    {
      id: 'past',
      native: 'past',
      en: 'past',
      // The narrative/completed past. Same swatch as Spanish pretérito,
      // French passé composé and Irish aimsir chaite.
      cell: 'past.perfective',
    },
  ],
}
