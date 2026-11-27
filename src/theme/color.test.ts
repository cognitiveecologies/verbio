import { describe, expect, it } from 'vitest'
import { FAMILY_ORDER, MAX_STEP, MIN_STEP, swatch, swatchLightness } from './families'
import { TAM_CELLS, getCell } from './tam-registry'
import { cellColor, cellInk, resolveCell, swatchKey } from './resolveColor'
import { meta as es } from '../languages/es/meta'
import { meta as fr } from '../languages/fr/meta'
import { meta as ga } from '../languages/ga/meta'

const PACKS = [es, fr, ga]

describe('canonical registry', () => {
  it('has no duplicate ids', () => {
    const ids = TAM_CELLS.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has no duplicate codes, since the code is the non-colour channel', () => {
    const codes = TAM_CELLS.map((c) => c.code)
    expect(new Set(codes).size).toBe(codes.length)
  })

  it('gives every cell a distinct swatch', () => {
    const keys = TAM_CELLS.map((c) => `${c.family}/${c.step}`)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('keeps every step inside the ramp', () => {
    for (const c of TAM_CELLS) {
      expect(c.step).toBeGreaterThanOrEqual(MIN_STEP)
      expect(c.step).toBeLessThanOrEqual(MAX_STEP)
    }
  })
})

describe('resolveCell', () => {
  it('resolves an exact reference to the cell itself', () => {
    const r = resolveCell('past.perfective')
    expect(r).toMatchObject({ family: 'past', step: 600, derived: false })
  })

  it('derives a neighbour one ramp step away in the same family', () => {
    const r = resolveCell({ nearest: 'past.perfective', offset: -1 })
    expect(r.family).toBe('past')
    expect(r.step).toBe(540)
    expect(r.derived).toBe(true)
    expect(r.base.id).toBe('past.perfective')
  })

  it('is deterministic', () => {
    const a = cellColor({ nearest: 'past.perfective', offset: -1 })
    const b = cellColor({ nearest: 'past.perfective', offset: -1 })
    expect(a).toBe(b)
  })

  it('refuses a derived cell that falls off the ramp instead of clamping', () => {
    // Clamping would silently collide with whatever sits at the ramp's end.
    expect(() => resolveCell({ nearest: 'subj.future', offset: -1 })).toThrow(/outside/)
    expect(() => resolveCell({ nearest: 'past.anterior', offset: +1 })).toThrow(/outside/)
  })

  it('rejects an unknown cell id', () => {
    expect(() => resolveCell('past.invented')).toThrow(/Unknown TAM cell/)
  })
})

describe('cross-language identity', () => {
  const sameCell = (a: typeof es, aId: string, b: typeof es, bId: string) => {
    const pa = a.paradigms.find((p) => p.id === aId)!
    const pb = b.paradigms.find((p) => p.id === bId)!
    return swatchKey(pa.cell) === swatchKey(pb.cell)
  }

  it('puts the narrative past of all three languages on one swatch', () => {
    expect(sameCell(es, 'preterito', fr, 'passe_compose')).toBe(true)
    expect(sameCell(es, 'preterito', ga, 'aimsir_chaite')).toBe(true)
  })

  it('puts the habitual/ongoing past of all three on one swatch', () => {
    expect(sameCell(es, 'imperfecto', fr, 'imparfait')).toBe(true)
    expect(sameCell(es, 'imperfecto', ga, 'aimsir_ghnathchaite')).toBe(true)
  })

  it('shares the present, future, conditional and subjunctive swatches', () => {
    expect(sameCell(es, 'presente', ga, 'aimsir_laithreach')).toBe(true)
    expect(sameCell(es, 'futuro', ga, 'aimsir_fhaistineach')).toBe(true)
    expect(sameCell(es, 'condicional', ga, 'modh_coinniollach')).toBe(true)
    expect(sameCell(es, 'subjuntivo_presente', fr, 'subjonctif_present')).toBe(true)
    expect(sameCell(es, 'subjuntivo_presente', ga, 'modh_foshuiteach_laithreach')).toBe(true)
  })

  it('keeps the Spanish present perfect off the narrative-past swatch', () => {
    // "he hablado" is still present-anchored in Spanish; conflating it with the
    // preterite is the exact confusion the colours are meant to prevent.
    expect(sameCell(es, 'preterito_perfecto', es, 'preterito')).toBe(false)
    expect(sameCell(es, 'preterito_perfecto', fr, 'passe_compose')).toBe(false)
  })

  it('gives passé simple a neighbour of the narrative past, not its swatch', () => {
    const ps = fr.paradigms.find((p) => p.id === 'passe_simple')!
    const pc = fr.paradigms.find((p) => p.id === 'passe_compose')!
    expect(swatchKey(ps.cell)).not.toBe(swatchKey(pc.cell))
    expect(resolveCell(ps.cell).family).toBe(resolveCell(pc.cell).family)
  })
})

describe('per-language swatch uniqueness', () => {
  // Two paradigms of the same language sharing a colour would make the
  // identification palette ambiguous, which breaks the whole mode.
  for (const pack of PACKS) {
    it(`${pack.code}: every paradigm has its own swatch`, () => {
      const seen = new Map<string, string>()
      for (const p of pack.paradigms) {
        const key = swatchKey(p.cell)
        expect(seen.has(key), `${p.id} collides with ${seen.get(key)} at ${key}`).toBe(false)
        seen.set(key, p.id)
      }
    })
  }
})

/**
 * Relative luminance from an OKLCH lightness, via the sRGB gamma curve. Accurate
 * enough for a contrast floor check: OKLCH L is close to perceptual lightness, and
 * we only need to know that the gap clears 4.5:1, not its exact value.
 */
function contrastFromLightness(l: number, bgL: number): number {
  const lum = (x: number) => {
    const linear = x <= 0.04045 / 12.92 ? x * 12.92 : Math.pow(x, 2.4) * 1.055 - 0.055
    return Math.max(0, Math.min(1, linear))
  }
  const a = lum(l)
  const b = lum(bgL)
  const [hi, lo] = a > b ? [a, b] : [b, a]
  return (hi + 0.05) / (lo + 0.05)
}

describe('contrast', () => {
  it('every swatch clears 4.5:1 against its own theme background', () => {
    for (const c of TAM_CELLS) {
      const light = contrastFromLightness(swatchLightness(c.step, 'light'), 1.0)
      const dark = contrastFromLightness(swatchLightness(c.step, 'dark'), 0.19)
      expect(light, `${c.id} on light`).toBeGreaterThanOrEqual(4.5)
      expect(dark, `${c.id} on dark`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('picks readable ink for a filled chip at every step, in both themes', () => {
    // The contrast floor pins the light ramp dark and the dark ramp bright, so
    // filled chips invert wholesale between themes rather than per step.
    for (const c of TAM_CELLS) {
      expect(cellInk(c.id, 'light'), `${c.id} light`).toBe('oklch(0.99 0 0)')
      expect(cellInk(c.id, 'dark'), `${c.id} dark`).toBe('oklch(0.20 0 0)')
    }
  })
})

describe('greyscale separation', () => {
  it('keeps adjacent steps within a family distinguishable without colour', () => {
    for (const family of FAMILY_ORDER) {
      const steps = TAM_CELLS.filter((c) => c.family === family)
        .map((c) => c.step)
        .sort((a, b) => a - b)
      for (let i = 0; i < steps.length - 1; i++) {
        const gap = Math.abs(swatchLightness(steps[i]) - swatchLightness(steps[i + 1]))
        expect(gap, `${family} ${steps[i]} vs ${steps[i + 1]}`).toBeGreaterThanOrEqual(0.045)
      }
    }
  })
})

describe('swatch output', () => {
  it('emits parseable oklch', () => {
    expect(swatch('past', 600)).toMatch(/^oklch\(0\.\d+ 0\.\d+ 255\)$/)
  })

  it('crushes chroma for non-finite forms so they do not read as a tense', () => {
    const nonfinite = getCell('nonfinite.infinitive')
    const past = getCell('past.perfective')
    const chroma = (s: string) => Number(s.split(' ')[1])
    expect(chroma(swatch(nonfinite.family, nonfinite.step))).toBeLessThan(
      chroma(swatch(past.family, past.step)) / 4,
    )
  })
})
