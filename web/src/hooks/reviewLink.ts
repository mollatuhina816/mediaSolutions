import type { CollectionAfterChangeHook, CollectionBeforeDeleteHook } from 'payload'

import { newReviewToken } from '../lib/reviewLinks'

/** Only creation makes a link, so editing a project never changes it. */
export const createReviewLink: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation === 'create') {
    await req.payload.create({
      collection: 'review-links', data: { enabled: true, project: doc.id, token: newReviewToken() }, overrideAccess: true, req,
    })
  }
  return doc
}

export const deleteReviewLink: CollectionBeforeDeleteHook = async ({ id, req }) => {
  await req.payload.delete({ collection: 'review-links', overrideAccess: true, req, where: { project: { equals: id } } })
}
