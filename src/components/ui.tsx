/** Small shared primitives, kept in one place so views stay about behaviour. */

import type { CSSProperties, ReactNode } from 'react'

export function Card({
  children,
  style,
  className,
}: {
  children: ReactNode
  style?: CSSProperties
  className?: string
}) {
  return (
    <div
      className={className}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        boxShadow: 'var(--shadow)',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

export function Button({
  children,
  onClick,
  variant = 'default',
  size = 'md',
  disabled,
  type = 'button',
  style,
  title,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'default' | 'primary' | 'ghost'
  size?: 'sm' | 'md'
  disabled?: boolean
  type?: 'button' | 'submit'
  style?: CSSProperties
  title?: string
}) {
  const palette =
    variant === 'primary'
      ? { background: 'var(--accent)', color: 'var(--bg)', border: '1px solid transparent' }
      : variant === 'ghost'
        ? { background: 'transparent', color: 'var(--text-dim)', border: '1px solid transparent' }
        : { background: 'var(--surface-2)', color: 'var(--text)', border: '1px solid var(--border)' }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      style={{
        ...palette,
        padding: size === 'sm' ? '5px 10px' : '8px 14px',
        fontSize: size === 'sm' ? 13 : 14,
        fontWeight: 550,
        borderRadius: 8,
        opacity: disabled ? 0.45 : 1,
        transition: 'opacity 120ms, background 120ms',
        ...style,
      }}
    >
      {children}
    </button>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
  hint?: string
}) {
  return (
    <label
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        padding: '8px 0',
        cursor: 'pointer',
      }}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ marginTop: 3, accentColor: 'var(--accent)', width: 16, height: 16 }}
      />
      <span>
        <span style={{ fontWeight: 500 }}>{label}</span>
        {hint && (
          <span style={{ display: 'block', fontSize: 13, color: 'var(--text-dim)', marginTop: 2 }}>
            {hint}
          </span>
        )}
      </span>
    </label>
  )
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (next: T) => void
}) {
  return (
    <div
      style={{
        display: 'inline-flex',
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
        borderRadius: 9,
        padding: 2,
        gap: 2,
      }}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            style={{
              padding: '5px 12px',
              fontSize: 13,
              fontWeight: 550,
              borderRadius: 7,
              border: 'none',
              background: active ? 'var(--surface)' : 'transparent',
              color: active ? 'var(--text)' : 'var(--text-dim)',
              boxShadow: active ? 'var(--shadow)' : 'none',
            }}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <div>
      <div style={{ fontSize: 12, color: 'var(--text-dim)', fontWeight: 500 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.2, marginTop: 2 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{sub}</div>}
    </div>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        padding: '48px 24px',
        textAlign: 'center',
        color: 'var(--text-dim)',
        fontSize: 14,
        lineHeight: 1.6,
      }}
    >
      {children}
    </div>
  )
}
