import { randomBytes } from 'crypto'
import type { Payload } from 'payload'

/** 192 random bits. */
export const newReviewToken = () => randomBytes(24).toString('base64url')

/** `origin` is used until the site has a fixed address in its settings. */
export const reviewURL = (payload: Payload, token: string, origin?: null | string) =>
  `${(payload.config.serverURL || origin || '').replace(/\/$/, '')}/review/${token}`

/** Finds the project behind a token. For server code only: it skips access rules. */
export const findReviewLink = async (payload: Payload, token: unknown) => {
  if (typeof token !== 'string' || !/^[\w-]{32}$/.test(token)) return null
  const { docs } = await payload.find({
    collection: 'review-links', depth: 0, limit: 1, overrideAccess: true, where: { token: { equals: token } },
  })
  const link = docs[0]
  return link ? { enabled: Boolean(link.enabled), id: link.id, projectId: link.project as number } : null
}
