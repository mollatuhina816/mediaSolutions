import { randomBytes } from 'crypto'
import type { Endpoint, PayloadRequest } from 'payload'

import { DEFAULT_COMPANY, PHOTO_MAX_BYTES, PHOTO_TYPES, REVIEW_LIMITS } from '../content/reviewRules'
import { deleteUpload, r2Ready, readUpload, signUpload } from '../lib/r2'
import { withinLimit } from '../lib/rateLimit'
import { findReviewLink } from '../lib/reviewLinks'
import { sniffPhoto, squarePhoto } from '../lib/reviewPhoto'
import { passedTurnstile } from '../lib/turnstile'

export type ReviewErrors = Partial<Record<'company' | 'consent' | 'form' | 'name' | 'photo' | 'quote' | 'role', string>>

const HOUR = 3600
const reply = (body: object, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const refuse = (errors: ReviewErrors, status = 400) => reply({ errors }, status)

const BAD_LINK = 'This review link is not valid. Ask us for a new one.'
const LINK_OFF = 'This review link has been turned off. Ask us for a new one.'
const TOO_MANY = 'There have been several tries already. Please try again in an hour.'
const TOO_LARGE = 'The photo is larger than 10 MB. Choose a smaller one.'
const BAD_TYPE = 'Choose a JPG, PNG, WebP or HEIC photo.'

const openLink = async (req: PayloadRequest, token: unknown) => {
  const link = await findReviewLink(req.payload, token)
  if (!link) return { refused: refuse({ form: BAD_LINK }, 404) }
  return link.enabled ? { link } : { refused: refuse({ form: LINK_OFF }, 403) }
}

/**
 * The address can be faked, so the limit per link is the firm one. It is counted second, so that
 * tries already refused by address do not use up the client's own link.
 */
const allowed = async (req: PayloadRequest, name: string, link: number, perAddress: number, perLink: number) => {
  const address = req.headers.get('x-forwarded-for')?.trim()
  if (address && !(await withinLimit(req.payload, `${name}-address`, address, perAddress, HOUR))) return false
  return withinLimit(req.payload, `${name}-link`, String(link), perLink, HOUR)
}

/**
 * Hosting limits a request to 6 MB, so with R2 the browser sends the original straight there.
 * The key starts with the link's id, so an upload can be used with that link only.
 */
const uploadPrefix = (link: number) => `review-uploads/${link}-`

export const reviewEndpoints: Endpoint[] = [
  {
    path: '/review-photo',
    method: 'post',
    handler: async (req) => {
      const body = ((await req.json?.().catch(() => null)) ?? {}) as { size?: unknown; token?: unknown; type?: unknown }
      const { link, refused } = await openLink(req, body.token)
      if (refused) return refused
      if (typeof body.type !== 'string' || !PHOTO_TYPES.includes(body.type)) return refuse({ photo: BAD_TYPE })
      if (!Number.isInteger(body.size) || (body.size as number) < 1) return refuse({ photo: BAD_TYPE })
      if ((body.size as number) > PHOTO_MAX_BYTES) return refuse({ photo: TOO_LARGE })
      if (!r2Ready) return reply({ direct: false })
      if (!(await allowed(req, 'review-photo', link.id, 15, 40))) return refuse({ form: TOO_MANY }, 429)
      const key = uploadPrefix(link.id) + randomBytes(18).toString('base64url')
      return reply({ direct: true, key, url: await signUpload(key, body.size as number, body.type) })
    },
  },
  {
    path: '/review',
    method: 'post',
    handler: async (req) => {
      if (Number(req.headers.get('content-length') ?? 0) > PHOTO_MAX_BYTES + 100_000) return refuse({ photo: TOO_LARGE }, 413)
      const form = await req.formData?.().catch(() => null)
      if (!form) return refuse({ form: 'We could not read that. Try again.' })
      const read = (key: string) => {
        const value = form.get(key)
        return typeof value === 'string' ? value.trim() : ''
      }

      const { link, refused } = await openLink(req, read('token'))
      if (refused) return refused
      // People never see this box, so anything in it came from a program.
      if (read('website')) return reply({ sent: true })

      const values = { name: read('name'), role: read('role'), company: read('company') || DEFAULT_COMPANY, quote: read('quote').replace(/\r\n/g, '\n') }
      const file = form.get('photo')
      const sent = file && typeof file !== 'string' && file.size > 0 ? file : null
      const key = read('photoKey')
      const errors: ReviewErrors = {}
      if (values.name.length < 2) errors.name = 'Enter your full name.'
      else if (values.name.length > REVIEW_LIMITS.name) errors.name = `Use up to ${REVIEW_LIMITS.name} characters.`
      if (values.role.length < 2) errors.role = 'Enter your designation, such as Founder.'
      else if (values.role.length > REVIEW_LIMITS.role) errors.role = `Use up to ${REVIEW_LIMITS.role} characters.`
      if (values.company.length > REVIEW_LIMITS.company) errors.company = `Use up to ${REVIEW_LIMITS.company} characters.`
      if (values.quote.length < REVIEW_LIMITS.quoteMin) errors.quote = `Write at least ${REVIEW_LIMITS.quoteMin} characters.`
      else if (values.quote.length > REVIEW_LIMITS.quote) errors.quote = `Use up to ${REVIEW_LIMITS.quote} characters.`
      if (read('consent') !== 'yes') errors.consent = 'Tick this box so that we may publish your review.'
      const keyValid = r2Ready && key.startsWith(uploadPrefix(link.id)) && /^[\w/-]{20,80}$/.test(key)
      if (!sent && !keyValid) errors.photo = 'Add a photo of yourself.'
      else if (sent && sent.size > PHOTO_MAX_BYTES) errors.photo = TOO_LARGE
      if (Object.keys(errors).length) return refuse(errors)

      if (!(await allowed(req, 'review', link.id, 10, 20))) return refuse({ form: TOO_MANY }, 429)
      if (!(await passedTurnstile(read('cf-turnstile-response')))) {
        return refuse({ form: 'The spam check did not finish. Wait a moment and send it again.' })
      }

      let photoId: number | undefined
      try {
        const original = sent ? Buffer.from(await sent.arrayBuffer()) : await readUpload(key, PHOTO_MAX_BYTES)
        if (!original) return refuse({ photo: 'The photo did not arrive. Choose it again.' })
        if (!sniffPhoto(original)) return refuse({ photo: BAD_TYPE })
        const data = await squarePhoto(original).catch(() => null)
        if (!data) return refuse({ photo: 'We could not open this photo. Try another one, or save it as a JPG.' })

        const context = { skipRefresh: true }
        const photo = await req.payload.create({
          collection: 'media',
          context,
          data: { alt: `Photo of ${values.name}`, reviewPhoto: 'hidden' },
          file: { data, mimetype: 'image/webp', name: `review-${randomBytes(12).toString('hex')}.webp`, size: data.length },
          overrideAccess: true,
        })
        photoId = photo.id
        await req.payload.create({
          collection: 'testimonials',
          context,
          data: { ...values, consentAt: new Date().toISOString(), photo: photo.id, project: link.projectId, status: 'pending' },
          overrideAccess: true,
        })
        return reply({ sent: true })
      } catch {
        // The original error may contain the visitor's details, so it is not logged.
        req.payload.logger.error('A review could not be saved')
        if (photoId) await req.payload.delete({ collection: 'media', id: photoId, overrideAccess: true }).catch(() => null)
        return refuse({ form: 'We could not send that. Try again in a moment.' }, 500)
      } finally {
        // The original may hold a location, so it goes as soon as it has been read.
        if (keyValid) await deleteUpload(key).catch(() => req.payload.logger.error('An uploaded review photo could not be deleted'))
      }
    },
  },
]
