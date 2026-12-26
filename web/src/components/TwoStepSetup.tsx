'use client'

import { Button, useAuth, useDocumentInfo, useFormFields } from '@payloadcms/ui'
import React, { useState } from 'react'

type Setup = { qr: string; secret: string }

export const TwoStepSetup = () => {
  const { user } = useAuth()
  const { id } = useDocumentInfo()
  const saved = useFormFields(([fields]) => Boolean(fields.twoStepEnabled?.value))
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [setup, setSetup] = useState<null | Setup>(null)
  const [recovery, setRecovery] = useState<null | string[]>(null)
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')
  const on = enabled ?? saved
  const own = String(user?.id) === String(id)

  if (!id || (!own && (user as { role?: string } | null)?.role !== 'admin')) return null

  const call = async (action: string, body: object = {}) => {
    setMessage('')
    const response = await fetch(`/api/users/two-step/${action}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).catch(() => null)
    const data = await response?.json().catch(() => null)
    if (response?.ok) return data
    setMessage(data?.error ?? 'That did not work. Try again.')
    return null
  }

  const codeField = (
    <div className="field-type text">
      <label className="field-label" htmlFor="setup-code">
        Code from the app
      </label>
      <input id="setup-code" autoComplete="one-time-code" onChange={(e) => setCode(e.target.value)} type="text" value={code} />
    </div>
  )

  return (
    <div className="two-step-setup">
      <h3>Two-step sign-in</h3>
      {recovery ? (
        <>
          <p>
            It is on. Save these recovery codes somewhere safe. Each works once if you lose your phone, and they are not
            shown again.
          </p>
          <pre>{recovery.join('\n')}</pre>
        </>
      ) : on ? (
        <>
          <p>{own ? 'On. You need a code from your phone each time you sign in.' : 'On for this account.'}</p>
          {own && codeField}
          <Button
            buttonStyle="secondary"
            onClick={async () => {
              if (await call('disable', own ? { code } : { id })) {
                setEnabled(false)
                setCode('')
              }
            }}
          >
            Turn off
          </Button>
        </>
      ) : !own ? (
        <p>Off. The account owner can turn it on from their own account page.</p>
      ) : setup ? (
        <>
          <p>Scan this with an authenticator app such as Google Authenticator, then type the code it shows.</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="QR code for your authenticator app" height={200} src={setup.qr} width={200} />
          <p>
            Cannot scan it? Enter this key: <code>{setup.secret}</code>
          </p>
          {codeField}
          <Button
            onClick={async () => {
              const data = await call('enable', { code })
              if (data) {
                setRecovery(data.recovery)
                setEnabled(true)
                setSetup(null)
                setCode('')
              }
            }}
          >
            Turn on
          </Button>
        </>
      ) : (
        <>
          <p>Off. Add a code from your phone to your password, so a stolen password is not enough.</p>
          <Button buttonStyle="secondary" onClick={async () => setSetup(await call('setup'))}>
            Set up
          </Button>
        </>
      )}
      <p aria-live="polite">{message}</p>
    </div>
  )
}
