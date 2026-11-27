/**
 * Tense, person and verb selection for a drill session.
 *
 * Tenses are shown as their own coloured badges rather than a plain list — the
 * point is that choosing "the subjunctive" and seeing magenta should be the same
 * gesture, so the palette gets rehearsed even here.
 */

import { useMemo } from 'react'
import { FAMILIES, FAMILY_ORDER } from '../theme/families'
import { resolveCell } from '../theme/resolveColor'
import { TenseBadge } from '../components/TenseBadge'
import { Button, Card } from '../components/ui'
import { useSettings } from '../state/settings'
import type { LanguagePack, Paradigm } from '../languages/types'
import type { SessionFilters } from './buildSession'

export function DrillFilters({
  pack,
  filters,
  onChange,
}: {
  pack: LanguagePack
  filters: SessionFilters
  onChange: (next: SessionFilters) => void
}) {
  const includeArchaic = useSettings((s) => s.includeArchaic)
  const includeVariants = useSettings((s) => s.includeVariants)

  const paradigms = useMemo(
    () => pack.meta.paradigms.filter((p) => includeArchaic || !p.archaic),
    [pack, includeArchaic],
  )

  const byFamily = useMemo(() => {
    const groups = new Map<string, Paradigm[]>()
    for (const p of paradigms) {
      const family = resolveCell(p.cell).family
      groups.set(family, [...(groups.get(family) ?? []), p])
    }
    return groups
  }, [paradigms])

  const selectedParadigms = filters.paradigmIds ?? paradigms.map((p) => p.id)
  const persons = pack.meta.persons.filter((p) => includeVariants || !p.variant)
  const selectedPersons = filters.personIds ?? persons.map((p) => p.id)
  const selectedVerbs = filters.verbLemmas ?? []

  const toggle = <T,>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

  return (
    <Card style={{ padding: 22 }}>
      <Section
        title="Tenses and moods"
        action={
          <>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onChange({ ...filters, paradigmIds: undefined })}
            >
              All
            </Button>
            <Button size="sm" variant="ghost" onClick={() => onChange({ ...filters, paradigmIds: [] })}>
              None
            </Button>
          </>
        }
      >
        {FAMILY_ORDER.filter((f) => byFamily.has(f)).map((familyId) => (
          <div key={familyId} style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 11, color: 'var(--text-dim)', fontWeight: 600, marginBottom: 6 }}>
              {FAMILIES[familyId].label.toUpperCase()}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {byFamily.get(familyId)!.map((p) => {
                const on = selectedParadigms.includes(p.id)
                return (
                  <button
                    key={p.id}
                    onClick={() =>
                      onChange({ ...filters, paradigmIds: toggle(selectedParadigms, p.id) })
                    }
                    aria-pressed={on}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: 0,
                      opacity: on ? 1 : 0.32,
                      filter: on ? 'none' : 'grayscale(0.7)',
                      transition: 'opacity 120ms',
                    }}
                  >
                    <TenseBadge paradigm={p} variant={on ? 'soft' : 'text'} size="sm" native />
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </Section>

      <Section
        title="Persons"
        action={
          <Button size="sm" variant="ghost" onClick={() => onChange({ ...filters, personIds: undefined })}>
            All
          </Button>
        }
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
          {persons.map((person) => {
            const on = selectedPersons.includes(person.id)
            return (
              <Chip
                key={person.id}
                on={on}
                onClick={() => onChange({ ...filters, personIds: toggle(selectedPersons, person.id) })}
              >
                {person.label}
              </Chip>
            )
          })}
        </div>
      </Section>

      <Section
        title="Verbs"
        action={
          <Button size="sm" variant="ghost" onClick={() => onChange({ ...filters, verbLemmas: undefined })}>
            All {pack.verbs.length}
          </Button>
        }
      >
        <p style={{ fontSize: 12.5, color: 'var(--text-dim)', margin: '0 0 8px', lineHeight: 1.5 }}>
          {selectedVerbs.length === 0
            ? 'Every verb in the pack. Pick some to narrow it down.'
            : `${selectedVerbs.length} selected.`}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 210, overflowY: 'auto' }}>
          {pack.verbs.map((verb) => {
            const on = selectedVerbs.includes(verb.lemma)
            return (
              <Chip
                key={verb.lemma}
                on={on}
                onClick={() => onChange({ ...filters, verbLemmas: toggle(selectedVerbs, verb.lemma) })}
                title={verb.gloss}
              >
                {verb.lemma}
              </Chip>
            )
          })}
        </div>
      </Section>
    </Card>
  )
}

function Section({
  title,
  action,
  children,
}: {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 10,
        }}
      >
        <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>{title}</h3>
        <div style={{ display: 'flex', gap: 4 }}>{action}</div>
      </div>
      {children}
    </div>
  )
}

function Chip({
  on,
  onClick,
  children,
  title,
}: {
  on: boolean
  onClick: () => void
  children: React.ReactNode
  title?: string
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      title={title}
      style={{
        padding: '4px 10px',
        fontSize: 13,
        fontWeight: 500,
        borderRadius: 6,
        border: `1px solid ${on ? 'var(--accent)' : 'var(--border)'}`,
        background: on ? 'var(--surface-2)' : 'transparent',
        color: on ? 'var(--text)' : 'var(--text-dim)',
      }}
    >
      {children}
    </button>
  )
}
