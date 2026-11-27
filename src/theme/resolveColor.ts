/**
 * cell reference -> colour.
 *
 * A language paradigm points at the colour system in one of two ways:
 *
 *   cell: 'past.perfective'
 *       An exact canonical cell. Every language that does this gets the
 *       identical swatch — this is the cross-language identity.
 *
 *   cell: { nearest: 'past.perfective', offset: -1 }
 *       A category this language has that the registry does not. The colour is
 *       derived: same family, one ramp step away from its nearest relative. So
 *       something new is always *recognisably related* to the thing it is
 *       nearest to, without ever occupying its swatch.
 *
 * Derivation is deterministic, and `validate-data.ts` fails the build if two
 * paradigms in one language land on the same (family, step) pair.
 */

import {
  MAX_STEP,
  MIN_STEP,
  swatch,
  swatchLightness,
  swatchTint,
  type FamilyId,
  type PaletteVariant,
  type ThemeMode,
} from './families'
import { getCell, type CellId, type TamCell } from './tam-registry'

export type CellRef = CellId | { nearest: CellId; offset: number }

/** One ramp step. Wide enough to be visible, narrow enough to read as kin. */
export const STEP_OFFSET = 60

export type ResolvedCell = {
  family: FamilyId
  step: number
  /** The canonical cell this is, or the one it was derived from. */
  base: TamCell
  /** True when this is a language-specific category with no exact canonical cell. */
  derived: boolean
}

export function isExact(ref: CellRef): ref is CellId {
  return typeof ref === 'string'
}

export function resolveCell(ref: CellRef): ResolvedCell {
  if (isExact(ref)) {
    const base = getCell(ref)
    return { family: base.family, step: base.step, base, derived: false }
  }

  const base = getCell(ref.nearest)
  const step = base.step + ref.offset * STEP_OFFSET

  if (step < MIN_STEP || step > MAX_STEP) {
    throw new Error(
      `Derived cell {nearest: "${ref.nearest}", offset: ${ref.offset}} resolves to step ` +
        `${step}, outside the ${MIN_STEP}-${MAX_STEP} ramp. Pick a nearer relative or a ` +
        `smaller offset.`,
    )
  }

  return { family: base.family, step, base, derived: true }
}

/** Stable identity for a resolved colour — used to detect collisions. */
export function swatchKey(ref: CellRef): string {
  const { family, step } = resolveCell(ref)
  return `${family}/${step}`
}

export function cellColor(
  ref: CellRef,
  theme: ThemeMode = 'light',
  variant: PaletteVariant = 'default',
): string {
  const { family, step } = resolveCell(ref)
  return swatch(family, step, theme, variant)
}

export function cellTint(
  ref: CellRef,
  theme: ThemeMode = 'light',
  variant: PaletteVariant = 'default',
): string {
  const { family } = resolveCell(ref)
  return swatchTint(family, theme, variant)
}

/**
 * Text colour to place *on top of* a filled swatch of this cell. Picked from the
 * swatch's own lightness rather than hardcoded, so it stays legible across the
 * whole ramp in both themes.
 */
export function cellInk(ref: CellRef, theme: ThemeMode = 'light'): string {
  const { step } = resolveCell(ref)
  return swatchLightness(step, theme) > 0.58 ? 'oklch(0.20 0 0)' : 'oklch(0.99 0 0)'
}
