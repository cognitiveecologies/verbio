/**
 * The irregular-verb drill.
 *
 * Levels run one tense at a time. You get a verb, a tense, which of its three
 * forms is wanted — statement, negative or question — and a person, and type it.
 * A level is passed once every verb has been answered correctly in every form and
 * every person, twice; the grid on each level shows exactly which are still short.
 *
 * Polarity is shown as plain labelled chips, never as a colour. The colour system
 * spends its hues on tense and mood only (theme/families.ts), so the badge on the
 * card keeps its tense colour and "negative" or "question" has to be read.
 */

import { useCallback, useMemo, useRef, useState, type RefObject } from 'react'
import { useSettings } from '../state/settings'
import { useIrregulars } from '../state/irregulars'
import { useTheme } from '../theme/useTheme'
import { cellColor, cellTint } from '../theme/resolveColor'
import { TenseBadge } from '../components/TenseBadge'
import { Button, Card, Empty, Stat } from '../components/ui'
import { AccentInput } from '../drill/AccentInput'
import { accentGaps, grade, type Grade } from '../drill/normalizeAnswer'
import { usePack } from '../languages/usePack'
import {
  POLARITIES,
  type IrregularSet,
  type LanguagePack,
  type Paradigm,
  type Polarity,
} from '../languages/types'
import {
  REQUIRED_CORRECT,
  answersFor,
  buildLevels,
  levelProgress,
  levelStatuses,
  pickNext,
  type Cell,
  type Level,
  type LevelStatus,
  type Tallies,
} from './model'

const NO_TALLIES: Tallies = {}

const POLARITY_LABEL: Record<Polarity, string> = {
  statement: 'Statement',
  negative: 'Negative',
  question: 'Question',
}

type Answered = { cell: Cell; result: Grade; ms: number; answer: string }

type Session = {
  level: Level
  /** The level was already passed when this began: revision, so it never "completes". */
  reviewing: boolean
  /** Null once the level has just been passed. */
  current: Cell | null
  completed: boolean
  history: Answered[]
}

export function IrregularsView() {
  const language = useSettings((s) => s.language)
  const pack = usePack(language)

  if (!pack) return <Empty>Loading…</Empty>
  if (!pack.irregulars) {
    return <Empty>There is no irregular-verb drill for {pack.meta.name} yet.</Empty>
  }
  return <Irregulars key={language} pack={pack} set={pack.irregulars} />
}

function Irregulars({ pack, set }: { pack: LanguagePack; set: IrregularSet }) {
  const strictAccents = useSettings((s) => s.strictAccents)
  const tallies = useIrregulars((s) => s.cells[pack.meta.code]) ?? NO_TALLIES
  const record = useIrregulars((s) => s.record)

  const personIds = useMemo(
    () => pack.meta.persons.filter((p) => !p.variant).map((p) => p.id),
    [pack],
  )
  const levels = useMemo(() => buildLevels(set, personIds), [set, personIds])
  const statuses = useMemo(() => levelStatuses(levels, tallies), [levels, tallies])

  const [session, setSession] = useState<Session | null>(null)
  /** The last session's answers, shown on the level list after it ends. */
  const [lastHistory, setLastHistory] = useState<Answered[]>([])
  const [answer, setAnswer] = useState('')
  const [last, setLast] = useState<Answered | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)
  const shownAt = useRef(0)

  const begin = useCallback(
    (level: Level, reviewing: boolean) => {
      const fresh = useIrregulars.getState().cells[pack.meta.code] ?? NO_TALLIES
      setSession({
        level,
        reviewing,
        current: pickNext(level, fresh, null),
        completed: false,
        history: [],
      })
      setAnswer('')
      setLast(null)
      setLastHistory([])
      shownAt.current = performance.now()
      requestAnimationFrame(() => inputRef.current?.focus())
    },
    [pack.meta.code],
  )

  const end = useCallback(() => {
    if (session) setLastHistory(session.history)
    setSession(null)
    setLast(null)
    setAnswer('')
  }, [session])

  const settle = useCallback(
    (result: Grade, typed: string) => {
      if (!session?.current) return
      const cell = session.current
      const ms = Math.round(performance.now() - shownAt.current)
      record(pack.meta.code, cell.key, result.verdict !== 'wrong')

      // Read back what was just stored, not the stale render-time tallies — the
      // answer that completes a level has to be able to see itself.
      const fresh = useIrregulars.getState().cells[pack.meta.code] ?? NO_TALLIES
      const answered: Answered = { cell, result, ms, answer: typed }
      const completed = !session.reviewing && levelProgress(session.level, fresh).passed

      setLast(answered)
      setAnswer('')
      setSession({
        ...session,
        history: [...session.history, answered],
        completed,
        current: completed ? null : pickNext(session.level, fresh, cell.key),
      })
      shownAt.current = performance.now()
    },
    [session, record, pack.meta.code],
  )

  const submit = useCallback(() => {
    if (!session?.current) return
    const cell = session.current
    settle(grade(answer, answersFor(cell), pack.meta, strictAccents), answer)
  }, [session, answer, pack.meta, strictAccents, settle])

  const skip = useCallback(() => {
    if (!session?.current) return
    const cell = session.current
    settle({ verdict: 'wrong', expected: answersFor(cell)[0], matched: null }, '')
  }, [session, settle])

  if (!session) {
    return (
      <LevelList
        pack={pack}
        statuses={statuses}
        tallies={tallies}
        history={lastHistory}
        onStart={(status) => begin(status.level, status.status === 'passed')}
      />
    )
  }

  const nextLevel = levels[session.level.number]
  const nextOpen = nextLevel
    ? statuses.find((s) => s.level.number === nextLevel.number)?.status === 'open'
    : false

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '24px 24px 80px' }}>
      <SessionHeader
        session={session}
        progress={levelProgress(session.level, tallies)}
        onEnd={end}
      />

      {session.completed ? (
        <CompletedCard
          level={session.level}
          nextLevel={nextOpen ? nextLevel : null}
          onNext={() => nextLevel && begin(nextLevel, false)}
          onBack={end}
        />
      ) : (
        session.current && (
          <DrillCard
            pack={pack}
            cell={session.current}
            right={tallies[session.current.key]?.right ?? 0}
            answer={answer}
            setAnswer={setAnswer}
            inputRef={inputRef}
            onSubmit={submit}
            onSkip={skip}
          />
        )
      )}

      {/* Fixed-height slot: feedback must not shift the input under your fingers. */}
      <div style={{ minHeight: 150, marginTop: 16 }}>
        {last && <Feedback answered={last} pack={pack} />}
      </div>
    </div>
  )
}

// ---- Level list -----------------------------------------------------------

function LevelList({
  pack,
  statuses,
  tallies,
  history,
  onStart,
}: {
  pack: LanguagePack
  statuses: LevelStatus[]
  tallies: Tallies
  history: Answered[]
  onStart: (status: LevelStatus) => void
}) {
  // The level you are working on is open by default; the rest are one click away.
  const current = statuses.find((s) => s.status === 'open')?.level.number

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '32px 24px 80px' }}>
      <h1 style={{ fontSize: 24, fontWeight: 650, margin: '0 0 6px' }}>Irregular verbs</h1>
      <p style={{ color: 'var(--text-dim)', margin: '0 0 22px', fontSize: 14, lineHeight: 1.6 }}>
        The eleven irregular verbs, one tense at a time, each as a statement, a negative and a
        question, in every person. Pass a level by getting{' '}
        <strong>every verb right in every form and person {REQUIRED_CORRECT === 2 ? 'twice' : `${REQUIRED_CORRECT} times`}</strong>{' '}
        — then the next tense opens. Type the whole form, pronoun included.
      </p>

      {history.length > 0 && <SessionSummary history={history} />}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {statuses.map((status) => (
          <LevelRow
            key={status.level.spec.id}
            pack={pack}
            status={status}
            tallies={tallies}
            startOpen={status.level.number === current}
            onStart={() => onStart(status)}
          />
        ))}
      </div>
    </div>
  )
}

function LevelRow({
  pack,
  status,
  tallies,
  startOpen,
  onStart,
}: {
  pack: LanguagePack
  status: LevelStatus
  tallies: Tallies
  startOpen: boolean
  onStart: () => void
}) {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)
  const [expanded, setExpanded] = useState(startOpen)

  const { level } = status
  const locked = status.status === 'locked'
  const accent = cellColor('present.simple', theme, palette)
  const paradigms = level.spec.paradigmIds
    .map((id) => pack.meta.paradigms.find((p) => p.id === id))
    .filter((p): p is Paradigm => !!p)

  return (
    <Card style={{ padding: 20, opacity: locked ? 0.62 : 1 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 18, fontWeight: 650 }}>
          Level {level.number} · {level.spec.label}
        </span>
        <StatusChip status={status.status} />
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
          {paradigms.map((p) => (
            <TenseBadge key={p.id} paradigm={p} size="sm" native />
          ))}
        </span>
      </div>
      <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 4 }}>{level.spec.blurb}</div>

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
            width: `${Math.round((status.banked / status.needed) * 100)}%`,
            height: '100%',
            background: accent,
            borderRadius: 4,
          }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>
          {locked ? (
            <>Pass level {level.number - 1} to open this one.</>
          ) : (
            <>
              <strong>{status.mastered}</strong> of {status.total} forms done · {status.banked} of{' '}
              {status.needed} answers
            </>
          )}
        </span>
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          {!locked && (
            <Button size="sm" variant="ghost" onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Hide forms' : 'Show forms'}
            </Button>
          )}
          <Button
            size="sm"
            variant="primary"
            disabled={locked}
            onClick={onStart}
          >
            {status.status === 'passed'
              ? 'Practise again'
              : status.banked > 0
                ? 'Continue'
                : 'Start'}
          </Button>
        </span>
      </div>

      {expanded && !locked && <FormGrid pack={pack} level={level} tallies={tallies} />}
    </Card>
  )
}

function StatusChip({ status }: { status: LevelStatus['status'] }) {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)
  const colour =
    status === 'passed'
      ? cellColor('present.simple', theme, palette)
      : status === 'open'
        ? cellColor('cond.simple', theme, palette)
        : 'var(--text-dim)'
  const label = status === 'passed' ? '✓ passed' : status === 'open' ? 'in progress' : 'locked'
  return (
    <span style={{ fontSize: 12.5, fontWeight: 600, color: colour }}>{label}</span>
  )
}

/**
 * Every verb × form × person on a level, with the two answers each needs as two
 * dots. Verbs are blocks of three rows (statement, negative, question); persons are
 * the columns, so a gap — "I never get the muid forms" — shows up as a column.
 */
function FormGrid({
  pack,
  level,
  tallies,
}: {
  pack: LanguagePack
  level: Level
  tallies: Tallies
}) {
  // A level can hold a second tense for a few verbs (the present level carries
  // bí's habitual). Only those blocks need saying which tense they are.
  const primary = level.spec.paradigmIds[0]

  const persons = useMemo(() => {
    const present = new Set(level.cells.map((c) => c.person))
    return pack.meta.persons.filter((p) => present.has(p.id))
  }, [level, pack])

  const blocks = useMemo(() => {
    const seen = new Map<string, { lemma: string; sub?: string; cells: Map<string, Cell> }>()
    for (const cell of level.cells) {
      const key = `${cell.paradigmId}|${cell.lemma}`
      let block = seen.get(key)
      if (!block) {
        block = {
          lemma: cell.lemma,
          sub:
            cell.paradigmId === primary
              ? undefined
              : pack.meta.paradigms.find((p) => p.id === cell.paradigmId)?.en,
          cells: new Map(),
        }
        seen.set(key, block)
      }
      block.cells.set(`${cell.polarity}|${cell.person}`, cell)
    }
    return [...seen.entries()]
  }, [level, primary, pack])

  const heading: React.CSSProperties = {
    fontWeight: 500,
    padding: '2px 6px 6px 0',
    position: 'sticky',
    top: 0,
    background: 'var(--surface)',
    textAlign: 'left',
  }

  return (
    <div
      style={{
        marginTop: 16,
        borderTop: '1px solid var(--border)',
        paddingTop: 12,
        maxHeight: 460,
        overflow: 'auto',
      }}
    >
      <table style={{ borderCollapse: 'collapse', fontSize: 13, minWidth: '100%' }}>
        <thead>
          <tr style={{ color: 'var(--text-dim)', fontSize: 12 }}>
            <th style={heading}>Verb</th>
            <th style={heading} />
            {persons.map((p) => (
              <th key={p.id} style={heading} title={p.label}>
                {p.short ?? p.label.split(' / ')[0]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {blocks.map(([key, block]) =>
            POLARITIES.map((polarity, i) => (
              <tr
                key={`${key}|${polarity}`}
                style={i === 0 ? { borderTop: '1px solid var(--border)' } : undefined}
              >
                {i === 0 && (
                  <td
                    rowSpan={POLARITIES.length}
                    style={{ padding: '5px 10px 5px 0', verticalAlign: 'top', fontWeight: 550, width: 96 }}
                  >
                    {block.lemma}
                    {block.sub && (
                      <div style={{ color: 'var(--text-dim)', fontWeight: 400, fontSize: 11.5 }}>
                        {block.sub}
                      </div>
                    )}
                  </td>
                )}
                <td style={{ padding: '3px 10px 3px 0', color: 'var(--text-dim)', fontSize: 12 }}>
                  {POLARITY_LABEL[polarity].toLowerCase()}
                </td>
                {persons.map((p) => {
                  const cell = block.cells.get(`${polarity}|${p.id}`)
                  return (
                    <td key={p.id} style={{ padding: '3px 6px 3px 0' }}>
                      {cell && <Dots right={tallies[cell.key]?.right ?? 0} size={8} />}
                    </td>
                  )
                })}
              </tr>
            )),
          )}
        </tbody>
      </table>
    </div>
  )
}

/** REQUIRED_CORRECT small circles, filled for each correct answer so far. */
function Dots({ right, size = 11 }: { right: number; size?: number }) {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)
  const colour = cellColor('present.simple', theme, palette)
  return (
    <span
      style={{ display: 'inline-flex', gap: size > 9 ? 4 : 3 }}
      role="img"
      aria-label={`${Math.min(right, REQUIRED_CORRECT)} of ${REQUIRED_CORRECT} correct`}
    >
      {Array.from({ length: REQUIRED_CORRECT }, (_, i) => (
        <span
          key={i}
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            boxSizing: 'border-box',
            border: `1.5px solid ${i < right ? colour : 'var(--border)'}`,
            background: i < right ? colour : 'transparent',
          }}
        />
      ))}
    </span>
  )
}

function SessionSummary({ history }: { history: Answered[] }) {
  const right = history.filter((h) => h.result.verdict !== 'wrong').length
  const missed = history.filter((h) => h.result.verdict === 'wrong')

  return (
    <Card style={{ padding: 20, marginBottom: 18 }}>
      <h2 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 600 }}>Session complete</h2>
      <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
        <Stat label="Answered" value={history.length} />
        <Stat
          label="Accuracy"
          value={`${Math.round((right / history.length) * 100)}%`}
          sub={`${right} of ${history.length}`}
        />
      </div>

      {missed.length > 0 && (
        <div style={{ marginTop: 16, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <div style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 8, fontWeight: 500 }}>
            Missed
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {missed.slice(0, 8).map((m, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'baseline', fontSize: 14 }}>
                <span style={{ fontWeight: 550 }}>{answersFor(m.cell)[0]}</span>
                <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>
                  {m.cell.lemma} · {POLARITY_LABEL[m.cell.polarity].toLowerCase()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}

// ---- Session --------------------------------------------------------------

function SessionHeader({
  session,
  progress,
  onEnd,
}: {
  session: Session
  progress: ReturnType<typeof levelProgress>
  onEnd: () => void
}) {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)
  const right = session.history.filter((h) => h.result.verdict !== 'wrong').length

  return (
    <div style={{ marginBottom: 20 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 13,
          color: 'var(--text-dim)',
        }}
      >
        <span>
          Level {session.level.number} · {session.level.spec.label}
          {session.reviewing && ' · revision'}
          {session.history.length > 0 && (
            <> · {Math.round((right / session.history.length) * 100)}% right this session</>
          )}
        </span>
        <Button size="sm" variant="ghost" onClick={onEnd}>
          End session
        </Button>
      </div>
      <div
        style={{
          height: 6,
          borderRadius: 3,
          background: cellTint('present.simple', theme, palette),
          overflow: 'hidden',
          margin: '10px 0 6px',
        }}
      >
        <div
          style={{
            width: `${Math.round((progress.banked / progress.needed) * 100)}%`,
            height: '100%',
            background: cellColor('present.simple', theme, palette),
            borderRadius: 3,
          }}
        />
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>
        {progress.mastered} of {progress.total} forms done
      </div>
    </div>
  )
}

function DrillCard({
  pack,
  cell,
  right,
  answer,
  setAnswer,
  inputRef,
  onSubmit,
  onSkip,
}: {
  pack: LanguagePack
  cell: Cell
  right: number
  answer: string
  setAnswer: (update: (previous: string) => string) => void
  inputRef: RefObject<HTMLInputElement | null>
  onSubmit: () => void
  onSkip: () => void
}) {
  const paradigm = pack.meta.paradigms.find((p) => p.id === cell.paradigmId)
  const person = pack.meta.persons.find((p) => p.id === cell.person)

  return (
    <Card style={{ padding: '28px 28px 24px' }}>
      {paradigm && (
        <div style={{ marginBottom: 18 }}>
          <TenseBadge paradigm={paradigm} variant="soft" size="lg" native />
        </div>
      )}

      <div style={{ fontSize: 34, fontWeight: 600, lineHeight: 1.15 }}>{cell.lemma}</div>
      <div style={{ color: 'var(--text-dim)', fontSize: 15, marginTop: 4 }}>{cell.gloss}</div>

      <div
        style={{
          marginTop: 18,
          marginBottom: 10,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        {POLARITIES.map((p) => (
          <span
            key={p}
            aria-current={p === cell.polarity}
            style={{
              padding: '4px 11px',
              borderRadius: 7,
              fontSize: 14,
              fontWeight: p === cell.polarity ? 650 : 500,
              color: p === cell.polarity ? 'var(--bg)' : 'var(--text-dim)',
              background: p === cell.polarity ? 'var(--text)' : 'transparent',
              border: `1px solid ${p === cell.polarity ? 'var(--text)' : 'var(--border)'}`,
            }}
          >
            {POLARITY_LABEL[p]}
          </span>
        ))}
        <span
          style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--text-dim)' }}
          title={`Needs ${REQUIRED_CORRECT} correct answers`}
        >
          this form <Dots right={right} />
        </span>
      </div>

      <div style={{ fontSize: 22, fontWeight: 550, marginBottom: 14, minHeight: 30 }}>
        {person?.label}
      </div>

      <AccentInput
        language={pack.meta.code}
        dir={pack.meta.dir}
        value={answer}
        setValue={setAnswer}
        inputRef={inputRef}
        onSubmit={onSubmit}
        onSkip={onSkip}
        placeholder="the whole form…"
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
        <span>pronoun included, or the single-word form</span>
      </div>
    </Card>
  )
}

function CompletedCard({
  level,
  nextLevel,
  onNext,
  onBack,
}: {
  level: Level
  nextLevel: Level | null
  onNext: () => void
  onBack: () => void
}) {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)
  const colour = cellColor('present.simple', theme, palette)

  return (
    <Card style={{ padding: '28px', borderColor: colour }}>
      <div style={{ fontSize: 13, fontWeight: 650, color: colour }}>✓ LEVEL PASSED</div>
      <div style={{ fontSize: 26, fontWeight: 650, margin: '6px 0 8px' }}>
        {level.spec.label}
      </div>
      <p style={{ margin: '0 0 20px', fontSize: 14, lineHeight: 1.6, color: 'var(--text-dim)' }}>
        Every verb, in every form, right {REQUIRED_CORRECT === 2 ? 'twice' : `${REQUIRED_CORRECT} times`}.
        {nextLevel ? ` ${nextLevel.spec.label} is open.` : ' That is every tense.'}
      </p>
      <div style={{ display: 'flex', gap: 10 }}>
        {nextLevel && (
          <Button variant="primary" onClick={onNext}>
            Start level {nextLevel.number} · {nextLevel.spec.label}
          </Button>
        )}
        <Button variant={nextLevel ? 'default' : 'primary'} onClick={onBack}>
          Back to levels
        </Button>
      </div>
    </Card>
  )
}

function Feedback({ answered, pack }: { answered: Answered; pack: LanguagePack }) {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)
  const { result, cell, ms } = answered
  const forms = answersFor(cell)
  const personLabel = pack.meta.persons.find((p) => p.id === cell.person)?.label ?? cell.person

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
          {cell.lemma} · {POLARITY_LABEL[cell.polarity].toLowerCase()} · {personLabel} · {(ms / 1000).toFixed(1)}s
        </span>
      </div>

      <div style={{ fontSize: 19, marginTop: 6, fontWeight: 550 }}>
        {result.verdict === 'almost' ? (
          // Point at exactly the accent that was dropped.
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
          <span>{forms[0]}</span>
        )}
        {forms.length > 1 && (
          <span style={{ fontSize: 14, color: 'var(--text-dim)', fontWeight: 400 }}>
            {'  also: '}
            {forms.slice(1, 4).join(', ')}
          </span>
        )}
      </div>

      {result.verdict === 'wrong' && (
        <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 6 }}>
          {answered.answer ? <>you wrote “{answered.answer}”.</> : <>skipped.</>}
        </div>
      )}

      {/* The whole row, so the contrast the drill is about — statement against
          negative against question — is in front of you every time. */}
      <div
        style={{
          display: 'flex',
          gap: 18,
          flexWrap: 'wrap',
          marginTop: 10,
          paddingTop: 10,
          borderTop: '1px solid var(--border)',
          fontSize: 13,
          color: 'var(--text-dim)',
        }}
      >
        {POLARITIES.map((p) => (
          <span key={p} style={p === cell.polarity ? { color: 'var(--text)', fontWeight: 600 } : undefined}>
            {cell.forms[p][cell.person][0]}
          </span>
        ))}
      </div>
    </Card>
  )
}
