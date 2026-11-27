/**
 * The irregular-verb drill's data: the eleven irregular verbs of An Caighdeán
 * Oifigiúil, each tense in its statement, negative and question forms, for every
 * person including the saorbhriathar.
 *
 * Where the forms come from. The statements are not repeated here — they are read
 * straight out of the main pack (`verbs.ts`), so the two cannot disagree. The
 * negative and question forms are built from two small curated things:
 *
 *   BARE        the negative and question of each verb in each tense, in the
 *               analytic form ("ní dheachaigh", "an bhfaca"). This is the part that
 *               has to be curated, because it is the irregularity: the form after
 *               ní and an is sometimes a different word (chuaigh → ní dheachaigh),
 *               sometimes takes a different particle (níor / ar in the past for
 *               verbs with no separate dependent form), and sometimes a different
 *               mutation from the one the rule predicts (ní bhfuair, ní deir).
 *   OVERRIDES   the synthetic and autonomous forms of the verbs whose dependent
 *               form is a different word. Where the dependent stem is the
 *               independent one, these follow by rule; where it is not
 *               (chuas → ní dheachas, bhíothas → ní rabhthas) there is nothing to
 *               derive them from, so they are written out.
 *
 * Everything else is derived: a synthetic or autonomous form (rinneas, déantar,
 * thugtaí) takes the same particle and the same change of mutation as its verb's
 * analytic form does. That keeps ~1,500 forms honest with ~60 hand-written
 * decisions, and it is the reason each of those decisions is checked against the
 * published inflection tables in irregulars.test.ts rather than against this file.
 *
 * Building fails loudly. A form that cannot be derived, an override that nothing
 * uses, or an analytic form that disagrees with its tense's base all throw when
 * this module loads — a drill that quietly produced a wrong form would teach it.
 */

import { meta } from './meta'
import { verbs as mainVerbs } from './verbs'
import { mutate, mutationOf, stripDPrefix } from './mutation'
import {
  type IrregularForms,
  type IrregularSet,
  type IrregularVerb,
  type ParadigmId,
  type PersonId,
  type VerbEntry,
} from '../types'

/** Short names for the tenses, mapped to the pack's paradigm ids. */
const TENSES = {
  pres: 'aimsir_laithreach',
  habPres: 'aimsir_ghnathlaithreach',
  past: 'aimsir_chaite',
  fut: 'aimsir_fhaistineach',
  cond: 'modh_coinniollach',
  habPast: 'aimsir_ghnathchaite',
} as const satisfies Record<string, ParadigmId>

type Tense = keyof typeof TENSES

/** [negative, question] — the analytic forms, with their particle. */
type Dep = [negative: string, question: string]

type Bare = Partial<Record<Tense, Dep>> & Record<'pres' | 'past' | 'fut' | 'cond' | 'habPast', Dep>

const BARE: Record<string, Bare> = {
  'bí': {
    pres: ['níl', 'an bhfuil'],
    habPres: ['ní bhíonn', 'an mbíonn'],
    past: ['ní raibh', 'an raibh'],
    fut: ['ní bheidh', 'an mbeidh'],
    cond: ['ní bheadh', 'an mbeadh'],
    habPast: ['ní bhíodh', 'an mbíodh'],
  },
  'déan': {
    pres: ['ní dhéanann', 'an ndéanann'],
    past: ['ní dhearna', 'an ndearna'],
    fut: ['ní dhéanfaidh', 'an ndéanfaidh'],
    cond: ['ní dhéanfadh', 'an ndéanfadh'],
    habPast: ['ní dhéanadh', 'an ndéanadh'],
  },
  'abair': {
    pres: ['ní deir', 'an ndeir'],
    past: ['ní dúirt', 'an ndúirt'],
    fut: ['ní déarfaidh', 'an ndéarfaidh'],
    cond: ['ní déarfadh', 'an ndéarfadh'],
    habPast: ['ní deireadh', 'an ndeireadh'],
  },
  'téigh': {
    pres: ['ní théann', 'an dtéann'],
    past: ['ní dheachaigh', 'an ndeachaigh'],
    fut: ['ní rachaidh', 'an rachaidh'],
    cond: ['ní rachadh', 'an rachadh'],
    habPast: ['ní théadh', 'an dtéadh'],
  },
  'tar': {
    pres: ['ní thagann', 'an dtagann'],
    past: ['níor tháinig', 'ar tháinig'],
    fut: ['ní thiocfaidh', 'an dtiocfaidh'],
    cond: ['ní thiocfadh', 'an dtiocfadh'],
    habPast: ['ní thagadh', 'an dtagadh'],
  },
  'feic': {
    pres: ['ní fheiceann', 'an bhfeiceann'],
    past: ['ní fhaca', 'an bhfaca'],
    fut: ['ní fheicfidh', 'an bhfeicfidh'],
    cond: ['ní fheicfeadh', 'an bhfeicfeadh'],
    habPast: ['ní fheiceadh', 'an bhfeiceadh'],
  },
  'beir': {
    pres: ['ní bheireann', 'an mbeireann'],
    past: ['níor rug', 'ar rug'],
    fut: ['ní bhéarfaidh', 'an mbéarfaidh'],
    cond: ['ní bhéarfadh', 'an mbéarfadh'],
    habPast: ['ní bheireadh', 'an mbeireadh'],
  },
  'clois': {
    pres: ['ní chloiseann', 'an gcloiseann'],
    past: ['níor chuala', 'ar chuala'],
    fut: ['ní chloisfidh', 'an gcloisfidh'],
    cond: ['ní chloisfeadh', 'an gcloisfeadh'],
    habPast: ['ní chloiseadh', 'an gcloiseadh'],
  },
  'faigh': {
    pres: ['ní fhaigheann', 'an bhfaigheann'],
    past: ['ní bhfuair', 'an bhfuair'],
    fut: ['ní bhfaighidh', 'an bhfaighidh'],
    cond: ['ní bhfaigheadh', 'an bhfaigheadh'],
    habPast: ['ní fhaigheadh', 'an bhfaigheadh'],
  },
  'ith': {
    pres: ['ní itheann', 'an itheann'],
    past: ['níor ith', 'ar ith'],
    fut: ['ní íosfaidh', 'an íosfaidh'],
    cond: ['ní íosfadh', 'an íosfadh'],
    habPast: ['ní itheadh', 'an itheadh'],
  },
  'tabhair': {
    pres: ['ní thugann', 'an dtugann'],
    past: ['níor thug', 'ar thug'],
    fut: ['ní thabharfaidh', 'an dtabharfaidh'],
    cond: ['ní thabharfadh', 'an dtabharfadh'],
    habPast: ['ní thugadh', 'an dtugadh'],
  },
}

/**
 * Verb-and-tense pairs whose dependent form is a different word from the
 * independent one, so a synthetic or autonomous form cannot be derived by rule.
 * Each needs an entry in OVERRIDES for every such form its statement has.
 */
const SUPPLETIVE = new Set([
  'bí|pres', 'bí|past', 'déan|past', 'téigh|past', 'feic|past', 'faigh|fut', 'faigh|cond',
])

/** `lemma|tense|statement form` → [negative, question]. */
const OVERRIDES: Record<string, Dep> = {
  // tá / níl / an bhfuil
  'bí|pres|táim': ['nílim', 'an bhfuilim'],
  'bí|pres|táimid': ['nílimid', 'an bhfuilimid'],
  'bí|pres|táthar': ['níltear', 'an bhfuiltear'],
  // bhí / raibh
  'bí|past|bhíos': ['ní rabhas', 'an rabhas'],
  'bí|past|bhís': ['ní rabhais', 'an rabhais'],
  'bí|past|bhíomar': ['ní rabhamar', 'an rabhamar'],
  'bí|past|bhíothas': ['ní rabhthas', 'an rabhthas'],
  // rinne / dearna
  'déan|past|rinneas': ['ní dhearnas', 'an ndearnas'],
  'déan|past|rinneamar': ['ní dhearnamar', 'an ndearnamar'],
  'déan|past|rinneadh': ['ní dhearnadh', 'an ndearnadh'],
  // chuaigh / deachaigh
  'téigh|past|chuas': ['ní dheachas', 'an ndeachas'],
  'téigh|past|chuamar': ['ní dheachamar', 'an ndeachamar'],
  'téigh|past|chuathas': ['ní dheachthas', 'an ndeachthas'],
  // chonaic / faca
  'feic|past|chonac': ['ní fhacas', 'an bhfacas'],
  'feic|past|chonaiceamar': ['ní fhacamar', 'an bhfacamar'],
  'feic|past|chonacthas': ['ní fhacthas', 'an bhfacthas'],
  // gheobhaidh / faighidh
  'faigh|fut|gheobhad': ['ní bhfaighead', 'an bhfaighead'],
  'faigh|fut|gheobhaimid': ['ní bhfaighimid', 'an bhfaighimid'],
  'faigh|fut|gheofar': ['ní bhfaighfear', 'an bhfaighfear'],
  // gheobhadh / faigheadh
  'faigh|cond|gheobhainn': ['ní bhfaighinn', 'an bhfaighinn'],
  'faigh|cond|gheofá': ['ní bhfaighfeá', 'an bhfaighfeá'],
  'faigh|cond|gheobhaimis': ['ní bhfaighimis', 'an bhfaighimis'],
  'faigh|cond|gheobhaidís': ['ní bhfaighidís', 'an bhfaighidís'],
  'faigh|cond|gheofaí': ['ní bhfaighfí', 'an bhfaighfí'],
}

/** The other pronoun a slot takes: "tá sé" and "tá sí" are both right for the 3rd singular. */
const PRONOUN_ALTERNATES: Record<string, string> = { sé: 'sí', muid: 'sinn' }

const PRONOUN = /^(.+) (mé|tú|sé|sí|muid|sinn|sibh|siad)$/

const asList = (v: string | string[] | undefined): string[] | null =>
  v == null ? null : Array.isArray(v) ? v : [v]

/** Adds the sí / sinn twin of every analytic form that has one, keeping the order. */
function withPronounAlternates(forms: string[]): string[] {
  const out = [...forms]
  for (const form of forms) {
    const m = PRONOUN.exec(form)
    const twin = m && PRONOUN_ALTERNATES[m[2]]
    if (twin && !out.includes(`${m[1]} ${twin}`)) out.push(`${m[1]} ${twin}`)
  }
  return out
}

const usedOverrides = new Set<string>()

/**
 * The negative and question forms of one statement form.
 *
 *  - analytic ("chuaigh mé"): the tense's bare dependent form plus the same pronoun
 *  - suppletive synthetic or autonomous: the written-out override
 *  - anything else ("déanaim", "thugtaí"): the same particle as the bare form and
 *    the same *change* of mutation — if the bare form's mutation differs from its
 *    statement's, apply that difference; if not, leave the form as it is. That is
 *    what keeps the lenited past thug / níor thug but the unlenited autonomous
 *    tugadh / níor tugadh, and what stops ní deir from lenition.
 */
function dependents(
  lemma: string,
  tense: Tense,
  statement: string,
  baseStatement: string,
  [bareNegative, bareQuestion]: Dep,
): Dep {
  const analytic = PRONOUN.exec(statement)
  if (analytic) {
    if (analytic[1] !== baseStatement) {
      throw new Error(
        `${lemma}/${tense}: analytic form "${statement}" does not start from the base ` +
          `"${baseStatement}" the negative and question were written for.`,
      )
    }
    return [`${bareNegative} ${analytic[2]}`, `${bareQuestion} ${analytic[2]}`]
  }

  const key = `${lemma}|${tense}|${statement}`
  const override = OVERRIDES[key]
  if (override) {
    usedOverrides.add(key)
    return override
  }
  if (SUPPLETIVE.has(`${lemma}|${tense}`)) {
    throw new Error(`${lemma}/${tense}: "${statement}" needs an override — its dependent form is a different word.`)
  }

  const bare = stripDPrefix(baseStatement)
  const form = stripDPrefix(statement)
  const derive = (dep: string, particles: RegExp): string => {
    const m = particles.exec(dep)
    if (!m) throw new Error(`${lemma}/${tense}: cannot read particle and form from "${dep}".`)
    const [, particle, stem] = m
    const kind = mutationOf(stem)
    return `${particle} ${mutationOf(bare) === kind ? form : mutate(form, kind)}`
  }
  return [derive(bareNegative, /^(ní|níor) (.+)$/), derive(bareQuestion, /^(an|ar) (.+)$/)]
}

const personIds: PersonId[] = meta.persons.filter((p) => !p.variant).map((p) => p.id)

function buildVerb(entry: VerbEntry, bare: Bare): IrregularVerb {
  const forms: Record<ParadigmId, IrregularForms> = {}

  for (const tense of Object.keys(TENSES) as Tense[]) {
    const dep = bare[tense]
    if (!dep) continue
    const paradigmId = TENSES[tense]
    const table = entry.forms[paradigmId]
    if (!table) throw new Error(`${entry.lemma}: the main pack has no ${paradigmId}.`)

    // The base statement is the 3rd singular, without its pronoun — "chuaigh".
    const third = asList(table['3s'])?.map((f) => PRONOUN.exec(f)).find(Boolean)
    if (!third) throw new Error(`${entry.lemma}/${tense}: no analytic 3rd singular to take the base from.`)
    const base = third[1]

    const out: IrregularForms = { statement: {}, negative: {}, question: {} }
    for (const person of personIds) {
      const alts = asList(table[person])
      if (!alts) throw new Error(`${entry.lemma}/${tense}: the main pack has no ${person}.`)

      const negatives: string[] = []
      const questions: string[] = []
      for (const alt of alts) {
        const [n, q] = dependents(entry.lemma, tense, alt, base, dep)
        negatives.push(n)
        questions.push(q)
      }
      out.statement[person] = withPronounAlternates(alts)
      out.negative[person] = withPronounAlternates(negatives)
      out.question[person] = withPronounAlternates(questions)
    }
    forms[paradigmId] = out
  }
  return { lemma: entry.lemma, gloss: entry.gloss, forms }
}

const verbs: IrregularVerb[] = Object.entries(BARE).map(([lemma, bare]) => {
  const entry = mainVerbs.find((v) => v.lemma === lemma)
  if (!entry) throw new Error(`${lemma} is not in the main Irish verb list.`)
  return buildVerb(entry, bare)
})

for (const key of Object.keys(OVERRIDES)) {
  if (!usedOverrides.has(key)) throw new Error(`Override "${key}" matches no statement form — a typo, or a stale entry.`)
}

export const irregulars: IrregularSet = {
  levels: [
    {
      id: 'present',
      label: 'Present',
      blurb: 'The present, plus the habitual present of bí (bíonn).',
      paradigmIds: ['aimsir_laithreach', 'aimsir_ghnathlaithreach'],
    },
    {
      id: 'past',
      label: 'Past',
      blurb: 'The past — where most of the irregular dependent forms live.',
      paradigmIds: ['aimsir_chaite'],
    },
    {
      id: 'future',
      label: 'Future',
      blurb: 'The future, with its irregular stems.',
      paradigmIds: ['aimsir_fhaistineach'],
    },
    {
      id: 'conditional',
      label: 'Conditional',
      blurb: 'What would happen — the future stem with conditional endings.',
      paradigmIds: ['modh_coinniollach'],
    },
    {
      id: 'past-habitual',
      label: 'Past habitual',
      blurb: 'What used to happen.',
      paradigmIds: ['aimsir_ghnathchaite'],
    },
  ],
  verbs,
}
