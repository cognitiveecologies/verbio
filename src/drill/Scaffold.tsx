/**
 * The level-driven hint under a drill card.
 *
 * Level 1 gets the rule and a worked example, level 2 the example alone, level 3
 * nothing at all. The example is always built on a *different* verb than the one
 * on the card — it shows you the shape of the conjugation without handing you the
 * answer, which is the whole reason it's an example rather than a conjugation table.
 *
 * When the card asks for a slot that is built unlike the rest of its row (Irish
 * saorbhriathar), the slot's own rule and example are shown too — the ordinary
 * example would show the shape of a form the card isn't asking for.
 */

import { cellColor, cellTint } from '../theme/resolveColor'
import { useTheme } from '../theme/useTheme'
import { useSettings } from '../state/settings'
import { exampleFor } from '../languages/hints'
import type { Paradigm, PersonId } from '../languages/types'
import type { Scaffold as ScaffoldLevel } from '../state/levels'

export function Scaffold({
  paradigm,
  avoidLemma,
  scaffold,
  person,
  personLabel,
}: {
  paradigm: Paradigm
  avoidLemma: string
  scaffold: ScaffoldLevel
  person?: PersonId
  /** The slot's name as the language writes it, to label its rule. */
  personLabel?: string
}) {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)

  if (scaffold === 'none') return null

  const personHint = person ? paradigm.personHints?.[person] : undefined
  const example = exampleFor(paradigm, avoidLemma, person)
  const showRule = scaffold === 'rule+example' && paradigm.rule
  const showPersonRule = scaffold === 'rule+example' && personHint?.rule
  if (!showRule && !showPersonRule && !example) return null

  const colour = cellColor(paradigm.cell, theme, palette)

  return (
    <div
      style={{
        marginTop: 14,
        padding: '12px 16px',
        borderRadius: 10,
        background: cellTint(paradigm.cell, theme, palette),
        borderLeft: `3px solid ${colour}`,
      }}
    >
      {showRule && (
        <div
          style={{
            fontSize: 13.5,
            lineHeight: 1.55,
            marginBottom: showPersonRule || example ? 10 : 0,
          }}
        >
          {paradigm.rule}
        </div>
      )}

      {showPersonRule && (
        <div style={{ fontSize: 13.5, lineHeight: 1.55, marginBottom: example ? 10 : 0 }}>
          {personLabel && <strong style={{ fontWeight: 650 }}>{personLabel}: </strong>}
          {personHint.rule}
        </div>
      )}

      {example && (
        <div>
          <div style={{ fontSize: 16, lineHeight: 1.5 }}>
            <Highlighted text={example.text} form={example.form} colour={colour} />
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--text-dim)', marginTop: 3 }}>
            {example.en}
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Renders the sentence with the conjugated form picked out in the tense's own
 * colour, so the eye lands on the form rather than on the sentence.
 */
function Highlighted({
  text,
  form,
  colour,
}: {
  text: string
  form: string
  colour: string
}) {
  const at = text.indexOf(form)
  if (at === -1) return <>{text}</>

  return (
    <>
      {text.slice(0, at)}
      <strong style={{ color: colour, fontWeight: 650 }}>{form}</strong>
      {text.slice(at + form.length)}
    </>
  )
}
