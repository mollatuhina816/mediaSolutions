'use client'

import { Button } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import React, { useRef, useState } from 'react'

import type { ImportResult } from '../lib/importProjects'

const LOST = 'The connection was lost. Import the same file again; projects already added are skipped.'

export const ProjectImport = () => {
  const input = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<ImportResult | null>(null)

  const send = async (file?: File) => {
    if (!file) return
    setBusy(true)
    setError('')
    setResult(null)
    const response = await fetch('/api/projects/import', {
      body: file, credentials: 'include', headers: { 'Content-Type': 'text/csv' }, method: 'POST',
    }).catch(() => null)
    const data = await response?.json().catch(() => null)
    if (response?.ok && data) {
      setResult(data as ImportResult)
      router.refresh()
    } else setError(data?.error ?? LOST)
    setBusy(false)
    // Lets the same file be chosen again after it is corrected.
    if (input.current) input.current.value = ''
  }

  return (
    <>
      <input accept=".csv,text/csv" aria-label="CSV file of projects" hidden onChange={(e) => void send(e.target.files?.[0])} ref={input} type="file" />
      <Button buttonStyle="secondary" disabled={busy} margin={false} onClick={() => input.current?.click()} size="small">
        {busy ? 'Importing…' : 'Import CSV'}
      </Button>
      <Button buttonStyle="secondary" el="anchor" margin={false} size="small" url="/api/projects/import-template.csv">
        Download template
      </Button>
      <div aria-live="polite" className="project-tools-result">
        {error && <p className="project-tools-error">{error}</p>}
        {result && (
          <>
            <p>
              Added {result.added.length}, skipped {result.skipped.length}, failed {result.failed.length}.
              {result.added.length > 0 && ' New projects are drafts. Add a cover to each one, then publish it.'}
            </p>
            {(['failed', 'skipped'] as const).map((kind) => result[kind].length > 0 && (
              <details key={kind} open={kind === 'failed'}>
                <summary>{kind === 'failed' ? 'Failed rows' : 'Skipped rows'}</summary>
                <ul>
                  {result[kind].map((row) => <li key={row.line}>Line {row.line}, {row.title}: {row.reason}</li>)}
                </ul>
              </details>
            ))}
          </>
        )}
      </div>
    </>
  )
}
