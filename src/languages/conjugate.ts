/**
 * Reads a form out of a language pack, composing it when the paradigm is a recipe
 * rather than curated data.
 *
 * Everything returns a *list* of acceptable answers with the canonical one first,
 * because plenty of slots have more than one right answer: Spanish hablara /
 * hablase, Irish bhí mé / bhíos, French participle agreement.
 *
 * A missing form is `null`, not an error — that is how a pack stays useful while
 * it is still being filled in, and how the drill knows to skip a slot.
 */

import { NONFINITE, type LanguagePack, type Paradigm, type ParadigmId, type PersonId, type VerbEntry } from './types'

const VOWELS = 'aeiouáéíóúàâäèêëìîïòôöùûü'

function asList(v: string | string[] | undefined): string[] | null {
  if (v == null) return null
  const list = (Array.isArray(v) ? v : [v]).map((s) => s.trim()).filter(Boolean)
  return list.length ? list : null
}

function paradigmOf(pack: LanguagePack, id: ParadigmId): Paradigm | null {
  return pack.meta.paradigms.find((p) => p.id === id) ?? null
}

function verbOf(pack: LanguagePack, lemma: string): VerbEntry | null {
  return pack.verbs.find((v) => v.lemma === lemma) ?? null
}

function startsWithVowel(word: string): boolean {
  const first = word.trim()[0]?.toLowerCase() ?? ''
  return VOWELS.includes(first)
}

function isPlural(person: PersonId): boolean {
  return person.endsWith('p')
}

/**
 * French être-auxiliary agreement. The masculine form is canonical, but every
 * gender/number combination valid for this person slot is accepted — the drill is
 * testing the tense, and there is no way to know from "nous" whether the answer
 * should be allés or allées.
 */
function agreementVariants(participle: string, person: PersonId): string[] {
  // A participle already ending in -s (mis, pris) does not double it in the plural.
  const plural = participle.endsWith('s') ? participle : `${participle}s`
  return isPlural(person)
    ? [plural, `${participle}es`]
    : [participle, `${participle}e`]
}

/** Cartesian product of the auxiliary's alternatives and the participle's. */
function join(
  auxForms: string[],
  parts: string[],
  joiner: string,
  joinerBeforeVowel?: string,
): string[] {
  const out: string[] = []
  for (const a of auxForms) {
    for (const p of parts) {
      const j = joinerBeforeVowel && startsWithVowel(p) ? joinerBeforeVowel : joiner
      out.push(`${a} ${j}${p}`.replace(/\s+/g, ' ').trim())
    }
  }
  return out
}

/**
 * Every acceptable spelling for one (verb, paradigm, person) cell, canonical first.
 * Returns null when the pack doesn't have this slot.
 */
export function conjugate(
  pack: LanguagePack,
  verb: VerbEntry,
  paradigmId: ParadigmId,
  person: PersonId,
): string[] | null {
  const paradigm = paradigmOf(pack, paradigmId)
  if (!paradigm) return null
  if (verb.excludeFrom?.includes(paradigmId)) return null

  if (paradigm.wrap) {
    const { from, prefix = '', beforeVowel, suffix = '' } = paradigm.wrap
    const inner = conjugate(pack, verb, from, person)
    if (!inner) return null
    return inner.map((form) => {
      const lead = beforeVowel && startsWithVowel(form) ? beforeVowel : prefix
      return `${lead}${form}${suffix}`
    })
  }

  if (paradigm.build) {
    const { aux, auxParadigm, part, join: joiner = '', joinBeforeVowel, auxFromVerb, agree } = paradigm.build
    const auxLemma = auxFromVerb ? (verb.aux ?? aux) : aux
    const auxVerb = verbOf(pack, auxLemma)
    if (!auxVerb) return null

    const auxForms = conjugate(pack, auxVerb, auxParadigm, person)
    if (!auxForms) return null

    const curated = asList(verb.forms[part]?.[NONFINITE])
    if (!curated) return null

    // Agreement only happens with the être-type auxiliary; avoir participles are
    // invariable in these slots.
    const parts =
      agree === 'subject' && auxLemma === 'être'
        ? curated.flatMap((p) => agreementVariants(p, person))
        : curated

    return join(auxForms, parts, joiner, joinBeforeVowel)
  }

  const persons = paradigm.persons
  const key = persons && persons.length === 0 ? NONFINITE : person
  return asList(verb.forms[paradigmId]?.[key])
}

/** The single form to display when revealing an answer. */
export function canonicalForm(
  pack: LanguagePack,
  verb: VerbEntry,
  paradigmId: ParadigmId,
  person: PersonId,
): string | null {
  return conjugate(pack, verb, paradigmId, person)?.[0] ?? null
}

/**
 * The person slots a paradigm actually has, resolved against the language's own
 * person list. Variant persons (Spanish vos, vosotros) are opt-in.
 */
export function personsFor(
  pack: LanguagePack,
  paradigm: Paradigm,
  includeVariants = false,
): PersonId[] {
  if (paradigm.persons && paradigm.persons.length === 0) return [NONFINITE]

  const allowed = paradigm.persons
  return pack.meta.persons
    .filter((p) => includeVariants || !p.variant)
    .filter((p) => !allowed || allowed.includes(p.id))
    .map((p) => p.id)
}

/** Every drillable (verb, paradigm, person) triple this pack can actually answer. */
export function enumerateSlots(
  pack: LanguagePack,
  opts: { paradigmIds?: ParadigmId[]; personIds?: PersonId[]; includeVariants?: boolean; includeArchaic?: boolean } = {},
): { verb: VerbEntry; paradigmId: ParadigmId; person: PersonId }[] {
  const slots: { verb: VerbEntry; paradigmId: ParadigmId; person: PersonId }[] = []

  for (const paradigm of pack.meta.paradigms) {
    if (opts.paradigmIds && !opts.paradigmIds.includes(paradigm.id)) continue
    if (paradigm.archaic && !opts.includeArchaic) continue

    const persons = personsFor(pack, paradigm, opts.includeVariants)
    for (const verb of pack.verbs) {
      for (const person of persons) {
        if (opts.personIds && person !== NONFINITE && !opts.personIds.includes(person)) continue
        if (conjugate(pack, verb, paradigm.id, person)) {
          slots.push({ verb, paradigmId: paradigm.id, person })
        }
      }
    }
  }
  return slots
}
