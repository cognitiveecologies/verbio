import { useRef, useState } from 'react'
import { useSettings } from '../state/settings'
import { useProgress } from '../state/progress'
import { useIrregulars } from '../state/irregulars'
import { LANGUAGE_METAS } from '../languages/registry'
import { Button, Card, SegmentedControl, Toggle } from '../components/ui'
import { TAM_CELLS } from '../theme/tam-registry'
import { swatch } from '../theme/families'
import { useTheme } from '../theme/useTheme'

export function SettingsView() {
  const settings = useSettings()
  const progress = useProgress()
  const irregulars = useIrregulars()
  const theme = useTheme()
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<string | null>(null)

  const exportData = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            version: 1,
            exportedAt: new Date().toISOString(),
            stats: progress.stats,
            confusion: progress.confusion,
            sessions: progress.sessions,
            irregulars: irregulars.cells,
          },
          null,
          2,
        ),
      ],
      { type: 'application/json' },
    )
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `verbio-progress-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importData = async (file: File) => {
    try {
      const data = JSON.parse(await file.text())
      progress.importAll(data)
      irregulars.importAll(data.irregulars)
      setMessage('Progress imported.')
    } catch {
      setMessage('That file could not be read as a Verbio export.')
    }
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '32px 24px 80px' }}>
      <h1 style={{ fontSize: 24, fontWeight: 650, margin: '0 0 24px' }}>Settings</h1>

      <Card style={{ padding: 22, marginBottom: 18 }}>
        <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 12px' }}>Language</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {LANGUAGE_METAS.map((meta) => (
            <Button
              key={meta.code}
              variant={settings.language === meta.code ? 'primary' : 'default'}
              onClick={() => settings.set('language', meta.code)}
            >
              {meta.nativeName}
            </Button>
          ))}
        </div>
      </Card>

      <Card style={{ padding: 22, marginBottom: 18 }}>
        <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 12px' }}>Appearance</h2>

        <Row label="Theme">
          <SegmentedControl
            value={settings.theme}
            onChange={(v) => settings.set('theme', v)}
            options={[
              { value: 'system', label: 'System' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
        </Row>

        <Row label="Palette">
          <SegmentedControl
            value={settings.palette}
            onChange={(v) => settings.set('palette', v)}
            options={[
              { value: 'default', label: 'Default' },
              { value: 'wide', label: 'Wide separation' },
            ]}
          />
        </Row>

        <p style={{ fontSize: 12.5, color: 'var(--text-dim)', margin: '4px 0 12px', lineHeight: 1.6 }}>
          The wide-separation palette moves the conditional off amber to teal and the imperative
          off red to orange-brown, so the seven families stay distinguishable with red/green
          colour vision deficiency. Both palettes use the same codes and the same step ramp.
        </p>

        {/* Preview of every family at once, so switching palettes is a decision
            you can make by looking rather than by guessing. */}
        <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap', marginBottom: 14 }}>
          {TAM_CELLS.map((cell) => (
            <span
              key={cell.id}
              title={`${cell.code} — ${cell.label}`}
              style={{
                width: 26,
                height: 26,
                borderRadius: 5,
                background: swatch(cell.family, cell.step, theme, settings.palette),
              }}
            />
          ))}
        </div>

        <Toggle
          checked={settings.showCodes}
          onChange={(v) => settings.set('showCodes', v)}
          label="Show tense codes inline"
          hint="Adds the small monospace code (PRF, SBJ-I …) beside coloured verbs in passages."
        />
      </Card>

      <Card style={{ padding: 22, marginBottom: 18 }}>
        <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 6px' }}>Drilling</h2>
        <Toggle
          checked={settings.strictAccents}
          onChange={(v) => settings.set('strictAccents', v)}
          label="Strict accents"
          hint="Off: a missing accent counts as correct but is flagged and shown. On: it's simply wrong."
        />
        <Toggle
          checked={settings.includeVariants}
          onChange={(v) => settings.set('includeVariants', v)}
          label="Include regional persons"
          hint="Spanish vos and vosotros. Off by default so sessions stay focused on the forms you use."
        />
        <Toggle
          checked={settings.includeArchaic}
          onChange={(v) => settings.set('includeArchaic', v)}
          label="Include literary forms"
          hint="French passé simple and subjonctif imparfait. Worth reading, rarely worth drilling."
        />
      </Card>

      <Card style={{ padding: 22 }}>
        <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 6px' }}>Your data</h2>
        <p style={{ fontSize: 13, color: 'var(--text-dim)', margin: '0 0 14px', lineHeight: 1.6 }}>
          Progress lives in this browser's local storage, which is not durable — clearing site
          data will erase it. Export if you care about keeping it.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button onClick={exportData}>Export progress</Button>
          <Button onClick={() => fileRef.current?.click()}>Import</Button>
          <Button
            variant="ghost"
            onClick={() => {
              if (confirm('Erase all recorded progress? This cannot be undone.')) {
                progress.reset()
                irregulars.reset()
                setMessage('Progress cleared.')
              }
            }}
          >
            Reset progress
          </Button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) importData(file)
            e.target.value = ''
          }}
        />
        {message && (
          <p style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 12 }}>{message}</p>
        )}
      </Card>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        padding: '8px 0',
        flexWrap: 'wrap',
      }}
    >
      <span style={{ fontWeight: 500, fontSize: 14 }}>{label}</span>
      {children}
    </div>
  )
}
