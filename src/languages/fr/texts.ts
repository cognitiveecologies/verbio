/**
 * French passages.
 *
 * The first is the one that matters most for the colour system: it puts passé
 * composé and imparfait side by side in the same paragraph, and both land on the
 * same two blues as the Spanish pretérito and imperfecto.
 */

import { taggedText } from '../text-builder'
import type { TaggedText } from '../types'

export const texts: TaggedText[] = [
  taggedText({
    id: 'fr-marche',
    title: 'Au marché',
    level: 'A2 — passé composé vs. imparfait',
    body:
      'Quand j’étais étudiant, j’allais au marché tous les samedis. Il y avait un vieux ' +
      'monsieur qui vendait des fruits près de la fontaine. Un matin de novembre, je suis ' +
      'arrivé très tôt et le marché était encore vide. J’ai vu le vieux monsieur qui ' +
      'préparait ses caisses. Il m’a dit bonjour et il m’a donné une pomme. J’ai gardé ce ' +
      'souvenir pendant des années.',
    verbs: [
      ['étais', 'être', 'imparfait', '1s', 'Background: how things were.'],
      ['allais', 'aller', 'imparfait', '1s', '"Tous les samedis" — habitual, so imparfait.'],
      ['avait', 'avoir', 'imparfait', '3s'],
      ['vendait', 'vendre', 'imparfait', '3s'],
      ['suis arrivé', 'arriver', 'passe_compose', '1s', 'A single dated event — and arriver takes être.'],
      ['était', 'être', 'imparfait', '3s'],
      ['ai vu', 'voir', 'passe_compose', '1s'],
      ['préparait', 'préparer', 'imparfait', '3s', 'What he was in the middle of doing.'],
      ['a dit', 'dire', 'passe_compose', '3s'],
      ['a donné', 'donner', 'passe_compose', '3s'],
      ['ai gardé', 'garder', 'passe_compose', '1s'],
    ],
  }),

  taggedText({
    id: 'fr-projets',
    title: 'Projets',
    level: 'B1 — futur, conditionnel, subjonctif',
    body:
      'L’année prochaine je partirai en Irlande. Je vais chercher un appartement à Galway ' +
      'et je travaillerai dans une école. Mes parents veulent que je finisse mes études ' +
      'd’abord. Si j’avais plus d’argent, je partirais tout de suite. Il faut que je sois ' +
      'patient. Quand j’aurai fini, je serai enfin libre.',
    verbs: [
      ['partirai', 'partir', 'futur_simple', '1s'],
      ['vais chercher', 'chercher', 'futur_proche', '1s', 'Same time reference as the futur, more colloquial.'],
      ['travaillerai', 'travailler', 'futur_simple', '1s'],
      ['veulent', 'vouloir', 'present', '3p'],
      ['finisse', 'finir', 'subjonctif_present', '1s', '"Vouloir que" always triggers the subjunctive.'],
      ['avais', 'avoir', 'imparfait', '1s', 'The si-clause takes the imparfait, never the conditionnel.'],
      ['partirais', 'partir', 'conditionnel', '1s'],
      ['sois', 'être', 'subjonctif_present', '1s', '"Il faut que" — subjunctive again.'],
      ['aurai fini', 'finir', 'futur_anterieur', '1s'],
      ['serai', 'être', 'futur_simple', '1s'],
    ],
  }),
]
