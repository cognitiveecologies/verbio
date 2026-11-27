/**
 * Tense identification.
 *
 * Click a verb in a passage, pick what tense/mood it's in from the palette, and
 * the word takes that colour permanently. Getting it wrong shows your choice and
 * the right answer as two swatches side by side — which is both the clearest
 * possible feedback and exactly the data the confusion matrix needs.
 *
 * Person is not asked for. The whole point of this mode is the tense/mood axis.
 */

import { useCallback, useMemo, useState } from 'react'
import { useSettings } from '../state/settings'
import { useProgress } from '../state/progress'
import { useTheme } from '../theme/useTheme'
import { cellColor, cellTint, resolveCell } from '../theme/resolveColor'
import { TenseBadge } from '../components/TenseBadge'
import { Button, Card, Empty, Stat, Toggle } from '../components/ui'
import { usePack } from '../languages/usePack'
import type { LanguagePack, Paradigm, TaggedText } from '../languages/types'
import { TensePalette } from './TensePalette'
import { ImportPanel } from './ImportPanel'
import type { ImportStats } from '../languages/textImport'

type Answer = { chosen: string; correct: boolean }

export function IdentifyView() {
  const language = useSettings((s) => s.language)
  const pack = usePack(language)

  if (!pack) return <Empty>Loading…</Empty>
  return <Identify key={language} pack={pack} />
}

type ImportedEntry = { text: TaggedText; stats: ImportStats }

function Identify({ pack }: { pack: LanguagePack }) {
  const [textId, setTextId] = useState(pack.texts[0]?.id ?? null)
  const [imported, setImported] = useState<ImportedEntry[]>([])
  const [importing, setImporting] = useState(false)

  const allTexts = useMemo(
    () => [...pack.texts, ...imported.map((e) => e.text)],
    [pack.texts, imported],
  )
  const text = allTexts.find((t) => t.id === textId) ?? null
  const importStats = imported.find((e) => e.text.id === textId)?.stats

  const handleImported = useCallback((entry: ImportedEntry) => {
    setImported((prev) => [...prev, entry])
    setTextId(entry.text.id)
    setImporting(false)
  }, [])

  const removeImported = useCallback(
    (id: string) => {
      setImported((prev) => prev.filter((e) => e.text.id !== id))
      if (textId === id) setTextId(pack.texts[0]?.id ?? null)
    },
    [textId, pack.texts],
  )

  if (!pack.texts.length && !imported.length) {
    return <Empty>No passages in this pack yet.</Empty>
  }

  return (
    <div style={{ maxWidth: 820, margin: '0 auto', padding: '32px 24px 80px' }}>
      <h1 style={{ fontSize: 24, fontWeight: 650, margin: '0 0 6px' }}>Tense identification</h1>
      <p style={{ color: 'var(--text-dim)', margin: '0 0 20px', fontSize: 14, lineHeight: 1.6 }}>
        Click each underlined verb and name the tense or mood it's in. The colours are the same
        ones every other language uses for the same job.
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12, alignItems: 'flex-start' }}>
        {allTexts.map((t) => {
          const isImport = t.id.startsWith('import-')
          return (
            <span key={t.id} style={{ position: 'relative', display: 'inline-flex' }}>
              <button
                onClick={() => setTextId(t.id)}
                aria-pressed={t.id === textId}
                style={{
                  padding: isImport ? '7px 24px 7px 12px' : '7px 12px',
                  textAlign: 'left',
                  borderRadius: 8,
                  border: `1px solid ${t.id === textId ? 'var(--accent)' : 'var(--border)'}`,
                  background: t.id === textId ? 'var(--surface)' : 'transparent',
                  color: 'var(--text)',
                }}
              >
                <span style={{ display: 'block', fontSize: 13.5, fontWeight: 550 }}>{t.title}</span>
                <span style={{ display: 'block', fontSize: 11.5, color: 'var(--text-dim)', marginTop: 1 }}>
                  {t.level}
                </span>
              </button>
              {isImport && (
                <button
                  onClick={() => removeImported(t.id)}
                  title="Remove imported text"
                  aria-label="Remove imported text"
                  style={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    width: 16,
                    height: 16,
                    lineHeight: '16px',
                    textAlign: 'center',
                    fontSize: 11,
                    borderRadius: '50%',
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text-dim)',
                  }}
                >
                  ×
                </button>
              )}
            </span>
          )
        })}
        <Button size="sm" variant="ghost" onClick={() => setImporting((v) => !v)}>
          {importing ? 'Cancel' : '+ Paste your own text'}
        </Button>
      </div>

      {importing && <ImportPanel pack={pack} onImported={handleImported} />}

      {text && (
        <Passage
          key={text.id}
          pack={pack}
          text={text}
          importNote={
            importStats
              ? `Auto-tagged ${importStats.tagged} of ${importStats.words} words as verbs${
                  importStats.ambiguous
                    ? ` (${importStats.ambiguous} have more than one valid tense — either is accepted)`
                    : ''
                }. Words this pack doesn't recognise are left as plain text.`
              : undefined
          }
        />
      )}
    </div>
  )
}

function Passage({
  pack,
  text,
  importNote,
}: {
  pack: LanguagePack
  text: TaggedText
  importNote?: string
}) {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)
  const showCodes = useSettings((s) => s.showCodes)
  const recordConfusion = useProgress((s) => s.recordConfusion)
  const recordIdentification = useProgress((s) => s.recordIdentification)

  const [answers, setAnswers] = useState<Record<number, Answer>>({})
  const [active, setActive] = useState<number | null>(null)
  const [study, setStudy] = useState(false)

  const paradigmById = useMemo(
    () => new Map(pack.meta.paradigms.map((p) => [p.id, p])),
    [pack],
  )

  const answer = useCallback(
    (index: number, chosen: string) => {
      const verb = text.verbs[index]
      const correct = chosen === verb.paradigmId || (verb.altParadigmIds?.includes(chosen) ?? false)

      setAnswers((prev) => ({ ...prev, [index]: { chosen, correct } }))
      setActive(null)

      recordIdentification(pack.meta.code, verb.paradigmId, correct)
      if (!correct) recordConfusion(pack.meta.code, verb.paradigmId, chosen)
    },
    [text.verbs, pack.meta.code, recordIdentification, recordConfusion],
  )

  const done = Object.keys(answers).length
  const right = Object.values(answers).filter((a) => a.correct).length
  const complete = done === text.verbs.length

  // Slice the passage into alternating plain text and clickable verb spans.
  const segments = useMemo(() => {
    const out: ({ kind: 'text'; value: string } | { kind: 'verb'; index: number })[] = []
    let cursor = 0
    text.verbs.forEach((verb, index) => {
      if (verb.start > cursor) out.push({ kind: 'text', value: text.body.slice(cursor, verb.start) })
      out.push({ kind: 'verb', index })
      cursor = verb.end
    })
    if (cursor < text.body.length) out.push({ kind: 'text', value: text.body.slice(cursor) })
    return out
  }, [text])

  return (
    <>
      {importNote && (
        <p
          style={{
            fontSize: 12.5,
            color: 'var(--text-dim)',
            lineHeight: 1.5,
            margin: '0 0 12px',
          }}
        >
          {importNote}
        </p>
      )}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>
          {done} of {text.verbs.length} tagged
          {done > 0 && ` · ${Math.round((right / done) * 100)}% right`}
        </span>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Toggle
            checked={study}
            onChange={setStudy}
            label="Study mode"
          />
          {done > 0 && (
            <Button size="sm" variant="ghost" onClick={() => setAnswers({})}>
              Reset
            </Button>
          )}
        </div>
      </div>

      <Card style={{ padding: '28px 32px' }}>
        <p
          dir={pack.meta.dir}
          style={{ fontSize: 19, lineHeight: 2.1, margin: 0, letterSpacing: '0.005em' }}
        >
          {segments.map((segment, i) => {
            if (segment.kind === 'text') return <span key={i}>{segment.value}</span>

            const verb = text.verbs[segment.index]
            const given = answers[segment.index]
            const paradigm = paradigmById.get(verb.paradigmId)
            const revealed = study || given

            if (!paradigm) return <span key={i}>{verb.surface}</span>

            const shown = study
              ? paradigm
              : given
                ? paradigmById.get(given.correct ? verb.paradigmId : given.chosen)
                : null

            const colour = shown ? cellColor(shown.cell, theme, palette) : 'var(--text)'

            return (
              <span key={i} style={{ position: 'relative', display: 'inline-block' }}>
                <button
                  onClick={() => setActive(active === segment.index ? null : segment.index)}
                  disabled={study}
                  style={{
                    font: 'inherit',
                    padding: '1px 4px',
                    margin: '0 -1px',
                    borderRadius: 5,
                    color: revealed ? colour : 'var(--text)',
                    background: revealed && shown ? cellTint(shown.cell, theme, palette) : 'transparent',
                    border: 'none',
                    borderBottom: revealed
                      ? `2.5px solid ${colour}`
                      : '2px dotted var(--text-dim)',
                    fontWeight: revealed ? 600 : 500,
                    cursor: study ? 'default' : 'pointer',
                  }}
                  title={revealed ? paradigm.native : 'click to identify'}
                >
                  {verb.surface}
                </button>

                {showCodes && revealed && shown && (
                  <sup
                    style={{
                      fontSize: 9,
                      fontFamily: 'ui-monospace, monospace',
                      color: colour,
                      marginLeft: 1,
                    }}
                  >
                    {/* Codes are the colour-independent channel; opt-in inline. */}
                    {paradigmCode(shown)}
                  </sup>
                )}

                {given && !given.correct && !study && (
                  <WrongMarker
                    chosen={paradigmById.get(given.chosen)}
                    correct={paradigm}
                  />
                )}

                {active === segment.index && !study && (
                  <TensePalette
                    pack={pack}
                    onPick={(paradigmId) => answer(segment.index, paradigmId)}
                    onClose={() => setActive(null)}
                  />
                )}
              </span>
            )
          })}
        </p>
      </Card>

      {/* Notes for whatever has been answered, in passage order. */}
      {(complete || study) && (
        <Card style={{ padding: 22, marginTop: 16 }}>
          {complete && !study && (
            <div style={{ display: 'flex', gap: 32, marginBottom: 18, flexWrap: 'wrap' }}>
              <Stat label="Tagged" value={text.verbs.length} />
              <Stat
                label="Correct"
                value={`${Math.round((right / text.verbs.length) * 100)}%`}
                sub={`${right} of ${text.verbs.length}`}
              />
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {text.verbs.map((verb, index) => {
              const paradigm = paradigmById.get(verb.paradigmId)
              if (!paradigm || (!study && !answers[index])) return null
              return (
                <div key={index} style={{ display: 'flex', gap: 10, alignItems: 'baseline' }}>
                  <span style={{ fontWeight: 600, minWidth: 130, fontSize: 14 }}>{verb.surface}</span>
                  <TenseBadge paradigm={paradigm} size="sm" native />
                  {verb.note && (
                    <span style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.5 }}>
                      {verb.note}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </Card>
      )}
    </>
  )
}

function WrongMarker({ chosen, correct }: { chosen?: Paradigm; correct: Paradigm }) {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)
  if (!chosen) return null

  return (
    <span
      style={{
        position: 'absolute',
        top: '100%',
        left: 0,
        display: 'flex',
        gap: 3,
        marginTop: 1,
        alignItems: 'center',
      }}
      title={`You picked ${chosen.native}; it is ${correct.native}.`}
    >
      <span
        style={{
          width: 9,
          height: 9,
          borderRadius: 3,
          background: cellColor(chosen.cell, theme, palette),
          opacity: 0.55,
        }}
      />
      <span style={{ fontSize: 9, color: 'var(--text-dim)' }}>→</span>
      <span
        style={{
          width: 9,
          height: 9,
          borderRadius: 3,
          background: cellColor(correct.cell, theme, palette),
        }}
      />
    </span>
  )
}

function paradigmCode(paradigm: Paradigm): string {
  const resolved = resolveCell(paradigm.cell)
  return resolved.derived ? `${resolved.base.code}~` : resolved.base.code
}
