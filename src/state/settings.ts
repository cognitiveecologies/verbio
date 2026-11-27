import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PaletteVariant, ThemeMode } from '../theme/families'

export type ThemePreference = ThemeMode | 'system'

type SettingsState = {
  language: string
  theme: ThemePreference
  palette: PaletteVariant
  /** When true, a dropped accent is simply wrong rather than "almost". */
  strictAccents: boolean
  /** Include regional persons (Spanish vos, vosotros) in drills. */
  includeVariants: boolean
  /** Include literary paradigms (passé simple, subjonctif imparfait) in drills. */
  includeArchaic: boolean
  /** Show the code tag (PRF, SBJ-I …) inline on coloured verbs, not just in the palette. */
  showCodes: boolean

  set: <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => void
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      language: 'es',
      theme: 'system',
      palette: 'default',
      strictAccents: false,
      includeVariants: false,
      includeArchaic: false,
      showCodes: false,
      set: (key, value) => set({ [key]: value } as Partial<SettingsState>),
    }),
    { name: 'verbio.settings' },
  ),
)
