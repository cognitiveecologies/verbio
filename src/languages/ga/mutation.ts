/**
 * Irish initial mutation, as far as the verb drills need it.
 *
 * Lenition (séimhiú) softens the first consonant, written with an h after it:
 * déan → dhéan. Eclipsis (urú) voices or nasalises it, written as a prefix:
 * déan → ndéan, fuair → bhfuair. Three particles drive almost everything here —
 * ní and níor lenite, an eclipses, ar lenites — and the irregular verbs are the
 * places where a verb departs from that, so being able to take a form apart and
 * put it back together under a different particle is what lets the drill derive a
 * negative or a question for a form it has only been given as a statement.
 *
 * Only the consonants that mutate in verbs are handled. Vowels, l, n, r and (mostly)
 * s are left alone, which is also correct Irish: they show no mutation in writing.
 */

export type Mutation = 'eclipsis' | 'lenition' | 'none'

const ECLIPSIS: Record<string, string> = {
  b: 'mb', c: 'gc', d: 'nd', f: 'bhf', g: 'ng', p: 'bp', t: 'dt',
}

const ECLIPSED = /^(bhf|mb|gc|nd|ng|bp|dt)/
const LENITED = /^[bcdfgmpst]h/

/** The d’ that stands in for lenition before a vowel or f in the past and conditional. */
export const stripDPrefix = (word: string): string => word.replace(/^d’/, '')

/** Puts the h in. Leaves a word alone if it has no consonant that lenites, or already has one. */
export function lenite(word: string): string {
  if (LENITED.test(word)) return word
  // s lenites before a vowel only — not in sc, sm, sp, st, sl, sn, sr.
  if (/^s(?=[aeiouáéíóú])/.test(word)) return `sh${word.slice(1)}`
  if (/^[bcdfgmpt]/.test(word)) return `${word[0]}h${word.slice(1)}`
  return word
}

/** Puts the urú on. Leaves a word alone if its first letter does not take one. */
export function eclipse(word: string): string {
  const first = word[0]
  return ECLIPSIS[first] ? `${ECLIPSIS[first]}${word.slice(1)}` : word
}

/** Takes the mutation (and any d’) off, giving the bare form the mutation was applied to. */
export function unmutate(word: string): string {
  const w = stripDPrefix(word)
  const eclipsis: [RegExp, string][] = [
    [/^bhf/, 'f'], [/^mb/, 'b'], [/^gc/, 'c'], [/^nd/, 'd'], [/^ng/, 'g'], [/^bp/, 'p'], [/^dt/, 't'],
  ]
  for (const [pattern, base] of eclipsis) if (pattern.test(w)) return w.replace(pattern, base)
  return w.replace(/^([bcdfgmpst])h/, '$1')
}

export function mutationOf(word: string): Mutation {
  if (ECLIPSED.test(word)) return 'eclipsis'
  if (LENITED.test(word)) return 'lenition'
  return 'none'
}

export function mutate(word: string, kind: Mutation): string {
  const base = unmutate(word)
  return kind === 'lenition' ? lenite(base) : kind === 'eclipsis' ? eclipse(base) : base
}
