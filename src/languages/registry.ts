/**
 * The language registry.
 *
 * Metadata is eager — it is small, and the Color Key, the palette and every
 * picker need all of it at once. Verbs and texts are lazy, so adding a
 * thoroughly-seeded language doesn't slow down the first paint of a drill in a
 * different one.
 */

import type { LanguageCode, LanguageMeta, LanguagePack } from './types'

import { meta as esMeta } from './es/meta'
import { meta as frMeta } from './fr/meta'
import { meta as gaMeta } from './ga/meta'

export const LANGUAGE_METAS: LanguageMeta[] = [esMeta, frMeta, gaMeta]

export const LANGUAGE_CODES: LanguageCode[] = LANGUAGE_METAS.map((m) => m.code)

export function getMeta(code: LanguageCode): LanguageMeta {
  const meta = LANGUAGE_METAS.find((m) => m.code === code)
  if (!meta) throw new Error(`Unknown language: "${code}"`)
  return meta
}

type Loader = () => Promise<{
  verbs: LanguagePack['verbs']
  texts: LanguagePack['texts']
  irregulars?: LanguagePack['irregulars']
}>

const LOADERS: Record<LanguageCode, Loader> = {
  es: async () => ({
    verbs: (await import('./es/verbs')).verbs,
    texts: (await import('./es/texts')).texts,
  }),
  fr: async () => ({
    verbs: (await import('./fr/verbs')).verbs,
    texts: (await import('./fr/texts')).texts,
  }),
  ga: async () => ({
    verbs: (await import('./ga/verbs')).verbs,
    texts: (await import('./ga/texts')).texts,
    irregulars: (await import('./ga/irregulars')).irregulars,
  }),
}

const cache = new Map<LanguageCode, Promise<LanguagePack>>()

export function loadPack(code: LanguageCode): Promise<LanguagePack> {
  const cached = cache.get(code)
  if (cached) return cached

  const meta = getMeta(code)
  const loader = LOADERS[code]
  if (!loader) throw new Error(`No data loader registered for "${code}"`)

  const pack = loader().then(({ verbs, texts, irregulars }) => ({ meta, verbs, texts, irregulars }))
  cache.set(code, pack)
  return pack
}

/** Synchronous variant for the validator and tests, which import packs directly. */
export function makePack(
  meta: LanguageMeta,
  verbs: LanguagePack['verbs'],
  texts: LanguagePack['texts'],
  irregulars?: LanguagePack['irregulars'],
): LanguagePack {
  return { meta, verbs, texts, irregulars }
}
