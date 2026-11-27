import type { HintMap } from '../hints'

/**
 * Irish rules and worked examples.
 *
 * The present habitual is the one place where only `bí` has the form at all, so
 * both of its examples are necessarily on the same lemma — the drill's
 * "different verb" preference falls back gracefully.
 */
export const HINTS: HintMap = {
  aimsir_laithreach: {
    rule: 'What happens, or is happening now. Root + -(a)im or -(e)ann.',
    examples: [
      { text: 'Ólaim tae gach maidin.', form: 'Ólaim', lemma: 'ól', en: 'I drink tea every morning.' },
      { text: 'Glanann sí an teach gach seachtain.', form: 'Glanann', lemma: 'glan', en: 'She cleans the house every week.' },
    ],
    persons: {
      saor: {
        rule: 'Present, with no one named. Root + -tar (-tear after a slender vowel); second conjugation -aítear / -ítear.',
        examples: [
          { text: 'Glantar an teach gach seachtain.', form: 'Glantar', lemma: 'glan', en: 'The house is cleaned every week.' },
          { text: 'Ceannaítear bainne anseo gach maidin.', form: 'Ceannaítear', lemma: 'ceannaigh', en: 'Milk is bought here every morning.' },
        ],
      },
    },
  },
  aimsir_ghnathlaithreach: {
    rule: 'What habitually is, as opposed to what is right now. Only bí has it: bíonn, not tá.',
    examples: [
      { text: 'Bíonn sé fuar sa gheimhreadh.', form: 'Bíonn', lemma: 'bí', en: 'It is (habitually) cold in winter.' },
      { text: 'Bím anseo gach Satharn.', form: 'Bím', lemma: 'bí', en: 'I am here every Saturday.' },
    ],
    persons: {
      saor: {
        rule: 'Only bí has it: bítear. Do not use tá-forms for the habitual.',
        examples: [
          { text: 'Bítear ag obair anseo gach lá.', form: 'Bítear', lemma: 'bí', en: 'One is (habitually) working here every day.' },
          { text: 'Bítear ag ól tae anseo gach tráthnóna.', form: 'Bítear', lemma: 'bí', en: 'One is (habitually) drinking tea here every evening.' },
        ],
      },
    },
  },
  aimsir_chaite: {
    rule: 'It happened. Lenite the first consonant, or put d’ before a vowel.',
    examples: [
      { text: 'Cheannaigh mé bainne inné.', form: 'Cheannaigh', lemma: 'ceannaigh', en: 'I bought milk yesterday.' },
      { text: 'Ghlan sí an teach.', form: 'Ghlan', lemma: 'glan', en: 'She cleaned the house.' },
    ],
    persons: {
      saor: {
        rule: 'Past, with no one named. Root + -adh (-eadh after a slender vowel); second conjugation -aíodh / -íodh. No lenition, unlike mé/tú/sé. The irregular verbs have their own: rinneadh, dúradh, chonacthas.',
        examples: [
          { text: 'Briseadh an fhuinneog aréir.', form: 'Briseadh', lemma: 'bris', en: 'The window was broken last night.' },
          { text: 'Ceannaíodh teach nua anuraidh.', form: 'Ceannaíodh', lemma: 'ceannaigh', en: 'A new house was bought last year.' },
        ],
      },
    },
  },
  aimsir_ghnathchaite: {
    rule: 'What used to happen. Lenition plus -(a)inn / -(e)adh — the Spanish imperfecto’s job.',
    examples: [
      { text: 'Théinn ann gach samhradh.', form: 'Théinn', lemma: 'téigh', en: 'I used to go there every summer.' },
      { text: 'Ghlanadh sé an carr gach Domhnach.', form: 'Ghlanadh', lemma: 'glan', en: 'He used to clean the car every Sunday.' },
    ],
    persons: {
      saor: {
        rule: 'Used to be done. Lenition + -taí (-tí after a slender vowel); second conjugation -aítí / -ítí.',
        examples: [
          { text: 'Ghlantaí an teach gach Satharn.', form: 'Ghlantaí', lemma: 'glan', en: 'The house used to be cleaned every Saturday.' },
          { text: 'D’óltaí tae anseo gach tráthnóna.', form: 'D’óltaí', lemma: 'ól', en: 'Tea used to be drunk here every evening.' },
        ],
      },
    },
  },
  aimsir_fhaistineach: {
    rule: 'What will happen. -f(a)idh, or -óidh / -eoidh in the second conjugation.',
    examples: [
      { text: 'Ólfaidh mé caife ar ball.', form: 'Ólfaidh', lemma: 'ól', en: 'I will drink coffee later.' },
      { text: 'Ceannóidh sí teach nua.', form: 'Ceannóidh', lemma: 'ceannaigh', en: 'She will buy a new house.' },
    ],
    persons: {
      saor: {
        rule: 'Will be done. Root + -far (-fear after a slender vowel); second conjugation -ófar / -eofar.',
        examples: [
          { text: 'Glanfar an teach amárach.', form: 'Glanfar', lemma: 'glan', en: 'The house will be cleaned tomorrow.' },
          { text: 'Ceannófar teach nua an bhliain seo chugainn.', form: 'Ceannófar', lemma: 'ceannaigh', en: 'A new house will be bought next year.' },
        ],
      },
    },
  },
  modh_coinniollach: {
    rule: 'What would happen. Lenition + the future stem + -f(a)inn / -f(e)adh.',
    examples: [
      { text: 'Dá mbeadh airgead agam, cheannóinn é.', form: 'cheannóinn', lemma: 'ceannaigh', en: 'If I had money, I would buy it.' },
      { text: 'D’ólfainn tae dá mbeadh sé agat.', form: 'D’ólfainn', lemma: 'ól', en: 'I would drink tea if you had it.' },
    ],
    persons: {
      saor: {
        rule: 'Would be done. Lenition + -faí (-fí after a slender vowel); second conjugation -ófaí / -eofaí.',
        examples: [
          { text: 'Ghlanfaí an teach dá mbeadh am ann.', form: 'Ghlanfaí', lemma: 'glan', en: 'The house would be cleaned if there were time.' },
          { text: 'Dá mbeadh airgead ann, cheannófaí teach nua.', form: 'cheannófaí', lemma: 'ceannaigh', en: 'If there were money, a new house would be bought.' },
        ],
      },
    },
  },
  modh_foshuiteach_laithreach: {
    rule: 'Chiefly fixed wishes: go raibh, go n-éirí.',
    examples: [
      { text: 'Go raibh maith agat.', form: 'Go raibh', lemma: 'bí', en: 'Thank you (lit. may there be good at you).' },
      { text: 'Go n-óla sé a shláinte.', form: 'Go n-óla', lemma: 'ól', en: 'May he drink to his health.' },
    ],
    persons: {
      saor: {
        rule: 'Fixed wishes only. go + root + -tar, with eclipsis after go: go n-óltar.',
        examples: [
          { text: 'Go n-óltar a shláinte!', form: 'Go n-óltar', lemma: 'ól', en: 'May his health be drunk!' },
          { text: 'Go rabhthar slán sábháilte.', form: 'Go rabhthar', lemma: 'bí', en: 'May one be safe and sound.' },
        ],
      },
    },
  },
  modh_ordaitheach: {
    rule: 'The bare root is the command.',
    examples: [
      { text: 'Ól do bhainne.', form: 'Ól', lemma: 'ól', en: 'Drink your milk.' },
      { text: 'Glan an bord.', form: 'Glan', lemma: 'glan', en: 'Clean the table.' },
    ],
  },
  modh_ordaitheach_diultach: {
    rule: 'Telling someone not to. ná before the command, ná h before a vowel.',
    examples: [
      { text: 'Ná bris an fhuinneog.', form: 'Ná bris', lemma: 'bris', en: 'Do not break the window.' },
      { text: 'Ná hól é sin.', form: 'Ná hól', lemma: 'ól', en: 'Do not drink that.' },
    ],
  },
  laithreach_leantach: {
    rule: 'In the middle of doing it. tá + ag + the verbal noun.',
    examples: [
      { text: 'Tá mé ag foghlaim Gaeilge.', form: 'Tá mé ag foghlaim', lemma: 'foghlaim', en: 'I am learning Irish.' },
      { text: 'Tá sí ag glanadh an tí.', form: 'Tá sí ag glanadh', lemma: 'glan', en: 'She is cleaning the house.' },
    ],
    persons: {
      saor: {
        rule: 'Táthar + ag + the verbal noun. The saorbhriathar of bí does the work: táthar ag glanadh.',
        examples: [
          { text: 'Táthar ag glanadh an tí.', form: 'Táthar ag glanadh', lemma: 'glan', en: 'The house is being cleaned.' },
          { text: 'Táthar ag foghlaim Gaeilge anseo.', form: 'Táthar ag foghlaim', lemma: 'foghlaim', en: 'Irish is being learned here.' },
        ],
      },
    },
  },
  caite_leantach: {
    rule: 'Was in the middle of doing it. bhí + ag + the verbal noun.',
    examples: [
      { text: 'Bhí mé ag labhairt leis.', form: 'Bhí mé ag labhairt', lemma: 'labhair', en: 'I was speaking with him.' },
      { text: 'Bhí siad ag ól tae.', form: 'Bhí siad ag ól', lemma: 'ól', en: 'They were drinking tea.' },
    ],
    persons: {
      saor: {
        rule: 'Bhíothas + ag + the verbal noun. The past saorbhriathar of bí: bhíothas ag labhairt.',
        examples: [
          { text: 'Bhíothas ag labhairt Gaeilge sa teach.', form: 'Bhíothas ag labhairt', lemma: 'labhair', en: 'Irish was being spoken in the house.' },
          { text: 'Bhíothas ag ól tae sa chistin.', form: 'Bhíothas ag ól', lemma: 'ól', en: 'Tea was being drunk in the kitchen.' },
        ],
      },
    },
  },
  ainm_briathartha: {
    rule: 'The verbal noun — it does the infinitive’s job, but it is a noun. Endings are unpredictable.',
    examples: [
      { text: 'Ba mhaith liom labhairt leat.', form: 'labhairt', lemma: 'labhair', en: 'I would like to speak with you.' },
      { text: 'Is fuath liom glanadh.', form: 'glanadh', lemma: 'glan', en: 'I hate cleaning.' },
    ],
  },
  aidiacht_bhriathartha: {
    rule: 'The verbal adjective: root + -ta / -te / -tha / -the. A past participle.',
    examples: [
      { text: 'Tá an obair déanta.', form: 'déanta', lemma: 'déan', en: 'The work is done.' },
      { text: 'Tá an fhuinneog briste.', form: 'briste', lemma: 'bris', en: 'The window is broken.' },
    ],
  },
}
