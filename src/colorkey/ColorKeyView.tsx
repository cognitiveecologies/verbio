/**
 * The Color Key: canonical cells down the side, languages across the top.
 *
 * This is the reference sheet for the whole system, and it is also the proof that
 * the system holds — if Spanish "pretérito", French "passé composé" and Irish
 * "aimsir chaite" do not land in the same row on the same swatch, you can see it
 * here immediately rather than discovering it mid-drill.
 */

import { FAMILIES, FAMILY_ORDER } from '../theme/families'
import { TAM_CELLS } from '../theme/tam-registry'
import { cellColor, cellTint, resolveCell, swatchKey } from '../theme/resolveColor'
import { LANGUAGE_METAS } from '../languages/registry'
import { useTheme } from '../theme/useTheme'
import { useSettings } from '../state/settings'
import { Card } from '../components/ui'
import type { LanguageMeta, Paradigm } from '../languages/types'

/** Paradigms of a language whose colour resolves to exactly this canonical cell. */
function paradigmsAt(meta: LanguageMeta, cellId: string): Paradigm[] {
  return meta.paradigms.filter(
    (p) => typeof p.cell === 'string' && p.cell === cellId,
  )
}

/** Language-specific categories with no exact canonical cell, grouped by family. */
function derivedIn(meta: LanguageMeta, family: string): Paradigm[] {
  return meta.paradigms.filter((p) => {
    if (typeof p.cell === 'string') return false
    return resolveCell(p.cell).family === family
  })
}

export function ColorKeyView() {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px 80px' }}>
      <h1 style={{ fontSize: 28, fontWeight: 650, margin: '0 0 8px' }}>Colour key</h1>
      <p style={{ color: 'var(--text-dim)', margin: '0 0 4px', maxWidth: 680, lineHeight: 1.6 }}>
        One colour per <em>function</em>, shared across every language. Hue is the
        tense-aspect-mood zone; the step within a hue is aspect. Two languages land on the
        same swatch when they are doing the same job, however differently they build the form.
      </p>
      <p style={{ color: 'var(--text-dim)', margin: '0 0 28px', maxWidth: 680, lineHeight: 1.6, fontSize: 14 }}>
        The monospace code on each swatch is the non-colour channel — it carries the same
        information for anyone reading in greyscale or with colour vision deficiency. A
        trailing <code>~</code> marks a derived neighbour: a category one language has that
        the shared registry does not, coloured next to its closest relative.
      </p>

      {FAMILY_ORDER.map((familyId) => {
        const family = FAMILIES[familyId]
        const cells = TAM_CELLS.filter((c) => c.family === familyId).sort((a, b) => a.step - b.step)

        return (
          <section key={familyId} style={{ marginBottom: 36 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 10 }}>
              <h2 style={{ fontSize: 17, fontWeight: 600, margin: 0 }}>{family.label}</h2>
              <span
                style={{
                  height: 10,
                  width: 90,
                  borderRadius: 5,
                  background: `linear-gradient(90deg, ${cellColor(cells[0].id, theme, palette)}, ${cellColor(cells[cells.length - 1].id, theme, palette)})`,
                }}
              />
            </div>

            <Card style={{ overflowX: 'auto' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 720 }}>
                <thead>
                  <tr>
                    <th style={th()}>Function</th>
                    {LANGUAGE_METAS.map((meta) => (
                      <th key={meta.code} style={th()}>
                        {meta.nativeName}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {cells.map((cell) => {
                    const colour = cellColor(cell.id, theme, palette)
                    return (
                      <tr key={cell.id}>
                        <td style={{ ...td(), width: 300 }}>
                          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                            <span
                              style={{
                                flex: '0 0 auto',
                                width: 34,
                                height: 34,
                                borderRadius: 7,
                                background: colour,
                                marginTop: 2,
                              }}
                            />
                            <span>
                              <span style={{ display: 'flex', gap: 7, alignItems: 'baseline' }}>
                                <code
                                  style={{
                                    fontSize: 11,
                                    fontWeight: 600,
                                    color: colour,
                                    letterSpacing: '0.02em',
                                  }}
                                >
                                  {cell.code}
                                </code>
                                <strong style={{ fontSize: 14, fontWeight: 550 }}>{cell.label}</strong>
                              </span>
                              <span
                                style={{
                                  display: 'block',
                                  fontSize: 12.5,
                                  color: 'var(--text-dim)',
                                  lineHeight: 1.5,
                                  marginTop: 2,
                                }}
                              >
                                {cell.gloss}
                              </span>
                            </span>
                          </div>
                        </td>

                        {LANGUAGE_METAS.map((meta) => {
                          const matches = paradigmsAt(meta, cell.id)
                          return (
                            <td key={meta.code} style={td()}>
                              {matches.length === 0 ? (
                                <span style={{ color: 'var(--text-dim)', opacity: 0.5 }}>—</span>
                              ) : (
                                matches.map((p) => (
                                  <div key={p.id} style={{ marginBottom: 3 }}>
                                    <span
                                      style={{
                                        fontSize: 13.5,
                                        color: colour,
                                        fontWeight: 550,
                                      }}
                                    >
                                      {p.native}
                                    </span>
                                    {p.archaic && (
                                      <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                                        {' '}
                                        (literary)
                                      </span>
                                    )}
                                  </div>
                                ))
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })}

                  {/* Derived neighbours sit under their family, visibly indented. */}
                  {LANGUAGE_METAS.flatMap((meta) =>
                    derivedIn(meta, familyId).map((p) => {
                      const colour = cellColor(p.cell, theme, palette)
                      const resolved = resolveCell(p.cell)
                      return (
                        <tr key={`${meta.code}-${p.id}`} style={{ background: cellTint(p.cell, theme, palette) }}>
                          <td style={{ ...td(), width: 300 }}>
                            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', paddingLeft: 18 }}>
                              <span
                                style={{
                                  flex: '0 0 auto',
                                  width: 34,
                                  height: 34,
                                  borderRadius: 7,
                                  background: colour,
                                  marginTop: 2,
                                }}
                              />
                              <span>
                                <span style={{ display: 'flex', gap: 7, alignItems: 'baseline' }}>
                                  <code style={{ fontSize: 11, fontWeight: 600, color: colour }}>
                                    {resolved.base.code}~
                                  </code>
                                  <strong style={{ fontSize: 14, fontWeight: 550 }}>{p.en}</strong>
                                </span>
                                <span
                                  style={{
                                    display: 'block',
                                    fontSize: 12.5,
                                    color: 'var(--text-dim)',
                                    lineHeight: 1.5,
                                    marginTop: 2,
                                  }}
                                >
                                  Specific to {meta.name} — coloured next to{' '}
                                  <em>{resolved.base.label.toLowerCase()}</em> ({swatchKey(p.cell)}).
                                </span>
                              </span>
                            </div>
                          </td>
                          {LANGUAGE_METAS.map((m) => (
                            <td key={m.code} style={td()}>
                              {m.code === meta.code ? (
                                <span style={{ fontSize: 13.5, color: colour, fontWeight: 550 }}>
                                  {p.native}
                                </span>
                              ) : (
                                <span style={{ color: 'var(--text-dim)', opacity: 0.5 }}>—</span>
                              )}
                            </td>
                          ))}
                        </tr>
                      )
                    }),
                  )}
                </tbody>
              </table>
            </Card>
          </section>
        )
      })}
    </div>
  )
}

function th(): React.CSSProperties {
  return {
    textAlign: 'left',
    padding: '10px 14px',
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--text-dim)',
    borderBottom: '1px solid var(--border)',
    whiteSpace: 'nowrap',
  }
}

function td(): React.CSSProperties {
  return {
    padding: '10px 14px',
    borderBottom: '1px solid var(--border)',
    verticalAlign: 'top',
  }
}
