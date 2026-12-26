'use client'

import Link from 'next/link'
import Script from 'next/script'
import { type FormEvent, useEffect, useRef, useState } from 'react'

import { DEFAULT_COMPANY, PHOTO_MAX_BYTES, PHOTO_TYPES, photoType, REVIEW_LIMITS } from '@/content/reviewRules'
import type { ReviewErrors } from '@/endpoints/reviewSubmit'

type Reply = { direct?: boolean; errors?: ReviewErrors; key?: string; sent?: boolean; url?: string }

const FAILED: Reply = { errors: { form: 'We could not send that. Check your connection and try again.' } }

const post = async (path: string, body: BodyInit, headers?: HeadersInit): Promise<Reply> => {
  const response = await fetch(`/api/testimonials/${path}`, { body, headers, method: 'POST' }).catch(() => null)
  const data = (await response?.json().catch(() => null)) as null | Reply
  return data && (response!.ok || data.errors) ? data : FAILED
}

/** Sends the photo to storage where that is set up. Without it (local work) the photo goes with the form. */
const sendPhoto = async (form: FormData, file: File, token: string): Promise<ReviewErrors | undefined> => {
  const type = photoType(file)
  const ticket = await post('review-photo', JSON.stringify({ size: file.size, token, type }), { 'Content-Type': 'application/json' })
  if (ticket.errors) return ticket.errors
  if (!ticket.direct || !ticket.url || !ticket.key) return
  const stored = await fetch(ticket.url, { body: file, headers: { 'Content-Type': type }, method: 'PUT' }).catch(() => null)
  if (!stored?.ok) return { photo: 'The photo could not be uploaded. Check your connection and try again.' }
  form.delete('photo')
  form.set('photoKey', ticket.key)
}

export const ReviewForm = ({ token, turnstileKey }: { token: string; turnstileKey?: string }) => {
  const [errors, setErrors] = useState<ReviewErrors>({})
  const [sent, setSent] = useState(false)
  const [pending, setPending] = useState(false)
  const [length, setLength] = useState(0)
  const [ready, setReady] = useState(false)
  const result = useRef<HTMLDivElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const check = useRef<HTMLDivElement>(null)
  const widget = useRef<string>(undefined)

  useEffect(() => {
    if (!turnstileKey || !ready || !check.current || sent) return
    if (widget.current) window.turnstile?.reset(widget.current)
    else widget.current = window.turnstile?.render(check.current, { sitekey: turnstileKey, theme: 'light' })
  }, [errors, ready, sent, turnstileKey])

  useEffect(() => {
    if (sent) result.current?.focus()
    else if (Object.keys(errors).length) (form.current?.querySelector<HTMLElement>('[aria-invalid="true"]') ?? result.current)?.focus()
  }, [errors, sent])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending) return
    const data = new FormData(event.currentTarget)
    data.set('token', token)
    const read = (key: string) => String(data.get(key) ?? '').trim()
    const file = data.get('photo') as File
    const found: ReviewErrors = {}
    if (read('name').length < 2) found.name = 'Enter your full name.'
    if (!file?.size) found.photo = 'Add a photo of yourself.'
    else if (file.size > PHOTO_MAX_BYTES) found.photo = 'The photo is larger than 10 MB. Choose a smaller one.'
    else if (!PHOTO_TYPES.includes(photoType(file))) found.photo = 'Choose a JPG, PNG, WebP or HEIC photo.'
    if (read('role').length < 2) found.role = 'Enter your designation, such as Founder.'
    if (read('quote').length < REVIEW_LIMITS.quoteMin) found.quote = `Write at least ${REVIEW_LIMITS.quoteMin} characters.`
    if (read('consent') !== 'yes') found.consent = 'Tick this box so that we may publish your review.'
    if (Object.keys(found).length) return setErrors(found)

    setPending(true)
    const problem = await sendPhoto(data, file, token)
    const reply: Reply = problem ? { errors: problem } : await post('review', data)
    setPending(false)
    if (reply.sent) setSent(true)
    else setErrors(reply.errors ?? FAILED.errors!)
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-gold/50 bg-gold-soft/70 p-8 outline-none" ref={result} role="status" tabIndex={-1}>
        <h2 className="text-[1.375rem]!">Thank you for your review</h2>
        <p className="mt-3 text-soft">We will read it and then add it to the website.</p>
      </div>
    )
  }

  const props = (name: keyof ReviewErrors, hint = false) => ({
    'aria-describedby': [hint && `${name}-hint`, errors[name] && `${name}-note`].filter(Boolean).join(' ') || undefined,
    'aria-invalid': Boolean(errors[name]) || undefined,
    id: `review-${name}`,
    name,
  })
  const field = (name: keyof ReviewErrors, hint = false) => ({ ...props(name, hint), className: 'field mt-1.5' })
  const note = (name: keyof ReviewErrors) =>
    errors[name] && <p className="mt-1.5 text-base font-medium text-[#a01226]" id={`${name}-note`}>{errors[name]}</p>
  const label = 'block font-semibold'

  return (
    <form className="grid gap-5 sm:grid-cols-2" noValidate onSubmit={submit} ref={form}>
      {turnstileKey && (
        <Script onReady={() => setReady(true)} src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" />
      )}
      <div aria-hidden="true" className="absolute left-[-9999px]">
        <label>
          Leave this empty
          <input autoComplete="off" name="website" tabIndex={-1} type="text" />
        </label>
      </div>
      <div>
        <label className={label} htmlFor="review-name">Full name</label>
        <input {...field('name')} autoComplete="name" maxLength={REVIEW_LIMITS.name} required />
        {note('name')}
      </div>
      <div>
        <label className={label} htmlFor="review-role">Designation</label>
        <input {...field('role')} autoComplete="organization-title" maxLength={REVIEW_LIMITS.role} required />
        {note('role')}
      </div>
      <div>
        <label className={label} htmlFor="review-company">Company name (optional)</label>
        <input {...field('company', true)} autoComplete="organization" maxLength={REVIEW_LIMITS.company} />
        <p className="mt-1.5 text-base text-soft" id="company-hint">If blank, we show “{DEFAULT_COMPANY}”.</p>
        {note('company')}
      </div>
      <div>
        <label className={label} htmlFor="review-photo">Profile photo</label>
        <input {...field('photo', true)} accept={[...PHOTO_TYPES, '.heic', '.heif'].join(',')} required type="file" />
        <p className="mt-1.5 text-base text-soft" id="photo-hint">JPG, PNG, WebP or HEIC, up to 10 MB. We crop it to a square.</p>
        {note('photo')}
      </div>
      <div className="sm:col-span-2">
        <label className={label} htmlFor="review-quote">Your review</label>
        <textarea {...field('quote', true)} maxLength={REVIEW_LIMITS.quote} onChange={(e) => setLength(e.target.value.length)} required rows={6} />
        <p className="mt-1.5 text-base text-soft" id="quote-hint">{length} of {REVIEW_LIMITS.quote} characters</p>
        {note('quote')}
      </div>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-3" htmlFor="review-consent">
          <input {...props('consent')} className="mt-1 size-5 shrink-0 accent-accent" required type="checkbox" value="yes" />
          <span>I agree that Aspiring Media Solutions may publish my name, designation, company, photo and review on its website.</span>
        </label>
        {note('consent')}
      </div>
      <div className="sm:col-span-2" ref={check} />
      <div className="grid gap-4 sm:col-span-2">
        {errors.form && (
          <div className="font-medium text-[#a01226] outline-none" ref={result} role="alert" tabIndex={-1}>{errors.form}</div>
        )}
        <button className="btn btn-main justify-self-start disabled:opacity-60" disabled={pending} type="submit">
          {pending ? 'Sending…' : 'Send review'}
        </button>
        <p className="text-base text-soft">
          You can ask us to change or remove it at any time. See our <Link className="link" href="/privacy">privacy notice</Link>.
        </p>
      </div>
    </form>
  )
}
