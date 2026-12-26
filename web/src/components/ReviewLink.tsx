'use client'

import { Button, useDocumentInfo } from '@payloadcms/ui'
import React, { useCallback, useEffect, useState } from 'react'

type Link = { enabled?: boolean; url: null | string }

export const ReviewLink = () => {
  const { id } = useDocumentInfo()
  const [link, setLink] = useState<Link | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const call = useCallback(
    async (action?: string) => {
      const response = await fetch(`/api/projects/${id}/review-link`, {
        credentials: 'include',
        ...(action && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }) }),
      }).catch(() => null)
      const data = await response?.json().catch(() => null)
      return response?.ok ? { link: data as Link } : { error: (data?.error as string) ?? 'That did not work. Try again.' }
    },
    [id],
  )

  useEffect(() => {
    if (!id) return
    let current = true
    void call().then((result) => {
      if (!current) return
      if (result.link) setLink(result.link)
      else setMessage(result.error!)
    })
    return () => {
      current = false
    }
  }, [call, id])

  const change = async (action: string, done: string) => {
    setBusy(true)
    const result = await call(action)
    if (result.link) setLink(result.link)
    setMessage(result.error ?? done)
    setBusy(false)
  }

  const regenerate = () => {
    if (link?.url && !window.confirm('Make a new link? The current link stops working straight away.')) return
    void change('regenerate', 'New link ready.')
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link!.url!)
      setMessage('Copied.')
    } catch {
      setMessage('Could not copy. Select the link and copy it yourself.')
    }
  }

  return (
    <div className="field-type review-link">
      <label className="field-label" htmlFor="review-link">Client review link</label>
      {!id ? (
        <p>Save the project to get its link.</p>
      ) : (
        link && (
          <>
            {link.url && <input id="review-link" onFocus={(e) => e.target.select()} readOnly type="text" value={link.url} />}
            <p>
              {!link.url ? 'No link yet.' : link.enabled ? 'On. Send it to the client only.' : 'Off. Visitors see a message that the link is turned off.'}
            </p>
            <div className="review-link-buttons">
              {link.url && <Button buttonStyle="secondary" disabled={busy} margin={false} onClick={copy} size="small">Copy</Button>}
              <Button buttonStyle="secondary" disabled={busy} margin={false} onClick={regenerate} size="small">{link.url ? 'Regenerate' : 'Create link'}</Button>
              {link.url && (
                <Button buttonStyle="secondary" disabled={busy} margin={false} onClick={() => change(link.enabled ? 'disable' : 'enable', link.enabled ? 'Link turned off.' : 'Link turned on.')} size="small">
                  {link.enabled ? 'Disable' : 'Enable'}
                </Button>
              )}
            </div>
          </>
        )
      )}
      <p aria-live="polite">{message}</p>
    </div>
  )
}
