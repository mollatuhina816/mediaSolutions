'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Script from 'next/script'
import { useActionState, useEffect, useRef, useState } from 'react'

import { SERVICE_OPTIONS } from '@/content/serviceOptions'

import { type EnquiryState, sendEnquiry } from './enquiryAction'

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void
    gtag?: (...args: unknown[]) => void
    turnstile?: { remove: (id: string) => void; render: (el: HTMLElement, options: object) => string; reset: (id: string) => void }
  }
}

export const EnquiryForm = ({ service = '', turnstileKey }: { service?: string; turnstileKey?: string }) => {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(sendEnquiry, {})
  const [chosen, setChosen] = useState(service)
  const [ready, setReady] = useState(false)
  const pathname = usePathname()
  const result = useRef<HTMLDivElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const check = useRef<HTMLDivElement>(null)
  const widget = useRef<string>(undefined)
  const { errors = {}, values = {} } = state

  useEffect(() => {
    if (!turnstileKey || !ready || !check.current || state.sent) return
    if (widget.current) window.turnstile?.reset(widget.current)
    else widget.current = window.turnstile?.render(check.current, { sitekey: turnstileKey, theme: 'light' })
  }, [ready, state, turnstileKey])

  useEffect(() => {
    if (state.sent) {
      result.current?.focus()
      window.fbq?.('track', 'Lead')
      window.gtag?.('event', 'generate_lead')
    } else if (state.errors) {
      const first = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]') ?? result.current
      first?.focus()
    }
  }, [state])

  if (state.sent) {
    return (
      <div className="rounded-2xl border border-gold/50 bg-gold-soft/70 p-8 outline-none" ref={result} role="status" tabIndex={-1}>
        <h3>Your enquiry is with us</h3>
        <p className="mt-3 text-soft">We will reply using the details you gave.</p>
      </div>
    )
  }

  const field = (name: keyof NonNullable<EnquiryState['errors']>, extra?: string) => ({
    'aria-describedby': errors[name] || extra ? `${name}-note` : undefined,
    'aria-invalid': Boolean(errors[name] || extra) || undefined,
    className: 'field mt-1.5',
    defaultValue: values[name] ?? '',
    id: `enquiry-${name}`,
    name,
  })
  const note = (name: keyof NonNullable<EnquiryState['errors']>, extra?: string) =>
    (errors[name] || extra) && (
      <p className="mt-1.5 text-base font-medium text-[#a01226]" id={`${name}-note`}>
        {errors[name] ?? extra}
      </p>
    )
  const label = 'block font-semibold'

  return (
    <form action={action} className="grid gap-5 sm:grid-cols-2" noValidate ref={form}>
      {turnstileKey && (
        <Script onReady={() => setReady(true)} src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" />
      )}
      <input name="source" type="hidden" value={pathname} />
      <div aria-hidden="true" className="absolute left-[-9999px]">
        <label>
          Leave this empty
          <input autoComplete="off" name="website" tabIndex={-1} type="text" />
        </label>
      </div>
      <div className="sm:col-span-2">
        <label className={label} htmlFor="enquiry-name">Your name</label>
        <input {...field('name')} autoComplete="name" />
        {note('name')}
      </div>
      <div>
        <label className={label} htmlFor="enquiry-phone">Phone or WhatsApp</label>
        <input {...field('phone', errors.contact)} autoComplete="tel" type="tel" />
        {note('phone', errors.contact)}
      </div>
      <div>
        <label className={label} htmlFor="enquiry-email">Email</label>
        <input {...field('email')} autoComplete="email" type="email" />
        {note('email')}
      </div>
      <div className={chosen === 'studio' ? '' : 'sm:col-span-2'}>
        <label className={label} htmlFor="enquiry-service">What do you need?</label>
        <select className="field mt-1.5" id="enquiry-service" name="service" onChange={(e) => setChosen(e.target.value)} value={chosen}>
          <option value="">Not sure yet</option>
          {SERVICE_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>
      {chosen === 'studio' && (
        <div>
          <label className={label} htmlFor="enquiry-preferredDate">Preferred date, if you have one</label>
          <input {...field('preferredDate')} type="date" />
          {note('preferredDate')}
        </div>
      )}
      <div className="sm:col-span-2">
        <label className={label} htmlFor="enquiry-message">Your project</label>
        <textarea {...field('message')} rows={5} />
        {note('message')}
      </div>
      <div className="sm:col-span-2" ref={check} />
      <div className="grid gap-4 sm:col-span-2">
        {errors.form && (
          <div className="font-medium text-[#a01226] outline-none" ref={result} role="alert" tabIndex={-1}>
            {errors.form}
          </div>
        )}
        <button className="btn btn-main justify-self-start disabled:opacity-60" disabled={pending} type="submit">
          {pending ? 'Sending…' : 'Send enquiry'}
        </button>
        <p className="text-base text-soft">
          We use these details only to reply to you. See our <Link className="link" href="/privacy">privacy notice</Link>.
        </p>
      </div>
    </form>
  )
}
