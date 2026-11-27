/**
 * The coloured label for a paradigm — the one component that turns the whole
 * colour system into something you can look at.
 *
 * It always shows the code alongside the colour. That is not decoration: with
 * seven hue families in play, colour alone is not a channel everyone can read,
 * and the code is what keeps the system usable in greyscale, under
 * red/green colour blindness, and for two swatches that are deliberately close
 * (a derived neighbour and its parent).
 */

import { useTheme } from '../theme/useTheme'
import { useSettings } from '../state/settings'
import { cellColor, cellInk, cellTint, resolveCell } from '../theme/resolveColor'
import type { Paradigm } from '../languages/types'

type Props = {
  paradigm: Paradigm
  /** 'solid' fills the chip; 'soft' tints it; 'text' colours only the label. */
  variant?: 'solid' | 'soft' | 'text'
  size?: 'sm' | 'md' | 'lg'
  /** Show the native name instead of the English one. */
  native?: boolean
  showCode?: boolean
  className?: string
}

const SIZES = {
  sm: { padding: '2px 7px', fontSize: 12, gap: 5, radius: 5 },
  md: { padding: '4px 10px', fontSize: 14, gap: 6, radius: 6 },
  lg: { padding: '7px 14px', fontSize: 16, gap: 8, radius: 8 },
}

export function TenseBadge({
  paradigm,
  variant = 'soft',
  size = 'md',
  native = false,
  showCode = true,
  className,
}: Props) {
  const theme = useTheme()
  const palette = useSettings((s) => s.palette)

  const colour = cellColor(paradigm.cell, theme, palette)
  const resolved = resolveCell(paradigm.cell)
  const s = SIZES[size]

  const style =
    variant === 'solid'
      ? { background: colour, color: cellInk(paradigm.cell, theme), border: '1px solid transparent' }
      : variant === 'soft'
        ? {
            background: cellTint(paradigm.cell, theme, palette),
            color: colour,
            border: `1px solid ${colour}`,
          }
        : { color: colour, border: '1px solid transparent' }

  return (
    <span
      className={className}
      style={{
        ...style,
        display: 'inline-flex',
        alignItems: 'center',
        gap: s.gap,
        padding: variant === 'text' ? 0 : s.padding,
        fontSize: s.fontSize,
        borderRadius: s.radius,
        fontWeight: 550,
        lineHeight: 1.35,
        whiteSpace: 'nowrap',
      }}
      title={resolved.base.gloss}
    >
      {showCode && (
        <span
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: '0.82em',
            letterSpacing: '0.02em',
            opacity: variant === 'solid' ? 0.85 : 0.75,
          }}
        >
          {resolved.base.code}
          {/* A derived neighbour is marked, so a near-identical shade is never a puzzle. */}
          {resolved.derived && '~'}
        </span>
      )}
      <span>{native ? paradigm.native : paradigm.en}</span>
    </span>
  )
}
