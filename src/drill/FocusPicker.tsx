/**
 * Practise one tense or mood on purpose.
 *
 * The tense filters under "choose tenses & verbs" already allow this, but they are
 * a multi-select buried behind a disclosure — the wrong shape for "I keep losing
 * the imperfect subjunctive, give me only that". This is one click to a focused
 * session, and it shows your tally per tense so the thing you should be picking is
 * visible rather than remembered.
 *
 * Focused practice deliberately ignores the level-1 unlock. The staged curriculum
 * is a default path, not a cage: if you want to work on the subjunctive early,
 * that is a considered choice and the app should not argue.
 */

import { useMemo } from 'react'
import { FAMILIES, FAMILY_ORDER, type FamilyKind } from '../theme/families'
import { cellColor, cellTint, resolveCell } from '../theme/resolveColor'
import { useTheme } from '../theme/useTheme'
import { useSettings } from '../state/settings'
import { Card } from '../components/ui'
import type { LanguagePack, Paradigm, ParadigmId } from '../languages/types'
import type { LevelInfo } from '../state/levels'

const KIND_LABEL: Record<FamilyKind, string> = {
  tense: 'Tenses',
  mood: 'Moods',
  nonfinite: 'Non-finite',
}

const KIND_ORDER: FamilyKind[] = ['tense', 'mood', 'nonfinite']

export function FocusPicker({
  pack,
  info,
  counted,
  onPick,
}: {
  pack: LanguagePack
  info: LevelInfo
  counted: Paradigm[]
  onPick: (paradigmId: ParadigmId) => void
}) {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)

  const tallies = useMemo(
    () => new Map(info.paradigms.map((p) => [p.paradigmId, p.correct])),
    [info.paradigms],
  )
  const unlocked = useMemo(() => new Set(info.unlocked), [info.unlocked])

  // Group by kind, then by hue family, so the two-step "which zone / which one"
  // matches the colour system rather than fighting it.
  const groups = useMemo(() => {
    const byKind = new Map<FamilyKind, Map<string, Paradigm[]>>()
    for (const paradigm of counted) {
      const family = resolveCell(paradigm.cell).family
      const kind = FAMILIES[family].kind
      const families = byKind.get(kind) ?? new Map<string, Paradigm[]>()
      families.set(family, [...(families.get(family) ?? []), paradigm])
      byKind.set(kind, families)
    }
    return byKind
  }, [counted])

  return (
    <Card style={{ padding: 22 }}>
      <h2 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 600 }}>Practise one tense or mood</h2>
      <p style={{ color: 'var(--text-dim)', margin: '0 0 16px', fontSize: 13.5, lineHeight: 1.6 }}>
        Pick one and the session draws only from it. The number is how many you have got right
        so far; anything not yet unlocked at your level is still available here.
      </p>

      {KIND_ORDER.filter((kind) => groups.has(kind)).map((kind) => (
        <div key={kind} style={{ marginBottom: 18 }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.06em',
              color: 'var(--text-dim)',
              marginBottom: 8,
            }}
          >
            {KIND_LABEL[kind].toUpperCase()}
          </div>

          {FAMILY_ORDER.filter((f) => groups.get(kind)!.has(f)).map((familyId) => (
            <div key={familyId} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {groups.get(kind)!.get(familyId)!.map((paradigm) => {
                  const colour = cellColor(paradigm.cell, theme, palette)
                  const resolved = resolveCell(paradigm.cell)
                  const correct = tallies.get(paradigm.id) ?? 0
                  const locked = !unlocked.has(paradigm.id)

                  return (
                    <button
                      key={paradigm.id}
                      onClick={() => onPick(paradigm.id)}
                      title={`${paradigm.en} — ${correct} correct so far`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 7,
                        padding: '6px 10px',
                        borderRadius: 8,
                        border: `1px solid ${colour}`,
                        background: cellTint(paradigm.cell, theme, palette),
                        color: colour,
                        fontSize: 13,
                        fontWeight: 550,
                        // Locked entries stay clickable — see the note at the top —
                        // but read as not-yet-part-of-the-path.
                        opacity: locked ? 0.55 : 1,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'ui-monospace, monospace',
                          fontSize: 10,
                          opacity: 0.8,
                        }}
                      >
                        {resolved.base.code}
                        {resolved.derived && '~'}
                      </span>
                      <span>{paradigm.native}</span>
                      <span
                        style={{
                          fontSize: 11,
                          fontVariantNumeric: 'tabular-nums',
                          opacity: 0.7,
                          borderLeft: `1px solid ${colour}`,
                          paddingLeft: 6,
                        }}
                      >
                        {correct}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      ))}

      <p style={{ color: 'var(--text-dim)', margin: 0, fontSize: 12.5 }}>
        {pack.meta.name}: {counted.length} drillable tenses and moods.
      </p>
    </Card>
  )
}
