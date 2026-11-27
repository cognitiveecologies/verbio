/**
 * Data shapes for a language pack.
 *
 * A language is data, not code: adding Russian or Welsh means writing a new
 * directory under src/languages/ and registering it, with no changes to the
 * colour system, the drill, or identification mode. Everything language-specific
 * that those features need is declared here.
 *
 * Packs are authored as TypeScript rather than JSON so that a mistyped paradigm
 * id or a missing person is a compile error instead of a silent hole in a drill.
 */

import type { CellRef } from '../theme/resolveColor'

export type LanguageCode = string
export type ParadigmId = string
export type PersonId = string

/**
 * The person key used for paradigms that don't inflect for person (infinitives,
 * participles, verbal nouns). They still need one slot in the forms table.
 */
export const NONFINITE = '_'

/**
 * A subject slot. Ordered per language, because the "six persons" of Spanish are
 * not the persons of Irish (which has synthetic forms and an autonomous form) or
 * of Arabic (which has duals).
 */
export type Person = {
  id: PersonId
  /** Shown on the drill prompt, in the language itself: "yo", "tú", "sí/sé". */
  label: string
  /** English gloss for the same slot. */
  en: string
  /** A compact label for column headers, where `label` is too long. Defaults to `label`. */
  short?: string
  /**
   * Regional or register variant (Spanish vos, French on). Excluded from drills
   * by default so a session isn't half full of forms you don't use.
   */
  variant?: boolean
}

/**
 * Voice and impersonality are deliberately NOT hues — they ride an outline/marker
 * on top of whatever TAM colour the paradigm already has. Irish saorbhriathar is
 * the reason this exists: it is a voice, not a tense, and giving it a hue would
 * start a second colour language competing with the first.
 */
export type Voice = 'active' | 'passive' | 'autonomous'

/**
 * A recipe for a compound paradigm: auxiliary + (optional joiner) + non-finite form.
 *
 * Compound formation in the Romance languages is completely mechanical once you
 * have the auxiliary's own conjugation and the verb's participle, so these are
 * composed rather than curated. That is not a shortcut for its own sake — hand-
 * typing the ~4,000 compound forms a full Spanish table needs would introduce far
 * more errors than the composition can, and an app you test yourself against must
 * not teach you a typo. Anything genuinely irregular stays curated.
 */
export type CompoundBuild = {
  /** Lemma of the auxiliary. Must exist in the same pack's verb list. */
  aux: string
  /** Which of the auxiliary's paradigms carries the person inflection. */
  auxParadigm: ParadigmId
  /** Which non-finite paradigm of the main verb follows. */
  part: ParadigmId
  /** Literal text between the two, e.g. "a " for Spanish "voy a hablar". */
  join?: string
  /**
   * Replaces `join` when the following form begins with a vowel — French
   * "en train de parler" but "en train d’écrire".
   */
  joinBeforeVowel?: string
  /**
   * When set, `aux` is only the default and each verb may override it via
   * `VerbEntry.aux`. This is French: most verbs take avoir, a closed set of
   * motion/state verbs takes être.
   */
  auxFromVerb?: boolean
  /**
   * The participle agrees with the subject in gender and number, so several
   * spellings are correct for one person slot (elle est allée / ils sont allés).
   * All agreement variants are accepted; the masculine is shown as canonical.
   */
  agree?: 'subject'
}

/**
 * A recipe for a paradigm that is another paradigm plus fixed particles — which
 * in practice means negative imperatives: Spanish "no" + present subjunctive,
 * French "ne … pas" around the imperative, Irish "ná" before it.
 *
 * `beforeVowel` exists because every language does something different to the
 * particle in front of a vowel (French elides to n', Irish inserts h), and that
 * detail is exactly the kind of thing a drill should hold you to.
 */
export type WrapBuild = {
  from: ParadigmId
  prefix?: string
  /** Replaces `prefix` when the wrapped form begins with a vowel. */
  beforeVowel?: string
  suffix?: string
}

/**
 * A worked example of one paradigm, used as drill scaffolding.
 *
 * The point is to show the *shape* of the conjugation on a verb you are not
 * currently being asked about — seeing "ayer hablé con mi hermana" tells you what
 * a preterite looks like without telling you the answer. `lemma` exists so the
 * drill can pick an example whose verb differs from the one on the card.
 */
export type ParadigmExample = {
  /** The sentence in the target language. */
  text: string
  /** The conjugated form inside `text`, so it can be highlighted. */
  form: string
  /** The lemma that `form` belongs to — used to avoid giving the answer away. */
  lemma: string
  /** English translation. */
  en: string
}

/**
 * Teaching hint for one person slot of a paradigm, shown in place of the
 * paradigm's ordinary example when the drill asks for that slot. Exists for slots
 * that are built differently from the rest of the row — Irish saorbhriathar
 * (-tar / -adh / -far…) shares nothing with the endings of mé/tú/sé.
 */
export type PersonHint = {
  /** One glanceable line on how this slot is built in this tense. */
  rule: string
  /** At least two on different lemmas, as with ordinary examples. */
  examples: ParadigmExample[]
}

export type Paradigm = {
  id: ParadigmId
  /** The name as the language names it: "pretérito indefinido", "aimsir chaite". */
  native: string
  /** The name in English, for when you're still learning the native term. */
  en: string
  /** Where this paradigm sits in the colour system. See resolveColor.ts. */
  cell: CellRef
  /** One line on how the form is built. Shown on a miss and in study mode. */
  formation?: string
  /**
   * The short version of `formation` — what this tense *means* and the one
   * mechanical step to build it. Shown as level-1 drill scaffolding, so it has to
   * be readable at a glance mid-drill, not a grammar paragraph.
   */
  rule?: string
  /** Worked examples, shown as level-1 and level-2 scaffolding. */
  examples?: ParadigmExample[]
  /** Slot-specific rule and examples that replace the ordinary ones for that person. */
  personHints?: Record<PersonId, PersonHint>
  /**
   * Present when this paradigm is composed from an auxiliary rather than curated.
   * Metadata for the drill only — it never affects colour, since colour follows
   * function: a compound past that does a simple past's job shares its swatch.
   */
  build?: CompoundBuild
  /** Present when this paradigm is another paradigm wrapped in fixed particles. */
  wrap?: WrapBuild
  voice?: Voice
  /**
   * Subset of the language's persons this paradigm actually inflects for.
   * Imperatives have no 1st person singular; non-finite forms have no persons at
   * all (use an empty array). Defaults to every non-variant person.
   */
  persons?: PersonId[]
  /** Kept out of drills unless explicitly enabled — literary or archaic forms. */
  archaic?: boolean
}

export type LanguageMeta = {
  code: LanguageCode
  /** English name. */
  name: string
  /** The language's own name for itself. */
  nativeName: string
  script: 'latin' | 'cyrillic' | 'arabic'
  dir: 'ltr' | 'rtl'
  persons: Person[]
  paradigms: Paradigm[]
  /**
   * Characters that must NEVER be treated as an accented letter, even though
   * Unicode decomposes them. Spanish "ñ" is the motivating case: folding ñ->n
   * would score a real error as "almost right" and quietly teach the mistake.
   */
  protect: string[]
  /**
   * Non-diacritic spellings that are still acceptable substitutes, as
   * [written, accepted] pairs — French "œ"/"oe", German "ß"/"ss".
   */
  equivalents?: [string, string][]
  /** Shown on the language picker. */
  note?: string
  /**
   * True when the pack ships an `IrregularSet` and so gets the irregular-verb
   * drill. Lives on the eagerly-loaded meta so the nav can show or hide the
   * section without waiting for the lazy verb data to arrive.
   */
  irregularDrill?: boolean
}

export type VerbTag =
  | 'irregular'
  | 'stem-change'
  | 'orthographic'
  | 'reflexive'
  | 'aspect-pair'
  | 'defective'
  | 'irregular-participle'

export type VerbEntry = {
  lemma: string
  gloss: string
  /** Rough frequency rank, used to order verb pickers and weight sampling. */
  freqRank?: number
  tags: VerbTag[]
  /**
   * paradigm -> person -> form. `string[]` carries genuinely equal alternatives
   * (Irish synthetic "bhíos" beside analytic "bhí mé"), all accepted as correct;
   * the first is what's shown when the answer is revealed.
   *
   * Only curated paradigms appear here. Compound paradigms are composed at read
   * time from their `build` recipe. A paradigm that is absent for a given verb is
   * simply not drilled, so a pack can be filled in incrementally.
   */
  forms: Record<ParadigmId, Record<PersonId, string | string[]>>
  /** Russian and friends: the other member of the aspect pair. */
  aspectPartner?: string
  /** Overrides the default auxiliary for compound paradigms with `auxFromVerb`. */
  aux?: string
  /**
   * Paradigms this verb should not be drilled in, even though they would compose.
   * Needed because an auxiliary run through its own compound produces something
   * grammatical-looking but degenerate — "estoy estando", "tá mé ag bheith". Note
   * that not every such pairing is bad: Spanish "voy a ir" is perfectly ordinary,
   * so this is a per-verb judgement rather than a blanket rule.
   */
  excludeFrom?: ParadigmId[]
}

export type TaggedVerb = {
  /** Offsets into the text body. The validator asserts body.slice() === surface. */
  start: number
  end: number
  surface: string
  lemma: string
  paradigmId: ParadigmId
  /** Optional: identification mode doesn't ask for person, but stats can use it. */
  person?: PersonId
  /** Shown after answering — why this form is what it is. */
  note?: string
  /**
   * Other paradigms whose conjugation is spelled identically to this one, so
   * picking any of them is also accepted. Only set by the text importer, where a
   * surface form can be a genuine spelling collision between paradigms (French
   * "parle" is both présent and présent du subjonctif) with no context to break
   * the tie. Curated texts are hand-written against a single correct reading and
   * never need this.
   */
  altParadigmIds?: ParadigmId[]
}

export type TaggedText = {
  id: string
  title: string
  /** CEFR-ish level, or a free label for languages without one. */
  level: string
  body: string
  verbs: TaggedVerb[]
  source?: string
}

/**
 * The three shapes a finite verb takes in a sentence. Orthogonal to tense, and —
 * like voice — deliberately not a hue in the colour system.
 */
export type Polarity = 'statement' | 'negative' | 'question'

export const POLARITIES: readonly Polarity[] = ['statement', 'negative', 'question']

/**
 * One tense of one irregular verb: for each polarity, every person's acceptable
 * answers, canonical first. Analytic forms include their pronoun (ní dheachaigh
 * mé) and synthetic ones stand alone (ní dheachas), the same as in `VerbEntry.forms`.
 */
export type IrregularForms = Record<Polarity, Record<PersonId, string[]>>

export type IrregularVerb = {
  lemma: string
  gloss: string
  /** Only the paradigms this verb actually has — bí alone has the habitual present. */
  forms: Record<ParadigmId, IrregularForms>
}

export type IrregularLevelSpec = {
  id: string
  label: string
  blurb: string
  /** Every one of these paradigms is drilled in the level, for every verb that has it. */
  paradigmIds: ParadigmId[]
}

/**
 * Data for the irregular-verb drill: a closed set of verbs whose negative and
 * question forms differ from their statement form in ways the main drill's
 * persons-by-tenses grid cannot express.
 */
export type IrregularSet = {
  verbs: IrregularVerb[]
  /** In teaching order; each is unlocked by passing the one before it. */
  levels: IrregularLevelSpec[]
}

export type LanguagePack = {
  meta: LanguageMeta
  verbs: VerbEntry[]
  texts: TaggedText[]
  irregulars?: IrregularSet
}
