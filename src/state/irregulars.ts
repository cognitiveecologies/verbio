/**
 * Progress for the irregular-verb drill, kept in localStorage.
 *
 * A store of its own rather than more of `progress.ts`, because the cells are
 * different: those are paradigm × person, these are verb × paradigm × polarity,
 * and mixing them would put negative and question answers into the main drill's
 * levels. Passing the irregulars should not move you up a level in the main drill
 * any more than identification answers do.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Tallies } from '../irregulars/model'

type IrregularState = {
  /** language -> cell key -> tally */
  cells: Record<string, Tallies>

  record: (language: string, key: string, right: boolean) => void
  reset: () => void
  importAll: (cells: Record<string, Tallies> | undefined) => void
}

export const useIrregulars = create<IrregularState>()(
  persist(
    (set) => ({
      cells: {},

      record: (language, key, right) =>
        set((state) => {
          const tally = state.cells[language]?.[key] ?? { right: 0, wrong: 0 }
          return {
            cells: {
              ...state.cells,
              [language]: {
                ...state.cells[language],
                [key]: right
                  ? { ...tally, right: tally.right + 1 }
                  : { ...tally, wrong: tally.wrong + 1 },
              },
            },
          }
        }),

      reset: () => set({ cells: {} }),
      importAll: (cells) => set({ cells: cells ?? {} }),
    }),
    {
      name: 'verbio.irregulars',
      // v1 counted a form per verb and polarity; a cell is now per person too, so
      // those tallies describe a different question and are dropped, not carried.
      version: 2,
      migrate: () => ({ cells: {} }) as unknown as IrregularState,
    },
  ),
)
