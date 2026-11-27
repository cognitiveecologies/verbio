/**
 * Turns arbitrary pasted text into a TaggedText, so identification mode isn't
 * limited to the curated passages.
 *
 * There's no model doing the tagging — the pack already contains a full
 * conjugation table for every verb it knows (see conjugate.ts), so every
 * inflected form a verb can take is enumerable in advance. Tagging a pasted
 * passage is then just: build a reverse index once (surface spelling -> which
 * paradigm(s) produce it), and look up every word in the passage against it.
 *
 * This only recognises verbs the pack curates, and it has no part-of-speech
 * information, so a word that's spelled the same as a conjugated form but isn't
 * one in context (Spanish "como" as "like/as" vs. "como" as comer/presente/yo)
 * gets tagged anyway. That's the tradeoff for something that runs instantly,
 * offline, and never hallucinates a tense for a form it actually recognises.
 *
 * Genuine spelling collisions between two paradigms (French "parle" is both
 * présent and présent du subjonctif) are real and can't be resolved from the
 * word alone. Those are tagged with a canonical paradigm plus `altParadigmIds`,
 * so either reading is accepted as correct.
 */

import { conjugate, personsFor } from './conjugate'
import type { LanguagePack, ParadigmId, TaggedText, TaggedVerb } from './types'

type FormMatch = { lemma: string; paradigmId: ParadigmId }

/** Case/quote-mark normalisation for matching only — never touches display text. */
function normalize(s: string): string {
  return s.toLowerCase().replace(/[‘’ʼ]/g, "'")
}

const indexCache = new WeakMap<LanguagePack, Map<string, FormMatch[]>>()

function buildFormIndex(pack: LanguagePack): Map<string, FormMatch[]> {
  const index = new Map<string, FormMatch[]>()

  for (const paradigm of pack.meta.paradigms) {
    const persons = personsFor(pack, paradigm, true)
    for (const verbEntry of pack.verbs) {
      for (const person of persons) {
        const forms = conjugate(pack, verbEntry, paradigm.id, person)
        if (!forms) continue
        for (const form of forms) {
          const key = normalize(form)
          if (!key) continue
          const bucket = index.get(key)
          if (bucket) {
            if (!bucket.some((b) => b.paradigmId === paradigm.id)) {
              bucket.push({ lemma: verbEntry.lemma, paradigmId: paradigm.id })
            }
          } else {
            index.set(key, [{ lemma: verbEntry.lemma, paradigmId: paradigm.id }])
          }
        }
      }
    }
  }

  return index
}

function getFormIndex(pack: LanguagePack): Map<string, FormMatch[]> {
  const cached = indexCache.get(pack)
  if (cached) return cached
  const built = buildFormIndex(pack)
  indexCache.set(pack, built)
  return built
}

/** Whole words, allowing internal apostrophes/hyphens (qu'il, d'ith, ha-t-il). */
const WORD = /\p{L}+(?:['’-]\p{L}+)*/gu

export type ImportStats = { words: number; tagged: number; ambiguous: number }

function paradigmOrderIndex(pack: LanguagePack, id: ParadigmId): number {
  const i = pack.meta.paradigms.findIndex((p) => p.id === id)
  return i === -1 ? Number.MAX_SAFE_INTEGER : i
}

function tag(
  pack: LanguagePack,
  start: number,
  surface: string,
  hits: FormMatch[],
): TaggedVerb {
  const sorted = [...hits].sort(
    (a, b) => paradigmOrderIndex(pack, a.paradigmId) - paradigmOrderIndex(pack, b.paradigmId),
  )
  const [primary, ...rest] = sorted
  const altParadigmIds = rest.length ? rest.map((h) => h.paradigmId) : undefined
  const note = altParadigmIds
    ? `Also valid: ${altParadigmIds
        .map((id) => pack.meta.paradigms.find((p) => p.id === id)?.native ?? id)
        .join(', ')}`
    : undefined

  return {
    start,
    end: start + surface.length,
    surface,
    lemma: primary.lemma,
    paradigmId: primary.paradigmId,
    altParadigmIds,
    note,
  }
}

export function buildImportedText(
  pack: LanguagePack,
  title: string,
  body: string,
): { text: TaggedText; stats: ImportStats } {
  const index = getFormIndex(pack)
  const verbs: TaggedVerb[] = []
  const stats: ImportStats = { words: 0, tagged: 0, ambiguous: 0 }

  const record = (start: number, surface: string, hits: FormMatch[]) => {
    verbs.push(tag(pack, start, surface, hits))
    stats.tagged++
    if (hits.length > 1) stats.ambiguous++
  }

  for (const match of body.matchAll(WORD)) {
    const token = match[0]
    const start = match.index
    stats.words++

    const whole = index.get(normalize(token))
    if (whole) {
      record(start, token, whole)
      continue
    }

    // No whole-word form. Try apostrophe/hyphen-joined pieces individually, so
    // an elided clitic ("j'ai", "d'ith") doesn't hide the verb piece inside it.
    let offset = 0
    for (const piece of token.split(/(['’-])/)) {
      if (/\p{L}/u.test(piece)) {
        const hits = index.get(normalize(piece))
        if (hits) record(start + offset, piece, hits)
      }
      offset += piece.length
    }
  }

  return {
    text: {
      id: `import-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: title.trim() || 'Imported text',
      level: 'Imported',
      body,
      verbs,
    },
    stats,
  }
}
