'use client'

import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'

const COOKIE = 'ams-code'

/**
 * The sign-in form belongs to Payload and sends only an email and password. The code travels in a
 * cookie that lasts five minutes and goes only to the account routes.
 */
const write = (value: string) => {
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${COOKIE}=${encodeURIComponent(value)}; Path=/api/users; SameSite=Strict; Max-Age=${value ? 300 : 0}${secure}`
}

export const TwoStepCode = () => {
  const [code, setCode] = useState('')
  const [open, setOpen] = useState(false)
  useEffect(() => () => write(''), [])
  // Most accounts have two-step sign-in off, so the box stays out of the way until asked for.
  if (!open) {
    return (
      <button className="two-step-open" onClick={() => setOpen(true)} type="button">
        I use a two-step code
      </button>
    )
  }
  return (
    <div className="field-type text two-step-code">
      <label className="field-label" htmlFor="two-step-code">
        Two-step code
      </label>
      <input
        autoComplete="one-time-code"
        autoFocus
        id="two-step-code"
        maxLength={24}
        onChange={(event) => {
          setCode(event.target.value)
          write(event.target.value.trim())
        }}
        type="text"
        value={code}
      />
    </div>
  )
}

/** The password reset screen has no slot for extra fields, so the box sits above it. */
export const TwoStepOnReset = ({ children }: { children?: React.ReactNode }) => {
  const resetting = usePathname()?.startsWith('/admin/reset/')
  return (
    <>
      {resetting && (
        <div className="two-step-reset">
          <TwoStepCode />
        </div>
      )}
      {children}
    </>
  )
}
