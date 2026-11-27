import { useEffect, useState } from 'react'
import { loadPack } from './registry'
import type { LanguagePack } from './types'

/** Loads a language pack, returning null until its data has arrived. */
export function usePack(code: string): LanguagePack | null {
  const [pack, setPack] = useState<LanguagePack | null>(null)

  useEffect(() => {
    let cancelled = false
    setPack(null)
    loadPack(code).then((p) => {
      if (!cancelled) setPack(p)
    })
    return () => {
      cancelled = true
    }
  }, [code])

  return pack
}
