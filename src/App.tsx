import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useTheme } from './theme/useTheme'
import { useSettings } from './state/settings'
import { LANGUAGE_METAS } from './languages/registry'
import { DrillView } from './drill/DrillView'
import { IdentifyView } from './identify/IdentifyView'
import { IrregularsView } from './irregulars/IrregularsView'
import { ColorKeyView } from './colorkey/ColorKeyView'
import { StatsView } from './progress/StatsView'
import { SettingsView } from './settings/SettingsView'
import { useEffect } from 'react'

const NAV = [
  { to: '/drill', label: 'Drill' },
  { to: '/identify', label: 'Identify' },
  // Only languages whose pack ships an irregular-verb set (see LanguageMeta).
  { to: '/irregulars', label: 'Irregulars', needsIrregulars: true },
  { to: '/key', label: 'Colour key' },
  { to: '/progress', label: 'Progress' },
  { to: '/settings', label: 'Settings' },
]

export default function App() {
  // Called here so the <html data-theme> attribute is set once, at the root.
  useTheme()
  const language = useSettings((s) => s.language)
  const setSetting = useSettings((s) => s.set)
  const location = useLocation()
  const hasIrregulars = LANGUAGE_METAS.find((m) => m.code === language)?.irregularDrill === true
  // ?lang=fr — a link straight into one language.
  const linkedLanguage = new URLSearchParams(location.search).get('lang')
  useEffect(() => {
    if (linkedLanguage && LANGUAGE_METAS.some((m) => m.code === linkedLanguage)) {
      setSetting('language', linkedLanguage)
    }
  }, [linkedLanguage, setSetting])

  return (
    <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          background: 'color-mix(in oklab, var(--bg) 88%, transparent)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: '0 auto',
            padding: '10px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: '-0.01em' }}>Verbio</span>

          <nav style={{ display: 'flex', gap: 2 }}>
            {NAV.filter((item) => !item.needsIrregulars || hasIrregulars).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                style={({ isActive }) => ({
                  padding: '6px 11px',
                  borderRadius: 7,
                  fontSize: 14,
                  fontWeight: 500,
                  textDecoration: 'none',
                  color: isActive ? 'var(--text)' : 'var(--text-dim)',
                  background: isActive ? 'var(--surface-2)' : 'transparent',
                })}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Language lives in the header rather than in settings: switching it is
              part of using the app, not configuring it. */}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 2 }}>
            {LANGUAGE_METAS.map((meta) => (
              <button
                key={meta.code}
                onClick={() => setSetting('language', meta.code)}
                aria-pressed={language === meta.code}
                title={meta.name}
                style={{
                  padding: '5px 10px',
                  borderRadius: 7,
                  fontSize: 13,
                  fontWeight: 600,
                  border: '1px solid',
                  borderColor: language === meta.code ? 'var(--accent)' : 'transparent',
                  background: language === meta.code ? 'var(--surface-2)' : 'transparent',
                  color: language === meta.code ? 'var(--text)' : 'var(--text-dim)',
                }}
              >
                {meta.code.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Navigate to="/drill" replace />} />
          <Route path="/drill" element={<DrillView />} />
          <Route path="/identify" element={<IdentifyView />} />
          <Route path="/irregulars" element={<IrregularsView />} />
          <Route path="/key" element={<ColorKeyView />} />
          <Route path="/progress" element={<StatsView />} />
          <Route path="/settings" element={<SettingsView />} />
          <Route path="*" element={<Navigate to="/drill" replace />} />
        </Routes>
      </main>
    </div>
  )
}
