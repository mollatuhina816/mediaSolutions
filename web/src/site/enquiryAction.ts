'use server'

import config from '@payload-config'
import { createHmac } from 'crypto'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import { SERVICE_OPTIONS, type ServiceSlug } from '@/content/serviceOptions'
import { passedTurnstile } from '@/lib/turnstile'

export type EnquiryState = {
  errors?: Partial<Record<'contact' | 'email' | 'form' | 'message' | 'name' | 'phone' | 'preferredDate', string>>
  sent?: boolean
  values?: Record<string, string>
}

const LIMIT_PER_HOUR = 5

export async function sendEnquiry(_: EnquiryState, form: FormData): Promise<EnquiryState> {
  const read = (key: string, max: number) => {
    const value = form.get(key)
    return typeof value === 'string' ? value.trim().slice(0, max) : ''
  }
  const values = {
    name: read('name', 120),
    phone: read('phone', 30),
    email: read('email', 200).toLowerCase(),
    service: read('service', 40),
    message: read('message', 4000),
    preferredDate: read('preferredDate', 10),
  }

  // People never see this box, so anything in it came from a program.
  if (read('website', 200)) return { sent: true }

  const errors: EnquiryState['errors'] = {}
  if (values.name.length < 2) errors.name = 'Enter your name.'
  if (!values.phone && !values.email) errors.contact = 'Enter a phone number or an email address, so we can reply.'
  if (values.phone && !/^\+?[\d\s()-]{8,30}$/.test(values.phone)) errors.phone = 'Check the phone number.'
  if (values.email && !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/.test(values.email)) errors.email = 'Check the email address.'
  if (values.message.length < 10) errors.message = 'Tell us a little more, at least 10 characters.'
  const date = values.preferredDate ? new Date(`${values.preferredDate}T06:30:00Z`) : null
  if (date && (Number.isNaN(date.getTime()) || date.getTime() < Date.now() - 86_400_000)) errors.preferredDate = 'Choose a date from today onwards.'
  if (Object.keys(errors).length) return { errors, values }

  const retry = { errors: { form: 'We could not send that. Try again, or call us.' }, values }
  try {
    const payload = await getPayload({ config })
    const head = await headers()
    // The full chain of addresses, because the last one may be a shared server at the hosting company.
    // It can be faked, so it only slows casual repeats. Turnstile is the real protection against spam.
    const ip = head.get('x-forwarded-for')?.trim() ?? ''
    if (!(await passedTurnstile(read('cf-turnstile-response', 4000)))) {
      return { errors: { form: 'The spam check did not finish. Wait a moment and send it again.' }, values }
    }

    // A keyed hash limits repeat sending without storing anyone's address.
    const sender = ip ? createHmac('sha256', payload.secret).update(`enquiry:${ip}`).digest('hex').slice(0, 32) : undefined
    if (sender) {
      const { totalDocs } = await payload.count({
        collection: 'enquiries',
        overrideAccess: true,
        where: { and: [{ sender: { equals: sender } }, { createdAt: { greater_than: new Date(Date.now() - 3_600_000).toISOString() } }] },
      })
      if (totalDocs >= LIMIT_PER_HOUR) {
        return { errors: { form: 'You have sent several messages already. Please call us, or try again in an hour.' }, values }
      }
    }

    const service = SERVICE_OPTIONS.some((s) => s.value === values.service) ? (values.service as ServiceSlug) : undefined
    const source = read('source', 200)
    await payload.create({
      collection: 'enquiries',
      overrideAccess: true,
      data: {
        name: values.name,
        phone: values.phone || undefined,
        email: values.email || undefined,
        service,
        message: values.message,
        preferredDate: service === 'studio' ? date?.toISOString() : undefined,
        source: /^\/[\w/-]*$/.test(source) ? source : undefined,
        sender,
        status: 'new',
      },
    })
    return { sent: true }
  } catch {
    // The original error may contain the visitor's details, so it is not logged.
    console.error('An enquiry could not be saved')
    return retry
  }
}
