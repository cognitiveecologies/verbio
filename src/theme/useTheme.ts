import { useEffect, useState } from 'react'
import { useSettings } from '../state/settings'
import type { ThemeMode } from './families'

/**
 * Resolves the theme preference to an actual mode, following the OS when set to
 * "system", and stamps it on <html> so the CSS tokens in index.css apply.
 *
 * Every component that needs a TAM colour needs this value, since the ramps
 * differ between themes — a colour computed for the light ramp is unreadable on
 * the dark background rather than merely off.
 */
export function useTheme(): ThemeMode {
  const preference = useSettings((s) => s.theme)
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
  )

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const mode: ThemeMode = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference

  useEffect(() => {
    document.documentElement.dataset.theme = mode
  }, [mode])

  return mode
}
