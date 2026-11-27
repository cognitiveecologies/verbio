/**
 * The palette popover: every tense this language has, as labelled swatches
 * grouped by hue family.
 *
 * Grouping by family is the pedagogy. Scanning "past → which past?" is a smaller
 * question than scanning eighteen tense names, and it is the same two-step the
 * colour system encodes: hue picks the zone, step picks the aspect.
 */

import { useEffect, useMemo, useRef } from 'react'
import { FAMILIES, FAMILY_ORDER } from '../theme/families'
import { cellColor, cellInk, resolveCell } from '../theme/resolveColor'
import { useTheme } from '../theme/useTheme'
import { useSettings } from '../state/settings'
import type { LanguagePack, Paradigm, ParadigmId } from '../languages/types'

export function TensePalette({
  pack,
  onPick,
  onClose,
}: {
  pack: LanguagePack
  onPick: (paradigmId: ParadigmId) => void
  onClose: () => void
}) {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)
  const includeArchaic = useSettings((s) => s.includeArchaic)
  const ref = useRef<HTMLDivElement>(null)

  const byFamily = useMemo(() => {
    const groups = new Map<string, Paradigm[]>()
    for (const p of pack.meta.paradigms) {
      if (p.archaic && !includeArchaic) continue
      const family = resolveCell(p.cell).family
      groups.set(family, [...(groups.get(family) ?? []), p])
    }
    return groups
  }, [pack, includeArchaic])

  useEffect(() => {
    const onDocumentClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    // Deferred so the click that opened this doesn't immediately close it.
    const id = setTimeout(() => document.addEventListener('mousedown', onDocumentClick))
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(id)
      document.removeEventListener('mousedown', onDocumentClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Choose a tense or mood"
      style={{
        position: 'absolute',
        top: 'calc(100% + 8px)',
        left: 0,
        zIndex: 40,
        width: 320,
        maxHeight: 380,
        overflowY: 'auto',
        padding: 12,
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        boxShadow: '0 8px 32px oklch(0 0 0 / 0.18)',
        textAlign: 'left',
        font: 'initial',
        fontFamily: 'inherit',
      }}
    >
      {FAMILY_ORDER.filter((f) => byFamily.has(f)).map((familyId) => (
        <div key={familyId} style={{ marginBottom: 10 }}>
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.06em',
              color: 'var(--text-dim)',
              marginBottom: 5,
            }}
          >
            {FAMILIES[familyId].label.toUpperCase()}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {byFamily.get(familyId)!.map((paradigm) => {
              const colour = cellColor(paradigm.cell, theme, palette)
              const resolved = resolveCell(paradigm.cell)
              return (
                <button
                  key={paradigm.id}
                  onClick={() => onPick(paradigm.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 9,
                    width: '100%',
                    padding: '6px 8px',
                    borderRadius: 7,
                    border: '1px solid transparent',
                    background: 'transparent',
                    textAlign: 'left',
                    fontSize: 13,
                    lineHeight: 1.35,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--surface-2)'
                    e.currentTarget.style.borderColor = colour
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent'
                    e.currentTarget.style.borderColor = 'transparent'
                  }}
                >
                  <span
                    style={{
                      flex: '0 0 auto',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 42,
                      height: 22,
                      borderRadius: 5,
                      background: colour,
                      color: cellInk(paradigm.cell, theme),
                      fontSize: 9,
                      fontWeight: 700,
                      fontFamily: 'ui-monospace, monospace',
                    }}
                  >
                    {resolved.base.code}
                    {resolved.derived && '~'}
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: 'block', fontWeight: 550 }}>{paradigm.native}</span>
                    <span style={{ display: 'block', fontSize: 11.5, color: 'var(--text-dim)' }}>
                      {paradigm.en}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
