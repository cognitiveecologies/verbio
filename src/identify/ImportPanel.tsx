/**
 * Paste-your-own-text panel for identification mode.
 *
 * Tagging happens locally against the pack's own conjugation tables (see
 * ../languages/textImport.ts) — there's no network call and nothing leaves the
 * device, so this works offline like the rest of the app.
 */

import { useState } from 'react'
import { Button, Card } from '../components/ui'
import { buildImportedText, type ImportStats } from '../languages/textImport'
import type { LanguagePack, TaggedText } from '../languages/types'

export function ImportPanel({
  pack,
  onImported,
}: {
  pack: LanguagePack
  onImported: (entry: { text: TaggedText; stats: ImportStats }) => void
}) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  const submit = () => {
    const trimmed = body.trim()
    if (!trimmed) return
    onImported(buildImportedText(pack, title, trimmed))
  }

  return (
    <Card style={{ padding: 18, marginBottom: 20 }}>
      <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.5 }}>
        Paste something in {pack.meta.name} — an article, a message, anything you're actually
        reading. Verbs this pack knows the conjugations for get underlined automatically; the
        rest of the text is left alone.
      </p>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title (optional)"
        style={{
          display: 'block',
          width: '100%',
          marginBottom: 8,
          padding: '8px 10px',
          fontSize: 13.5,
          borderRadius: 8,
          border: '1px solid var(--border)',
          background: 'var(--bg)',
          color: 'var(--text)',
        }}
      />

      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Paste your text here…"
        rows={8}
        dir={pack.meta.dir}
        style={{
          display: 'block',
          width: '100%',
          padding: '10px 12px',
          fontSize: 14,
          lineHeight: 1.6,
          borderRadius: 8,
          border: '1px solid var(--border)',
          background: 'var(--bg)',
          color: 'var(--text)',
          resize: 'vertical',
          font: 'inherit',
        }}
      />

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
        <Button variant="primary" onClick={submit} disabled={!body.trim()}>
          Tag verbs
        </Button>
      </div>
    </Card>
  )
}
