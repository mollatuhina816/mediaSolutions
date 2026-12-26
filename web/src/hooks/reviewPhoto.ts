import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'

import { findUses } from './preventDeleteInUse'

const idOf = (value: unknown) => (value && typeof value === 'object' ? (value as { id: number }).id : (value as null | number | undefined))

const load = (req: PayloadRequest, id: number) =>
  req.payload.findByID({ collection: 'media', depth: 0, disableErrors: true, id, overrideAccess: true, req })

/** Removes a photo sent with a review once nothing shows it. Pictures added by staff are left alone. */
const removeUnused = async (req: PayloadRequest, id?: null | number) => {
  if (!id || !(await load(req, id))?.reviewPhoto || (await findUses(req, 'media', id)).length) return
  await req.payload.delete({ collection: 'media', id, overrideAccess: true, req })
}

/** A photo sent with a review is listed publicly only while that review is approved. */
export const syncReviewPhoto: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  const id = idOf(doc.photo)
  const before = idOf(previousDoc?.photo)
  if (before && before !== id) await removeUnused(req, before)
  const wanted = doc.status === 'approved' ? 'shown' : 'hidden'
  const photo = id ? await load(req, id) : null
  if (photo?.reviewPhoto && photo.reviewPhoto !== wanted) {
    // No skipRefresh here: it would also stop the refresh for the review itself, which shares this request.
    await req.payload.update({ collection: 'media', data: { reviewPhoto: wanted }, id: photo.id, overrideAccess: true, req })
  }
  return doc
}

export const removeReviewPhoto: CollectionAfterDeleteHook = async ({ doc, req }) => {
  await removeUnused(req, idOf(doc.photo))
  return doc
}
