/**
 * Hue families and step ramps for the TAM (tense-aspect-mood) color system.
 *
 * Two axes, and only two:
 *   hue  = TAM zone   (past / present / future / conditional / subjunctive / ...)
 *   step = aspect     (an index resolved through a theme-aware L/C ramp)
 *
 * Nothing else may claim a hue. Voice, impersonality and compound morphology
 * are orthogonal features and are rendered as outlines/markers instead — see
 * `Paradigm.voice` in ../languages/types.ts. If those ever became hues the
 * palette would collide with itself before the fourth language landed.
 */

export type FamilyId =
  | 'past'
  | 'present'
  | 'future'
  | 'conditional'
  | 'subjunctive'
  | 'imperative'
  | 'nonfinite'

export type PaletteVariant = 'default' | 'wide'
export type ThemeMode = 'light' | 'dark'

/**
 * Whether a family is a *tense* (a position in time) or a *mood* (a stance toward
 * reality). The drill's first level restricts itself to tenses, so this is what
 * that restriction is expressed in terms of.
 *
 * The conditional is filed under moods. Traditional Spanish grammar files it with
 * the indicative, but it is irrealis in exactly the way the subjunctive is, it is
 * learnt at the same time, and grouping it with the tenses would put a "would"
 * form in a level meant to be about placing events in time.
 */
export type FamilyKind = 'tense' | 'mood' | 'nonfinite'

export type Family = {
  id: FamilyId
  label: string
  kind: FamilyKind
  /** Ordering in the palette UI and the Color Key, roughly past -> future -> irrealis. */
  order: number
}

export const FAMILIES: Record<FamilyId, Family> = {
  past: { id: 'past', label: 'Past', kind: 'tense', order: 1 },
  present: { id: 'present', label: 'Present', kind: 'tense', order: 2 },
  future: { id: 'future', label: 'Future', kind: 'tense', order: 3 },
  conditional: { id: 'conditional', label: 'Conditional', kind: 'mood', order: 4 },
  subjunctive: { id: 'subjunctive', label: 'Subjunctive', kind: 'mood', order: 5 },
  imperative: { id: 'imperative', label: 'Imperative', kind: 'mood', order: 6 },
  nonfinite: { id: 'nonfinite', label: 'Non-finite', kind: 'nonfinite', order: 7 },
}

export const FAMILY_ORDER: FamilyId[] = Object.values(FAMILIES)
  .sort((a, b) => a.order - b.order)
  .map((f) => f.id)

/**
 * Hue (OKLCH degrees) and a chroma ceiling per family.
 *
 * `wide` is the alternate palette for red/green colour confusion: it pulls
 * conditional and imperative away from the green/red axis so the seven
 * families stay mutually distinguishable under deuteranopia and protanopia.
 */
type HueSpec = { hue: number; chromaScale: number }

const HUES: Record<PaletteVariant, Record<FamilyId, HueSpec>> = {
  default: {
    past: { hue: 255, chromaScale: 1 },
    present: { hue: 150, chromaScale: 1 },
    future: { hue: 295, chromaScale: 1 },
    conditional: { hue: 75, chromaScale: 1 },
    subjunctive: { hue: 340, chromaScale: 1 },
    imperative: { hue: 27, chromaScale: 1 },
    // Slate: same hue as past, but chroma crushed so non-finite forms read as
    // "no tense" rather than as a past tense.
    nonfinite: { hue: 255, chromaScale: 0.14 },
  },
  wide: {
    past: { hue: 255, chromaScale: 1 },
    present: { hue: 150, chromaScale: 1 },
    future: { hue: 300, chromaScale: 1 },
    conditional: { hue: 195, chromaScale: 1 }, // amber -> teal
    subjunctive: { hue: 340, chromaScale: 1 },
    imperative: { hue: 45, chromaScale: 0.75 }, // red -> orange-brown
    nonfinite: { hue: 255, chromaScale: 0.14 },
  },
}

/**
 * Step -> (lightness, chroma). Step 300 is the softest end of a family, 800 the
 * deepest, in both themes.
 *
 * The ranges are not a matter of taste. These colours have to work as *text*, so
 * every step must clear 4.5:1 against its own background, and that pins the light
 * ramp at L <= 0.535 (above that, no hue clears the bar on white) and the dark
 * ramp at L >= 0.53. What's left is a 0.25-wide corridor, which is then divided
 * evenly so that adjacent 100-unit steps sit ~0.05 L apart — far enough to be
 * told apart on the lightness channel alone, which is what a colour-blind reader
 * and a greyscale printout are both left with.
 *
 * Canonical cells are therefore spaced on a 100-unit grid. Derived neighbours
 * (STEP_OFFSET, 60 units) land deliberately closer — "related to" is the message
 * — and lean on the always-visible code tag for the rest.
 *
 * Intermediate steps are interpolated, so a derived 540 is a real colour.
 */
type Ramp = { step: number; l: number; c: number }[]

const RAMPS: Record<ThemeMode, Ramp> = {
  light: [
    { step: 300, l: 0.535, c: 0.130 },
    { step: 400, l: 0.485, c: 0.145 },
    { step: 500, l: 0.435, c: 0.155 },
    { step: 600, l: 0.385, c: 0.160 },
    { step: 700, l: 0.335, c: 0.150 },
    { step: 800, l: 0.285, c: 0.130 },
  ],
  // Lifted for a dark ground: the whole ramp sits brighter, and the deep end
  // becomes the most saturated rather than the darkest.
  dark: [
    { step: 300, l: 0.880, c: 0.075 },
    { step: 400, l: 0.828, c: 0.095 },
    { step: 500, l: 0.776, c: 0.115 },
    { step: 600, l: 0.724, c: 0.135 },
    { step: 700, l: 0.672, c: 0.150 },
    { step: 800, l: 0.620, c: 0.160 },
  ],
}

export const MIN_STEP = 300
export const MAX_STEP = 800

/** Linear interpolation across the ramp so non-canonical steps still work. */
function rampAt(theme: ThemeMode, step: number): { l: number; c: number } {
  const ramp = RAMPS[theme]
  const clamped = Math.min(MAX_STEP, Math.max(MIN_STEP, step))

  for (let i = 0; i < ramp.length - 1; i++) {
    const lo = ramp[i]
    const hi = ramp[i + 1]
    if (clamped >= lo.step && clamped <= hi.step) {
      const t = (clamped - lo.step) / (hi.step - lo.step)
      return {
        l: lo.l + (hi.l - lo.l) * t,
        c: lo.c + (hi.c - lo.c) * t,
      }
    }
  }
  const last = ramp[ramp.length - 1]
  return { l: last.l, c: last.c }
}

/** An OKLCH colour string, ready to drop into CSS. */
export function swatch(
  family: FamilyId,
  step: number,
  theme: ThemeMode = 'light',
  variant: PaletteVariant = 'default',
): string {
  const { hue, chromaScale } = HUES[variant][family]
  const { l, c } = rampAt(theme, step)
  const chroma = (c * chromaScale).toFixed(4)
  return `oklch(${l.toFixed(4)} ${chroma} ${hue})`
}

/** Lightness alone — used by contrast checks and by tint/ink derivation. */
export function swatchLightness(step: number, theme: ThemeMode = 'light'): number {
  return rampAt(theme, step).l
}

/**
 * A faint background wash of the same hue, for filled chips in identification
 * mode. Kept very low chroma so a coloured token never fights the body text.
 */
export function swatchTint(
  family: FamilyId,
  theme: ThemeMode = 'light',
  variant: PaletteVariant = 'default',
): string {
  const { hue, chromaScale } = HUES[variant][family]
  return theme === 'light'
    ? `oklch(0.955 ${(0.032 * chromaScale).toFixed(4)} ${hue})`
    : `oklch(0.268 ${(0.042 * chromaScale).toFixed(4)} ${hue})`
}
