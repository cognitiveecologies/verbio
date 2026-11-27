/**
 * The answer box shared by both drills.
 *
 * Holds a vowel to get its accented form (see holdAccent.ts for which languages
 * and characters), Enter submits, Escape skips. It lives in one place because the
 * mechanics are fiddly — the hold timers, the caret restored after a programmatic
 * insert, French stepping through several diacritics while a key is down — and a
 * second copy would drift from the first.
 *
 * The parent owns the text and passes its setter, not just a callback: inserting
 * an accent fires from a timer, off React's event flow, and has to merge into
 * whatever has been typed by then. A functional update does that; a value captured
 * when the key went down would not.
 */

import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { holdAccentFor, holdCycleFor } from './holdAccent'
import type { LanguageCode } from '../languages/types'

/** How long a vowel key has to stay down before it commits as its held (accented) form. */
const HOLD_MS = 350
/** French only: how often a held vowel steps to the next diacritic in its cycle. */
const CYCLE_MS = 220

export function AccentInput({
  language,
  dir,
  value,
  setValue,
  inputRef,
  onSubmit,
  onSkip,
  placeholder = 'type the form…',
}: {
  language: LanguageCode
  dir: 'ltr' | 'rtl'
  value: string
  setValue: (update: (previous: string) => string) => void
  inputRef: RefObject<HTMLInputElement | null>
  onSubmit: () => void
  onSkip: () => void
  placeholder?: string
}) {
  const hold = useRef<{
    key: string
    timer: ReturnType<typeof setTimeout>
    fired: boolean
    /** French cycle state: the candidates and which one is live right now. */
    cycle?: string[]
    cycleIndex?: number
    cycleInterval?: ReturnType<typeof setInterval>
  } | null>(null)
  /** The diacritic a held French vowel would commit to right now, or null when idle. */
  const [cycleHint, setCycleHint] = useState<string | null>(null)

  // Where the caret should land after the next commit. Set by insertAtCursor,
  // consumed by the layout effect below — a ref rather than requestAnimationFrame
  // because insertAtCursor can fire from a setTimeout (the hold timer), off the
  // React event flow, where rAF has no reliable ordering against React's commit.
  const pendingCaret = useRef<number | null>(null)

  /** Replaces the input's current selection with `char`, cursor landing after it. */
  const insertAtCursor = useCallback(
    (char: string) => {
      const el = inputRef.current
      const start = el?.selectionStart ?? null
      const end = el?.selectionEnd ?? null
      setValue((prev) => {
        const s = start ?? prev.length
        const e = end ?? prev.length
        return prev.slice(0, s) + char + prev.slice(e)
      })
      pendingCaret.current = (start ?? 0) + char.length
    },
    [inputRef, setValue],
  )

  useLayoutEffect(() => {
    if (pendingCaret.current == null) return
    const pos = pendingCaret.current
    pendingCaret.current = null
    inputRef.current?.setSelectionRange(pos, pos)
  }, [value, inputRef])

  const clearHold = useCallback(() => {
    if (!hold.current) return
    clearTimeout(hold.current.timer)
    if (hold.current.cycleInterval) clearInterval(hold.current.cycleInterval)
    hold.current = null
    setCycleHint(null)
  }, [])

  return (
    // Enter is handled on the input rather than left to a form's implicit
    // submission, which is conditional on details of the form's contents and is
    // not something the app's primary keystroke should depend on.
    <div style={{ position: 'relative' }}>
      {cycleHint && (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            top: -34,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--text)',
            color: 'var(--bg)',
            borderRadius: 8,
            padding: '4px 12px',
            fontSize: 20,
            fontWeight: 600,
            lineHeight: 1.3,
            pointerEvents: 'none',
          }}
        >
          {cycleHint}
        </div>
      )}
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(() => e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            onSubmit()
            return
          }
          if (e.key === 'Escape') {
            e.preventDefault()
            onSkip()
            return
          }

          // Hold a vowel key past HOLD_MS to get an accented form instead of
          // the bare letter — see holdAccent.ts for which languages and
          // characters this applies to, and for the two mechanics: a single
          // committed accent (Spanish, Irish) vs. cycling through several
          // while held (French).
          if (e.metaKey || e.ctrlKey || e.altKey) return

          const accented = holdAccentFor(language, e.key)
          if (accented) {
            e.preventDefault()
            if (e.repeat) return
            hold.current = {
              key: e.key,
              fired: false,
              timer: setTimeout(() => {
                if (hold.current?.key !== e.key) return
                hold.current.fired = true
                insertAtCursor(accented)
              }, HOLD_MS),
            }
            return
          }

          const cycle = holdCycleFor(language, e.key)
          if (cycle) {
            e.preventDefault()
            if (e.repeat) return
            hold.current = {
              key: e.key,
              fired: false,
              cycle,
              cycleIndex: 0,
              timer: setTimeout(() => {
                if (hold.current?.key !== e.key) return
                hold.current.fired = true
                hold.current.cycleIndex = 1 % cycle.length
                setCycleHint(cycle[hold.current.cycleIndex])
                hold.current.cycleInterval = setInterval(() => {
                  if (!hold.current) return
                  hold.current.cycleIndex = ((hold.current.cycleIndex ?? 0) + 1) % cycle.length
                  setCycleHint(cycle[hold.current.cycleIndex])
                }, CYCLE_MS)
              }, HOLD_MS),
            }
          }
        }}
        onKeyUp={(e) => {
          if (hold.current?.key !== e.key) return
          const { fired, cycle, cycleIndex } = hold.current
          clearHold()
          if (!fired) {
            insertAtCursor(e.key)
          } else if (cycle && cycleIndex != null) {
            insertAtCursor(cycle[cycleIndex])
          }
        }}
        onBlur={() => {
          if (!hold.current) return
          const { key, fired, cycle, cycleIndex } = hold.current
          clearHold()
          if (!fired) {
            insertAtCursor(key)
          } else if (cycle && cycleIndex != null) {
            insertAtCursor(cycle[cycleIndex])
          }
        }}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        dir={dir}
        placeholder={placeholder}
        style={{
          width: '100%',
          padding: '14px 16px',
          fontSize: 24,
          fontWeight: 500,
          background: 'var(--surface-2)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          boxSizing: 'border-box',
        }}
      />
    </div>
  )
}
