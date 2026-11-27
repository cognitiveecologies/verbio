/**
 * The canonical TAM cell registry — the single source of truth for colour.
 *
 * These cells are *language-independent*. A language never picks a colour; it
 * maps each of its natively-named paradigms onto a cell here (see
 * `Paradigm.cell` in ../languages/types.ts) and the colour follows. That is what
 * makes the cross-language identity mechanical rather than a convention someone
 * has to remember: Spanish `pretérito`, French `passé composé` and Irish
 * `aimsir chaite` are the same swatch because they are the same cell.
 *
 * Cells are keyed by *function*, not by morphology. A compound form that does
 * the job of a simple past shares the simple past's cell.
 */

import type { FamilyId } from './families'

export type CellId = string

export type TamCell = {
  id: CellId
  family: FamilyId
  /** Position on the family's aspect ramp. See families.ts. */
  step: number
  /** Short label for the palette and stats views. */
  label: string
  /** Always-visible code, so no meaning is carried by colour alone. */
  code: string
  /** One line on what this cell *means*, shown in the Color Key and on a miss. */
  gloss: string
}

function cell(
  id: CellId,
  family: FamilyId,
  step: number,
  code: string,
  label: string,
  gloss: string,
): TamCell {
  return { id, family, step, code, label, gloss }
}

export const TAM_CELLS: TamCell[] = [
  // ---- Past: blue ------------------------------------------------------
  cell(
    'past.perfective',
    'past',
    600,
    'PRF',
    'Completed past',
    'A bounded, completed event. The default narrative past — what happened.',
  ),
  cell(
    'past.imperfective',
    'past',
    300,
    'IPF',
    'Ongoing / habitual past',
    'Unbounded past: what used to happen, what was going on, description and background.',
  ),
  cell(
    'past.progressive',
    'past',
    400,
    'PRG-P',
    'Past progressive',
    'Explicitly in progress at a past reference point ("was ‑ing"), marked with an auxiliary.',
  ),
  cell(
    'past.recent_anterior',
    'past',
    700,
    'ANT-P',
    'Present perfect',
    'Anterior to now, still anchored in the present. Distinct from the narrative past.',
  ),
  cell(
    'past.anterior',
    'past',
    800,
    'ANT',
    'Pluperfect',
    'Anterior to another past event — the past behind the past.',
  ),

  // ---- Present: green --------------------------------------------------
  cell(
    'present.simple',
    'present',
    600,
    'PRS',
    'Present',
    'Present reference: now, general truths, and the unmarked default.',
  ),
  cell(
    'present.habitual',
    'present',
    500,
    'HAB',
    'Present habitual',
    'A distinct form for what habitually happens, separate from what is happening now.',
  ),
  cell(
    'present.progressive',
    'present',
    400,
    'PRG',
    'Present progressive',
    'In progress right now, marked with an auxiliary rather than the plain present.',
  ),

  // ---- Future: violet --------------------------------------------------
  cell(
    'future.simple',
    'future',
    600,
    'FUT',
    'Future',
    'Future reference carried by inflection.',
  ),
  cell(
    'future.periphrastic',
    'future',
    400,
    'FUT-P',
    'Near future',
    'Future built from a "going to" auxiliary plus an infinitive.',
  ),
  cell(
    'future.progressive',
    'future',
    300,
    'FUT-PRG',
    'Future progressive',
    'Will be in progress at a future point.',
  ),
  cell(
    'future.anterior',
    'future',
    800,
    'FUT-ANT',
    'Future perfect',
    'Will already have been completed by a future reference point.',
  ),

  // ---- Conditional: amber ---------------------------------------------
  cell(
    'cond.simple',
    'conditional',
    600,
    'CND',
    'Conditional',
    'Would happen: hypothetical outcomes, and future seen from a past vantage point.',
  ),
  cell(
    'cond.perfect',
    'conditional',
    800,
    'CND-ANT',
    'Conditional perfect',
    'Would have happened — a hypothetical that is already counterfactual.',
  ),

  // ---- Subjunctive: magenta -------------------------------------------
  cell(
    'subj.present',
    'subjunctive',
    400,
    'SBJ-P',
    'Present subjunctive',
    'Irrealis anchored at the present: wishes, doubt, emotion, purpose clauses.',
  ),
  cell(
    'subj.perfect',
    'subjunctive',
    500,
    'SBJ-ANT',
    'Perfect subjunctive',
    'Irrealis and anterior to now.',
  ),
  cell(
    'subj.past',
    'subjunctive',
    700,
    'SBJ-I',
    'Past subjunctive',
    'Irrealis anchored in the past, and the workhorse of counterfactual conditions.',
  ),
  cell(
    'subj.pluperfect',
    'subjunctive',
    800,
    'SBJ-PLU',
    'Pluperfect subjunctive',
    'Irrealis and anterior to a past point — fully counterfactual.',
  ),
  cell(
    'subj.future',
    'subjunctive',
    300,
    'SBJ-F',
    'Future subjunctive',
    'Irrealis projected forward. Alive in Portuguese; largely legal/archaic in Spanish.',
  ),

  // ---- Imperative: red -------------------------------------------------
  cell(
    'imp.affirmative',
    'imperative',
    600,
    'IMP',
    'Imperative',
    'A direct command.',
  ),
  cell(
    'imp.hortative',
    'imperative',
    400,
    'HRT',
    'Hortative',
    'Let us — a command that includes the speaker.',
  ),
  cell(
    'imp.negative',
    'imperative',
    700,
    'IMP-NEG',
    'Negative imperative',
    'A prohibition. Many languages build this from a different stem than the positive command.',
  ),

  // ---- Non-finite: slate ----------------------------------------------
  cell(
    'nonfinite.infinitive',
    'nonfinite',
    400,
    'INF',
    'Infinitive',
    'Uninflected citation form — carries no tense of its own.',
  ),
  cell(
    'nonfinite.gerund',
    'nonfinite',
    500,
    'GER',
    'Gerund / present participle',
    'The ‑ing form: takes its time reference from whatever auxiliary governs it.',
  ),
  cell(
    'nonfinite.verbal_noun',
    'nonfinite',
    600,
    'VN',
    'Verbal noun',
    'A noun built from a verb. Does the work of the infinitive in the Celtic languages.',
  ),
  cell(
    'nonfinite.participle',
    'nonfinite',
    700,
    'PTCP',
    'Past participle',
    'The form compound tenses are built from, and an adjective in its own right.',
  ),
]

export const TAM_CELL_BY_ID: Record<CellId, TamCell> = Object.fromEntries(
  TAM_CELLS.map((c) => [c.id, c]),
)

export function getCell(id: CellId): TamCell {
  const found = TAM_CELL_BY_ID[id]
  if (!found) throw new Error(`Unknown TAM cell: "${id}"`)
  return found
}
