/**
 * Progress.
 *
 * The accuracy table tells you which tenses are weak; the confusion matrix tells
 * you what you're mistaking them *for*, which is the part you can act on. If
 * every subjunctive miss is being read as an imperfect, that is a different
 * problem from missing them at random, and only the matrix shows it.
 */

import { useMemo } from 'react'
import { useProgress, summarise } from '../state/progress'
import { useSettings } from '../state/settings'
import { useTheme } from '../theme/useTheme'
import { cellColor, cellTint } from '../theme/resolveColor'
import { TenseBadge } from '../components/TenseBadge'
import { Card, Empty, Stat } from '../components/ui'
import { usePack } from '../languages/usePack'
import { countedParadigms, levelFor } from '../state/levels'
import { conjugate, personsFor } from '../languages/conjugate'
import type { LanguagePack } from '../languages/types'

export function StatsView() {
  const language = useSettings((s) => s.language)
  const pack = usePack(language)
  if (!pack) return <Empty>Loading…</Empty>
  return <Stats pack={pack} />
}

function Stats({ pack }: { pack: LanguagePack }) {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)
  const stats = useProgress((s) => s.stats)
  const confusion = useProgress((s) => s.confusion)
  const sessions = useProgress((s) => s.sessions)

  const code = pack.meta.code
  const rows = useMemo(() => summarise(stats, code), [stats, code])

  const levelInfo = useMemo(() => {
    const counted = countedParadigms(pack.meta.paradigms, (id) => {
      const paradigm = pack.meta.paradigms.find((p) => p.id === id)!
      return pack.verbs.some((verb) =>
        personsFor(pack, paradigm).some((person) => conjugate(pack, verb, id, person)),
      )
    })
    return levelFor(stats, code, counted)
  }, [pack, stats, code])
  const paradigmById = useMemo(
    () => new Map(pack.meta.paradigms.map((p) => [p.id, p])),
    [pack],
  )

  const totals = rows.reduce(
    (acc, r) => ({
      seen: acc.seen + r.seen,
      correct: acc.correct + r.correct + r.almost,
    }),
    { seen: 0, correct: 0 },
  )

  const languageSessions = sessions.filter((s) => s.language === code)

  // Flatten the confusion matrix to the pairs that actually happened, worst first.
  const pairs = useMemo(() => {
    const out: { correct: string; chosen: string; count: number }[] = []
    for (const [correct, chosenMap] of Object.entries(confusion[code] ?? {})) {
      for (const [chosen, count] of Object.entries(chosenMap)) {
        out.push({ correct, chosen, count })
      }
    }
    return out.sort((a, b) => b.count - a.count)
  }, [confusion, code])

  if (!rows.length) {
    return (
      <Empty>
        Nothing recorded for {pack.meta.name} yet.
        <br />
        Run a drill or tag a passage and the numbers will show up here.
      </Empty>
    )
  }

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', padding: '32px 24px 80px' }}>
      <h1 style={{ fontSize: 24, fontWeight: 650, margin: '0 0 20px' }}>
        Progress · {pack.meta.name}
      </h1>

      <Card style={{ padding: 22, marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
          <Stat
            label="Level"
            value={levelInfo.level}
            sub={
              levelInfo.target === null
                ? 'top level'
                : `${levelInfo.blocking.length} tense${levelInfo.blocking.length === 1 ? '' : 's'} short of ${levelInfo.target}`
            }
          />
          <Stat label="Answers" value={totals.seen.toLocaleString()} />
          <Stat
            label="Accuracy"
            value={`${totals.seen ? Math.round((totals.correct / totals.seen) * 100) : 0}%`}
          />
          <Stat label="Sessions" value={languageSessions.length} />
          <Stat label="Tenses touched" value={`${rows.length} / ${pack.meta.paradigms.length}`} />
        </div>
      </Card>

      <h2 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 10px' }}>By tense</h2>
      <Card style={{ padding: '6px 0', marginBottom: 24 }}>
        {rows
          .slice()
          .sort((a, b) => a.accuracy - b.accuracy)
          .map((row) => {
            const paradigm = paradigmById.get(row.paradigmId)
            if (!paradigm) return null
            const colour = cellColor(paradigm.cell, theme, palette)

            return (
              <div
                key={row.paradigmId}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '10px 18px',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <div style={{ flex: '0 0 200px' }}>
                  <TenseBadge paradigm={paradigm} size="sm" native />
                </div>

                {/* The bar is in the tense's own colour: reading the stats
                    rehearses the palette rather than competing with it. */}
                <div
                  style={{
                    flex: 1,
                    height: 8,
                    borderRadius: 4,
                    background: cellTint(paradigm.cell, theme, palette),
                    overflow: 'hidden',
                    minWidth: 60,
                  }}
                >
                  <div
                    style={{
                      width: `${Math.round(row.accuracy * 100)}%`,
                      height: '100%',
                      background: colour,
                      borderRadius: 4,
                    }}
                  />
                </div>

                <div
                  style={{
                    flex: '0 0 52px',
                    textAlign: 'right',
                    fontSize: 13.5,
                    fontWeight: 600,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {Math.round(row.accuracy * 100)}%
                </div>
                <div
                  style={{
                    flex: '0 0 62px',
                    textAlign: 'right',
                    fontSize: 12.5,
                    color: 'var(--text-dim)',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                  title="median time on correct answers"
                >
                  {row.medianMs ? `${(row.medianMs / 1000).toFixed(1)}s` : '—'}
                </div>
                <div
                  style={{
                    flex: '0 0 46px',
                    textAlign: 'right',
                    fontSize: 12,
                    color: 'var(--text-dim)',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                  title="times seen"
                >
                  ×{row.seen}
                </div>
              </div>
            )
          })}
      </Card>

      <h2 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 4px' }}>What you mistake for what</h2>
      <p style={{ color: 'var(--text-dim)', fontSize: 13.5, margin: '0 0 10px', lineHeight: 1.6 }}>
        From identification mode. Read each row as “this was actually X, and I called it Y”.
      </p>
      <Card style={{ padding: pairs.length ? '6px 0' : 0 }}>
        {pairs.length === 0 ? (
          <Empty>No confusions recorded yet — tag a passage in identification mode.</Empty>
        ) : (
          pairs.map(({ correct, chosen, count }) => {
            const correctParadigm = paradigmById.get(correct)
            const chosenParadigm = paradigmById.get(chosen)
            if (!correctParadigm || !chosenParadigm) return null

            return (
              <div
                key={`${correct}->${chosen}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '9px 18px',
                  borderBottom: '1px solid var(--border)',
                  flexWrap: 'wrap',
                }}
              >
                <TenseBadge paradigm={correctParadigm} size="sm" native />
                <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>read as</span>
                <TenseBadge paradigm={chosenParadigm} size="sm" variant="text" native />
                <span
                  style={{
                    marginLeft: 'auto',
                    fontSize: 13,
                    fontWeight: 600,
                    color: 'var(--text-dim)',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  ×{count}
                </span>
              </div>
            )
          })
        )}
      </Card>
    </div>
  )
}
