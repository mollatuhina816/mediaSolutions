import type { CollectionBeforeDeleteHook, CollectionSlug, PayloadRequest } from 'payload'
import { APIError } from 'payload'

type Kind = 'media' | 'previews' | 'videos'
type Place = { collection: CollectionSlug; fields: string[]; label: string }

const PLACES: Record<Kind, Place[]> = {
  media: [
    { collection: 'projects', fields: ['cover', 'media.file', 'seo.image'], label: 'Project' },
    { collection: 'samples', fields: ['screens'], label: 'Service sample' },
    { collection: 'posts', fields: ['cover', 'seo.image'], label: 'Article' },
    { collection: 'albums', fields: ['cover', 'photos.photo'], label: 'Album' },
    { collection: 'team', fields: ['photo'], label: 'Team member' },
    { collection: 'testimonials', fields: ['photo'], label: 'Testimonial' },
    { collection: 'clients', fields: ['logo'], label: 'Client' },
    { collection: 'videos', fields: ['poster'], label: 'Video' },
  ],
  previews: [{ collection: 'projects', fields: ['previewVideo'], label: 'Project' }],
  videos: [
    { collection: 'projects', fields: ['videos'], label: 'Project' },
    { collection: 'albums', fields: ['videos'], label: 'Album' },
  ],
}

const hasUpload = (node: unknown, id: number | string): boolean => {
  if (Array.isArray(node)) return node.some((n) => hasUpload(n, id))
  if (!node || typeof node !== 'object') return false
  const n = node as Record<string, unknown>
  if (n.type === 'upload') {
    const value = n.value as { id?: unknown } | number | string
    if (String(typeof value === 'object' ? value?.id : value) === String(id)) return true
  }
  return Object.values(n).some((v) => hasUpload(v, id))
}

export const findUses = async (req: PayloadRequest, kind: Kind, id: number | string) => {
  const uses = new Set<string>()
  for (const { collection, fields, label } of PLACES[kind]) {
    for (const draft of [false, true]) {
      const { docs } = await req.payload.find({
        collection,
        depth: 0,
        draft,
        limit: 5,
        overrideAccess: true,
        req,
        where: { or: fields.map((field) => ({ [field]: { equals: id } })) },
      })
      for (const doc of docs as { name?: string; title?: string }[]) uses.add(`${label} “${doc.title ?? doc.name}”`)
    }
  }
  if (kind === 'media') {
    const posts = await req.payload.find({
      collection: 'posts', depth: 0, overrideAccess: true, pagination: false, req, select: { body: true, title: true },
    })
    for (const post of posts.docs) if (hasUpload(post.body, id)) uses.add(`Article “${post.title}”`)
  }
  if (kind === 'previews') return [...uses]
  const settings = await req.payload.findGlobal({ slug: 'settings', depth: 0, overrideAccess: true, req })
  const used =
    kind === 'videos'
      ? [settings.showreel]
      : [...(settings.banners?.map((b) => b.image) ?? []), ...(settings.studioPhotos ?? []), settings.partnerLogo]
  if (used.some((v) => String(v) === String(id))) uses.add('Site settings')
  return [...uses]
}

/** Deleting a file that a page shows would leave a hole, so it must be taken off those pages first. */
export const preventDeleteInUse =
  (kind: Kind): CollectionBeforeDeleteHook =>
  async ({ id, req }) => {
    const uses = await findUses(req, kind, id)
    if (uses.length) {
      throw new APIError(`Still used in: ${uses.join(', ')}. Remove it there first.`, 400, undefined, true)
    }
  }
