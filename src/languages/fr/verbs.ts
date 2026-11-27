/**
 * French verbs — the starter pack.
 *
 * Both auxiliaries, the irregular core, one model of each regular class, and four
 * verbs that take être in the compound tenses (aller, venir, partir, sortir) so
 * that auxiliary selection and participle agreement are both exercised.
 */

import { verb } from './build'
import type { VerbEntry } from '../types'

export const verbs: VerbEntry[] = [
  verb({
    lemma: 'être', gloss: 'to be', freqRank: 1, tags: ['irregular'],
    excludeFrom: ['present_progressif'],
    pres: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'],
    impf: ['étais', 'étais', 'était', 'étions', 'étiez', 'étaient'],
    futStem: 'ser', ps: ['f', 'u'],
    subj: ['sois', 'sois', 'soit', 'soyons', 'soyez', 'soient'],
    imper: ['sois', 'soyons', 'soyez'],
    ppres: 'étant', part: 'été',
  }),
  verb({
    lemma: 'avoir', gloss: 'to have', freqRank: 2, tags: ['irregular'],
    pres: ['ai', 'as', 'a', 'avons', 'avez', 'ont'],
    futStem: 'aur', ps: ['e', 'u'],
    subj: ['aie', 'aies', 'ait', 'ayons', 'ayez', 'aient'],
    imper: ['aie', 'ayons', 'ayez'],
    ppres: 'ayant', part: 'eu',
  }),
  verb({
    lemma: 'aller', gloss: 'to go', freqRank: 3, tags: ['irregular'], aux: 'être',
    pres: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'],
    futStem: 'ir', ps: ['all', 'a'],
    subj: ['aille', 'ailles', 'aille', 'allions', 'alliez', 'aillent'],
    part: 'allé',
  }),
  verb({
    lemma: 'faire', gloss: 'to do, to make', freqRank: 4, tags: ['irregular'],
    pres: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'],
    futStem: 'fer', ps: ['f', 'i'],
    subj: ['fasse', 'fasses', 'fasse', 'fassions', 'fassiez', 'fassent'],
    part: 'fait',
  }),
  verb({
    lemma: 'dire', gloss: 'to say', freqRank: 5, tags: ['irregular'],
    pres: ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'],
    futStem: 'dir', ps: ['d', 'i'], part: 'dit',
  }),
  verb({
    lemma: 'pouvoir', gloss: 'to be able to', freqRank: 6, tags: ['irregular'],
    pres: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'],
    futStem: 'pourr', ps: ['p', 'u'],
    subj: ['puisse', 'puisses', 'puisse', 'puissions', 'puissiez', 'puissent'],
    part: 'pu',
  }),
  verb({
    lemma: 'vouloir', gloss: 'to want', freqRank: 7, tags: ['irregular'],
    pres: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'],
    futStem: 'voudr', ps: ['voul', 'u'],
    subj: ['veuille', 'veuilles', 'veuille', 'voulions', 'vouliez', 'veuillent'],
    imper: ['veuille', 'voulons', 'veuillez'],
    part: 'voulu',
  }),
  verb({
    lemma: 'savoir', gloss: 'to know', freqRank: 8, tags: ['irregular'],
    pres: ['sais', 'sais', 'sait', 'savons', 'savez', 'savent'],
    futStem: 'saur', ps: ['s', 'u'],
    subj: ['sache', 'saches', 'sache', 'sachions', 'sachiez', 'sachent'],
    imper: ['sache', 'sachons', 'sachez'],
    ppres: 'sachant', part: 'su',
  }),
  verb({
    lemma: 'voir', gloss: 'to see', freqRank: 9, tags: ['irregular'],
    pres: ['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'],
    futStem: 'verr', ps: ['v', 'i'], part: 'vu',
  }),
  verb({
    lemma: 'venir', gloss: 'to come', freqRank: 10, tags: ['irregular'], aux: 'être',
    pres: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'],
    futStem: 'viendr', ps: ['v', 'in'], part: 'venu',
  }),
  verb({
    lemma: 'prendre', gloss: 'to take', freqRank: 11, tags: ['irregular'],
    pres: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'],
    futStem: 'prendr', ps: ['pr', 'i'], part: 'pris',
  }),
  verb({
    lemma: 'mettre', gloss: 'to put', freqRank: 12, tags: ['irregular'],
    pres: ['mets', 'mets', 'met', 'mettons', 'mettez', 'mettent'],
    futStem: 'mettr', ps: ['m', 'i'], part: 'mis',
  }),
  verb({
    lemma: 'devoir', gloss: 'to have to, to owe', freqRank: 13, tags: ['irregular'],
    pres: ['dois', 'dois', 'doit', 'devons', 'devez', 'doivent'],
    futStem: 'devr', ps: ['d', 'u'], part: 'dû',
  }),
  verb({
    lemma: 'partir', gloss: 'to leave', freqRank: 14, tags: ['irregular'], aux: 'être',
    pres: ['pars', 'pars', 'part', 'partons', 'partez', 'partent'],
    futStem: 'partir', ps: ['part', 'i'], part: 'parti',
  }),
  verb({
    lemma: 'sortir', gloss: 'to go out', freqRank: 15, tags: ['irregular'], aux: 'être',
    pres: ['sors', 'sors', 'sort', 'sortons', 'sortez', 'sortent'],
    futStem: 'sortir', ps: ['sort', 'i'], part: 'sorti',
  }),
  verb({
    lemma: 'écrire', gloss: 'to write', freqRank: 16, tags: ['irregular'],
    pres: ['écris', 'écris', 'écrit', 'écrivons', 'écrivez', 'écrivent'],
    futStem: 'écrir', ps: ['écriv', 'i'], part: 'écrit',
  }),
  verb({
    lemma: 'lire', gloss: 'to read', freqRank: 17, tags: ['irregular'],
    pres: ['lis', 'lis', 'lit', 'lisons', 'lisez', 'lisent'],
    futStem: 'lir', ps: ['l', 'u'], part: 'lu',
  }),

  // ---- Regular models ------------------------------------------------
  verb({
    lemma: 'parler', gloss: 'to speak', freqRank: 18,
    pres: ['parle', 'parles', 'parle', 'parlons', 'parlez', 'parlent'],
    futStem: 'parler', ps: ['parl', 'a'], part: 'parlé',
  }),
  verb({
    lemma: 'finir', gloss: 'to finish', freqRank: 19,
    pres: ['finis', 'finis', 'finit', 'finissons', 'finissez', 'finissent'],
    futStem: 'finir', ps: ['fin', 'i'], part: 'fini',
  }),
  verb({
    lemma: 'vendre', gloss: 'to sell', freqRank: 20,
    pres: ['vends', 'vends', 'vend', 'vendons', 'vendez', 'vendent'],
    futStem: 'vendr', ps: ['vend', 'i'], part: 'vendu',
  }),
]
