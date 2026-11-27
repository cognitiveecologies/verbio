/**
 * The conjugation drill.
 *
 * Design constraint that shapes everything here: it has to be fast enough to
 * build a reflex. That means the input never loses focus, Enter both submits and
 * advances, and feedback appears without moving the layout — a card that resizes
 * on every answer costs more attention than the answer does.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSettings } from '../state/settings'
import { useProgress } from '../state/progress'
import { useTheme } from '../theme/useTheme'
import { cellColor, cellTint } from '../theme/resolveColor'
import { TenseBadge } from '../components/TenseBadge'
import { Button, Card, Empty, SegmentedControl, Stat } from '../components/ui'
import { buildSession, countSlots, type DrillItem, type SessionFilters } from './buildSession'
import { accentGaps, grade, type Grade } from './normalizeAnswer'
import { AccentInput } from './AccentInput'
import { usePack } from '../languages/usePack'
import { NONFINITE, type LanguagePack, type Paradigm, type ParadigmId } from '../languages/types'
import { DrillFilters } from './DrillFilters'
import { FocusPicker } from './FocusPicker'
import { Scaffold } from './Scaffold'
import {
  MAX_LEVEL,
  countedParadigms,
  levelFor,
  levelSpec,
  scaffoldForLevel,
  type LevelInfo,
} from '../state/levels'
import { conjugate, personsFor } from '../languages/conjugate'

type Mode = 'sprint' | 'open'
const SPRINT_SECONDS = 60
const BATCH = 40

type Answered = { item: DrillItem; result: Grade; ms: number; answer: string }

export function DrillView() {
  const language = useSettings((s) => s.language)
  const pack = usePack(language)

  if (!pack) return <Empty>Loading…</Empty>
  return <Drill key={language} pack={pack} />
}

function Drill({ pack }: { pack: LanguagePack }) {
  const theme = useTheme()
  const settings = useSettings()
  const stats = useProgress((s) => s.stats)
  const record = useProgress((s) => s.record)
  const endSession = useProgress((s) => s.endSession)

  const [mode, setMode] = useState<Mode>('open')
  const [filters, setFilters] = useState<SessionFilters>({})
  const [showFilters, setShowFilters] = useState(false)
  /** Set when practising one tense or mood on purpose; overrides the level's pool. */
  const [focus, setFocus] = useState<ParadigmId | null>(null)

  const [items, setItems] = useState<DrillItem[]>([])
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [last, setLast] = useState<Answered | null>(null)
  const [history, setHistory] = useState<Answered[]>([])
  const [running, setRunning] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(SPRINT_SECONDS)
  const [startedAt, setStartedAt] = useState(0)

  const inputRef = useRef<HTMLInputElement>(null)
  const shownAt = useRef(0)
  // Read filters/stats at build time without making the callback re-fire.
  const latest = useRef<{
    filters: SessionFilters
    stats: typeof stats
    levelInfo: LevelInfo
    focus: ParadigmId | null
  }>(null as never)

  /**
   * Narrows whatever the user picked to what the level actually allows.
   *
   * `focus` is the exception and is applied instead of the unlock: choosing to
   * practise one tense on purpose is a deliberate act, and refusing to let you
   * work on the subjunctive because level 1 has not reached it yet would make the
   * curriculum a cage rather than a default path.
   */
  const applyLevel = useCallback(
    (base: SessionFilters, info: LevelInfo, focusId: ParadigmId | null): SessionFilters => {
      const chosen = base.paradigmIds
      let paradigmIds: ParadigmId[] | undefined

      if (focusId) {
        paradigmIds = [focusId]
      } else if (info.spec.staged || info.spec.scope === 'tenses') {
        const allowed = new Set(info.unlocked)
        paradigmIds = (chosen ?? info.unlocked).filter((id) => allowed.has(id))
      } else {
        paradigmIds = chosen
      }

      return {
        ...base,
        paradigmIds,
        includeVariants: settings.includeVariants,
        includeArchaic: settings.includeArchaic,
      }
    },
    [settings.includeVariants, settings.includeArchaic],
  )

  // Which paradigms count towards the level: everything non-literary that the
  // pack can actually produce a form for.
  const counted = useMemo(
    () =>
      countedParadigms(pack.meta.paradigms, (id) => {
        const paradigm = pack.meta.paradigms.find((p) => p.id === id)!
        return pack.verbs.some((verb) =>
          personsFor(pack, paradigm).some((person) => conjugate(pack, verb, id, person)),
        )
      }),
    [pack],
  )

  const levelInfo = useMemo(
    () => levelFor(stats, pack.meta.code, counted),
    [stats, pack.meta.code, counted],
  )
  const scaffold = scaffoldForLevel(levelInfo.level)

  const effectiveFilters = useMemo(
    () => applyLevel(filters, levelInfo, focus),
    [applyLevel, filters, levelInfo, focus],
  )
  const available = useMemo(() => countSlots(pack, effectiveFilters), [pack, effectiveFilters])

  // Kept fresh every render so the session builder reads current values without
  // making its callbacks re-fire mid-drill.
  latest.current = { filters, stats, levelInfo, focus }

  const start = useCallback(() => {
    const next = buildSession(
      pack,
      applyLevel(latest.current.filters, latest.current.levelInfo, latest.current.focus),
      BATCH,
      latest.current.stats,
    )

    setItems(next)
    setIndex(0)
    setAnswer('')
    setLast(null)
    setHistory([])
    setRunning(true)
    setSecondsLeft(SPRINT_SECONDS)
    setStartedAt(Date.now())
    shownAt.current = performance.now()
    requestAnimationFrame(() => inputRef.current?.focus())
  }, [pack, applyLevel])

  const startFocused = useCallback(
    (paradigmId: ParadigmId) => {
      setFocus(paradigmId)
      latest.current = { ...latest.current, focus: paradigmId }
      start()
    },
    [start],
  )

  /**
   * Deep links: /drill?lang=fr&focus=<paradigm id>&mode=sprint — a link can
   * send a learner straight to one tense or mood. ?lang is
   * applied in App; this waits until the right language's pack has mounted,
   * then acts once.
   */
  const [params] = useSearchParams()
  const deepLinked = useRef(false)
  useEffect(() => {
    if (deepLinked.current) return
    const lang = params.get('lang')
    if (lang && lang !== pack.meta.code) return
    deepLinked.current = true
    const linkedMode = params.get('mode')
    if (linkedMode === 'sprint' || linkedMode === 'open') setMode(linkedMode)
    const linkedFocus = params.get('focus')
    if (linkedFocus && pack.meta.paradigms.some((p) => p.id === linkedFocus)) {
      startFocused(linkedFocus as ParadigmId)
    }
  }, [params, pack, startFocused])

  const finish = useCallback(
    (answered: Answered[]) => {
      setRunning(false)
      if (answered.length) {
        endSession({
          mode,
          language: pack.meta.code,
          startedAt,
          durationMs: Date.now() - startedAt,
          items: answered.length,
          correct: answered.filter((a) => a.result.verdict !== 'wrong').length,
        })
      }
    },
    [endSession, mode, pack.meta.code, startedAt],
  )

  // Sprint clock. Open mode has no session timer, only per-item timing.
  useEffect(() => {
    if (!running || mode !== 'sprint') return
    if (secondsLeft <= 0) {
      finish(history)
      return
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [running, mode, secondsLeft, history, finish])

  const current = items[index]

  const advance = useCallback(
    (answered: Answered) => {
      const nextHistory = [...history, answered]
      setHistory(nextHistory)
      setLast(answered)
      setAnswer('')

      if (index + 1 >= items.length) {
        // Top up rather than ending — running out mid-sprint would be arbitrary.
        const more = buildSession(
          pack,
          applyLevel(latest.current.filters, latest.current.levelInfo, latest.current.focus),
          BATCH,
          latest.current.stats,
        )
        if (more.length) {
          setItems((prev) => [...prev, ...more])
          setIndex(index + 1)
        } else {
          finish(nextHistory)
        }
      } else {
        setIndex(index + 1)
      }
      shownAt.current = performance.now()
    },
    [history, index, items.length, pack, applyLevel, finish],
  )

  const submit = useCallback(() => {
    if (!current || !running) return
    const ms = Math.round(performance.now() - shownAt.current)
    const result = grade(answer, current.accepted, pack.meta, settings.strictAccents)

    record({
      language: pack.meta.code,
      paradigmId: current.paradigmId,
      person: current.person,
      verdict: result.verdict,
      ms,
    })
    advance({ item: current, result, ms, answer })
  }, [current, running, answer, pack.meta, settings.strictAccents, record, advance])

  const skip = useCallback(() => {
    if (!current || !running) return
    const ms = Math.round(performance.now() - shownAt.current)
    record({
      language: pack.meta.code,
      paradigmId: current.paradigmId,
      person: current.person,
      verdict: 'wrong',
      ms,
    })
    advance({
      item: current,
      result: { verdict: 'wrong', expected: current.accepted[0], matched: null },
      ms,
      answer: '',
    })
  }, [current, running, pack.meta.code, record, advance])

  const paradigm = current && pack.meta.paradigms.find((p) => p.id === current.paradigmId)
  const person = current && pack.meta.persons.find((p) => p.id === current.person)

  if (!running) {
    return (
      <Setup
        pack={pack}
        mode={mode}
        setMode={setMode}
        filters={filters}
        setFilters={setFilters}
        showFilters={showFilters}
        setShowFilters={setShowFilters}
        available={available}
        history={history}
        onStart={start}
        levelInfo={levelInfo}
        counted={counted}
        focus={focus}
        setFocus={setFocus}
        onStartFocused={startFocused}
      />
    )
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '24px 24px 80px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
          fontSize: 13,
          color: 'var(--text-dim)',
        }}
      >
        <span>
          {history.length} answered
          {history.length > 0 && (
            <>
              {' · '}
              {Math.round(
                (history.filter((h) => h.result.verdict !== 'wrong').length / history.length) * 100,
              )}
              % right
            </>
          )}
        </span>
        {mode === 'sprint' ? (
          <span
            style={{
              fontVariantNumeric: 'tabular-nums',
              fontSize: 20,
              fontWeight: 600,
              color: secondsLeft <= 10 ? cellColor('imp.affirmative', theme, settings.palette) : 'var(--text)',
            }}
          >
            {secondsLeft}s
          </span>
        ) : (
          <Button size="sm" variant="ghost" onClick={() => finish(history)}>
            End session
          </Button>
        )}
      </div>

      <Card style={{ padding: '28px 28px 24px' }}>
        {paradigm && (
          <div style={{ marginBottom: 18 }}>
            <TenseBadge paradigm={paradigm} variant="soft" size="lg" native />
          </div>
        )}

        <div style={{ fontSize: 34, fontWeight: 600, lineHeight: 1.15 }}>
          {current?.verb.lemma}
        </div>
        <div style={{ color: 'var(--text-dim)', fontSize: 15, marginTop: 4 }}>
          {current?.verb.gloss}
        </div>

        <div style={{ marginTop: 18, marginBottom: 6, minHeight: 26 }}>
          {current?.person === NONFINITE ? (
            <span style={{ fontSize: 14, color: 'var(--text-dim)' }}>no person — give the form</span>
          ) : (
            <span style={{ fontSize: 20, fontWeight: 550 }}>{person?.label}</span>
          )}
        </div>

        <AccentInput
          language={pack.meta.code}
          dir={pack.meta.dir}
          value={answer}
          setValue={setAnswer}
          inputRef={inputRef}
          onSubmit={submit}
          onSkip={skip}
        />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 12,
            fontSize: 12,
            color: 'var(--text-dim)',
          }}
        >
          <span>Enter to answer · Esc to skip</span>
          <span>{available.toLocaleString()} forms in pool</span>
        </div>

        {paradigm && current && (
          <Scaffold
            paradigm={paradigm}
            avoidLemma={current.verb.lemma}
            scaffold={scaffold}
            person={current.person}
            personLabel={person?.label}
          />
        )}
      </Card>

      {/* Fixed-height slot: feedback must not shift the input under your fingers. */}
      <div style={{ minHeight: 118, marginTop: 16 }}>
        {last && <Feedback answered={last} pack={pack} />}
      </div>
    </div>
  )
}

/**
 * Your level, what it means, and specifically what is holding it back.
 *
 * The blocking list matters more than the number. Because the level is set by your
 * weakest paradigm, "why am I still on level 2" is a real question, and the answer
 * is always a short list of things you have been avoiding. At level 1 the more
 * useful thing is the opposite — what comes next — so that is what it leads with.
 */
function LevelCard({
  pack,
  info,
  onPractise,
}: {
  pack: LanguagePack
  info: LevelInfo
  onPractise: (id: ParadigmId) => void
}) {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)
  const [expanded, setExpanded] = useState(false)

  const paradigmById = useMemo(
    () => new Map(pack.meta.paradigms.map((p) => [p.id, p])),
    [pack],
  )

  const accent = cellColor('present.simple', theme, palette)
  const current = info.spec.staged
    ? info.unlocked.map((id) => paradigmById.get(id)).filter(Boolean)
    : []

  return (
    <Card style={{ padding: 22, marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 20, fontWeight: 650 }}>
          {pack.meta.name} · Level {info.level}
        </span>
        <span style={{ fontSize: 14, fontWeight: 550, color: accent }}>{info.spec.label}</span>
        <span style={{ fontSize: 13, color: 'var(--text-dim)', flexBasis: '100%', marginTop: 2 }}>
          {info.spec.blurb}
        </span>
      </div>

      {/* Level 1 leads with what is open and what is next, because the staged
          curriculum is the whole point of the level. */}
      {info.spec.staged && (
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 6, fontWeight: 500 }}>
            Open now
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
            {current.map((paradigm) => (
              <button
                key={paradigm!.id}
                onClick={() => onPractise(paradigm!.id)}
                title="practise only this"
                style={{ border: 'none', background: 'transparent', padding: 0 }}
              >
                <TenseBadge paradigm={paradigm!} size="sm" native />
              </button>
            ))}
          </div>

          {info.nextUnlock && (
            <div style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.6 }}>
              Next to unlock: <strong>{info.nextUnlock.native}</strong>, once every tense open now
              reaches {info.spec.target} correct.
            </div>
          )}
        </div>
      )}

      {info.target === null ? (
        <p style={{ fontSize: 13, color: 'var(--text-dim)', margin: '12px 0 0', lineHeight: 1.6 }}>
          Top level — every tense and mood is past {levelSpec(MAX_LEVEL - 1).target} correct answers.
        </p>
      ) : (
        <>
          <div
            style={{
              height: 8,
              borderRadius: 4,
              background: cellTint('present.simple', theme, palette),
              overflow: 'hidden',
              margin: '14px 0 8px',
            }}
          >
            <div
              style={{
                width: `${Math.round(info.progress * 100)}%`,
                height: '100%',
                background: accent,
                borderRadius: 4,
              }}
            />
          </div>

          <div style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.6 }}>
            Level {info.level + 1} needs <strong>{info.target} correct in every{' '}
            {info.spec.scope === 'tenses' ? 'tense' : 'tense and mood'}</strong>.{' '}
            {info.blocking.length === 0 ? (
              'All of them are there — the next answer promotes you.'
            ) : (
              <>
                {info.blocking.length} of {info.paradigms.length}{' '}
                {info.blocking.length === 1 ? 'is' : 'are'} short.{' '}
                <button
                  onClick={() => setExpanded(!expanded)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: accent,
                    fontWeight: 550,
                    textDecoration: 'underline',
                    fontSize: 13,
                  }}
                >
                  {expanded ? 'hide' : 'which ones?'}
                </button>
              </>
            )}
          </div>

          {expanded && (
            <div
              style={{
                marginTop: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                maxHeight: 260,
                overflowY: 'auto',
              }}
            >
              {info.blocking.map((row) => {
                const paradigm = paradigmById.get(row.paradigmId)
                if (!paradigm) return null
                return (
                  <div
                    key={row.paradigmId}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}
                  >
                    <button
                      onClick={() => onPractise(row.paradigmId)}
                      title="practise only this"
                      style={{ border: 'none', background: 'transparent', padding: 0 }}
                    >
                      <TenseBadge paradigm={paradigm} size="sm" native />
                    </button>
                    <span
                      style={{
                        marginLeft: 'auto',
                        color: 'var(--text-dim)',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {row.correct} / {row.target}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </Card>
  )
}

function Feedback({ answered, pack }: { answered: Answered; pack: LanguagePack }) {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)
  const { result, item, ms } = answered

  const paradigm = pack.meta.paradigms.find((p) => p.id === item.paradigmId)
  const tone =
    result.verdict === 'correct'
      ? cellColor('present.simple', theme, palette)
      : result.verdict === 'almost'
        ? cellColor('cond.simple', theme, palette)
        : cellColor('imp.affirmative', theme, palette)

  const label =
    result.verdict === 'correct' ? '✓ correct' : result.verdict === 'almost' ? '~ almost' : '✗ not quite'

  const gaps = result.verdict === 'almost' ? accentGaps(answered.answer, result.expected) : []

  return (
    <Card style={{ padding: '14px 18px', borderColor: tone }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <strong style={{ color: tone, fontSize: 14 }}>{label}</strong>
        <span style={{ fontSize: 12, color: 'var(--text-dim)', fontVariantNumeric: 'tabular-nums' }}>
          {(ms / 1000).toFixed(1)}s
        </span>
      </div>

      <div style={{ fontSize: 19, marginTop: 6, fontWeight: 550 }}>
        {result.verdict === 'almost' ? (
          // Highlight exactly the character whose accent was dropped, rather than
          // just saying "accents" and leaving you to hunt for it.
          <span>
            {[...result.expected].map((ch, i) => (
              <span
                key={i}
                style={
                  gaps.includes(i)
                    ? { color: tone, textDecoration: 'underline', textUnderlineOffset: 3 }
                    : undefined
                }
              >
                {ch}
              </span>
            ))}
          </span>
        ) : (
          <span>{item.accepted[0]}</span>
        )}

        {item.accepted.length > 1 && (
          <span style={{ fontSize: 14, color: 'var(--text-dim)', fontWeight: 400 }}>
            {'  also: '}
            {item.accepted.slice(1, 4).join(', ')}
          </span>
        )}
      </div>

      {result.verdict === 'wrong' && (
        <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 6, lineHeight: 1.5 }}>
          {answered.answer ? <>you wrote “{answered.answer}”. </> : <>skipped. </>}
          {paradigm?.formation}
        </div>
      )}
    </Card>
  )
}

function Setup({
  pack,
  mode,
  setMode,
  filters,
  setFilters,
  showFilters,
  setShowFilters,
  available,
  history,
  onStart,
  levelInfo,
  counted,
  focus,
  setFocus,
  onStartFocused,
}: {
  pack: LanguagePack
  mode: Mode
  setMode: (m: Mode) => void
  filters: SessionFilters
  setFilters: (f: SessionFilters) => void
  showFilters: boolean
  setShowFilters: (b: boolean) => void
  available: number
  history: Answered[]
  onStart: () => void
  levelInfo: LevelInfo
  counted: Paradigm[]
  focus: ParadigmId | null
  setFocus: (id: ParadigmId | null) => void
  onStartFocused: (id: ParadigmId) => void
}) {
  const correct = history.filter((h) => h.result.verdict !== 'wrong').length
  const times = history.filter((h) => h.result.verdict !== 'wrong').map((h) => h.ms)
  const medianMs = times.length
    ? [...times].sort((a, b) => a - b)[Math.floor(times.length / 2)]
    : null

  const missed = history.filter((h) => h.result.verdict === 'wrong')

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '32px 24px 80px' }}>
      {history.length > 0 && (
        <Card style={{ padding: 22, marginBottom: 24 }}>
          <h2 style={{ margin: '0 0 16px', fontSize: 17, fontWeight: 600 }}>Session complete</h2>
          <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
            <Stat label="Answered" value={history.length} />
            <Stat
              label="Accuracy"
              value={`${Math.round((correct / history.length) * 100)}%`}
              sub={`${correct} of ${history.length}`}
            />
            <Stat
              label="Median time"
              value={medianMs ? `${(medianMs / 1000).toFixed(1)}s` : '—'}
              sub="correct answers only"
            />
          </div>

          {missed.length > 0 && (
            <div style={{ marginTop: 18, borderTop: '1px solid var(--border)', paddingTop: 14 }}>
              <div style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 8, fontWeight: 500 }}>
                Missed
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {missed.slice(0, 8).map((m, i) => {
                  const paradigm = pack.meta.paradigms.find((p) => p.id === m.item.paradigmId)
                  return (
                    <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}>
                      {paradigm && <TenseBadge paradigm={paradigm} size="sm" />}
                      <span style={{ fontWeight: 550 }}>{m.item.accepted[0]}</span>
                      <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>
                        {m.item.verb.lemma}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </Card>
      )}

      <LevelCard pack={pack} info={levelInfo} onPractise={onStartFocused} />

      <Card style={{ padding: 22 }}>
        <h1 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 650 }}>Conjugation drill</h1>
        <p style={{ color: 'var(--text-dim)', margin: '0 0 20px', fontSize: 14, lineHeight: 1.6 }}>
          You get a verb, a tense and a subject. Type the form. Accents are forgiven but shown,
          so the diacritics don't quietly rot.
        </p>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 18 }}>
          <SegmentedControl
            value={mode}
            onChange={setMode}
            options={[
              { value: 'open', label: 'Open practice' },
              { value: 'sprint', label: `${SPRINT_SECONDS}s sprint` },
            ]}
          />
          <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>
            {mode === 'sprint'
              ? 'As many as you can, against the clock.'
              : 'No clock, but each answer is still timed.'}
          </span>
        </div>

        {focus && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              marginBottom: 14,
              fontSize: 13,
              color: 'var(--text-dim)',
            }}
          >
            <span>Focused on</span>
            {(() => {
              const p = pack.meta.paradigms.find((x) => x.id === focus)
              return p ? <TenseBadge paradigm={p} size="sm" native /> : null
            })()}
            <Button size="sm" variant="ghost" onClick={() => setFocus(null)}>
              practise everything instead
            </Button>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <Button variant="primary" onClick={onStart} disabled={available === 0}>
            Start
          </Button>
          <Button variant="ghost" onClick={() => setShowFilters(!showFilters)}>
            {showFilters ? 'Hide' : 'Choose'} tenses &amp; verbs
          </Button>
          <span style={{ fontSize: 13, color: 'var(--text-dim)', marginLeft: 'auto' }}>
            {available.toLocaleString()} forms selected
          </span>
        </div>

        {available === 0 && (
          <p style={{ color: 'var(--text-dim)', fontSize: 13, marginTop: 12 }}>
            Nothing matches those filters — widen the selection below.
          </p>
        )}
      </Card>

      <div style={{ marginTop: 16 }}>
        <FocusPicker pack={pack} info={levelInfo} counted={counted} onPick={onStartFocused} />
      </div>

      {showFilters && (
        <div style={{ marginTop: 16 }}>
          <DrillFilters pack={pack} filters={filters} onChange={setFilters} />
        </div>
      )}
    </div>
  )
}
