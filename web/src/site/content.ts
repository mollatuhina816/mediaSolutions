import 'server-only'

import config from '@payload-config'
import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext'
import { draftMode, headers } from 'next/headers'
import { getPayload } from 'payload'
import { cache } from 'react'

import { hasRole } from '@/access/roles'

import { youtubeID } from '@/collections/Videos'
import { hasPreview } from '@/content/projectRules'
import { SERVICE_OPTIONS, type ServiceSlug } from '@/content/serviceOptions'
import { findReviewLink } from '@/lib/reviewLinks'
import type { Media, Project, Sample, Video } from '@/payload-types'

import type { Slide } from './SampleShow'

const client = () => getPayload({ config })

/*
 * Payload's Local API ignores access rules unless told otherwise. Every read here passes
 * overrideAccess: false, so visitors only ever receive published content.
 */
const open = { overrideAccess: false } as const

export const getSettings = cache(async () => (await client()).findGlobal({ slug: 'settings', depth: 2, ...open }))

/** Drafts are shown only in preview, and only to someone still signed in who may edit content. */
const previewAccess = async () => {
  if (!(await draftMode()).isEnabled) return {}
  const { user } = await (await client()).auth({ headers: await headers() })
  return hasRole(user, 'admin', 'editor') ? { draft: true, user } : {}
}

export const getProjects = cache(async (service?: Project['service']) => {
  const { docs } = await (await client()).find({
    collection: 'projects', depth: 1, pagination: false, sort: '_order', ...open,
    where: service ? { service: { equals: service } } : {},
  })
  return docs
})

export const getProject = cache(async (slug: string) => {
  const { docs } = await (await client()).find({
    collection: 'projects', depth: 2, limit: 1, where: { slug: { equals: slug } }, ...open, ...(await previewAccess()),
  })
  return docs[0]
})

export const getPosts = cache(async (limit = 0) => {
  const { docs } = await (await client()).find({
    collection: 'posts', depth: 1, limit, pagination: limit > 0, sort: '-publishedAt', ...open,
    select: { title: true, slug: true, excerpt: true, cover: true, category: true, publishedAt: true, updatedAt: true },
  })
  return docs
})

/** Article text for the search box, by article id. */
export const getPostTexts = cache(async () => {
  const { docs } = await (await client()).find({
    collection: 'posts', depth: 0, pagination: false, ...open, select: { body: true },
  })
  return new Map(docs.map((post) => [post.id, convertLexicalToPlaintext({ data: post.body as never }).replace(/\s+/g, ' ')]))
})

export const getPost = cache(async (slug: string) => {
  const { docs } = await (await client()).find({
    collection: 'posts', depth: 2, limit: 1, where: { slug: { equals: slug } }, ...open, ...(await previewAccess()),
  })
  return docs[0]
})

const list = <T extends 'albums' | 'clients' | 'team' | 'testimonials'>(collection: T) =>
  cache(async () => (await (await client()).find({ collection, depth: 2, pagination: false, sort: '_order', ...open })).docs)

export const getAlbums = list('albums')
export const getClients = list('clients')
export const getTeam = list('team')
export const getTestimonials = list('testimonials')

type ReviewInvite = { cover?: Media | null; project?: string; state: 'invalid' | 'off' | 'open' }

/**
 * What a review link opens. The project may still be a draft, because the client already knows it,
 * but only its title and cover leave this function.
 */
export const getReviewInvite = async (token: string): Promise<ReviewInvite> => {
  const payload = await client()
  const link = await findReviewLink(payload, token)
  if (!link) return { state: 'invalid' }
  if (!link.enabled) return { state: 'off' }
  const read = (draft: boolean) =>
    payload.findByID({
      collection: 'projects', depth: 0, disableErrors: true, draft, id: link.projectId, overrideAccess: true,
      select: { _status: true, cover: true, title: true },
    })
  // Unpublished edits to a live project stay private. A project that is not live has only its draft to show.
  let project = await read(false)
  if (project && project._status !== 'published') project = await read(true)
  const media = project?.cover
    ? await payload.findByID({
        collection: 'media', depth: 0, disableErrors: true, id: project.cover as number, ...open,
        // The address is worked out from the file name, so both are needed.
        select: { filename: true, focalX: true, focalY: true, height: true, url: true, width: true },
      })
    : null
  const cover = asMedia(media)
  return { cover: cover && { ...cover, alt: '' }, project: project?.title || 'your project', state: 'open' }
}

export const getVideos = cache(async (service: Video['service']) => {
  const { docs } = await (await client()).find({
    collection: 'videos', depth: 1, limit: 6, sort: '-createdAt', ...open, where: { service: { equals: service } },
  })
  return docs
})

/** With no R2, Payload puts the site's own address in front of files. The image tool needs the plain path. */
const ownPath = (url: string) => url.replace(/^https?:\/\/[^/]+(?=\/api\/(?:media|previews|samples)\/file\/)/, '')

export const asMedia = (value: unknown): Media | null => {
  if (!value || typeof value !== 'object' || !('url' in value)) return null
  const media = value as Media
  return media.url ? { ...media, url: ownPath(media.url) } : null
}

/** The project's two-second video, or null when it has none. */
export const asPreview = ({ previewVideo, service }: Partial<Pick<Project, 'previewVideo' | 'service'>>) =>
  hasPreview(service) && previewVideo && typeof previewVideo === 'object' && previewVideo.url
    ? { src: ownPath(previewVideo.url), vertical: Boolean(previewVideo.vertical) }
    : null

/** What the preview window needs, or null for projects that have nothing to open. */
export const asOpening = ({ id, link, service, slug, title }: Project) =>
  hasPreview(service) && link ? { caseStudy: `/portfolio/${slug}`, id, link, phone: service === 'app-development', title } : null

export type Playable = { embed: string; muted: string; poster: null | string; title: string; vertical: boolean }

/** Turns a stored video into the addresses a page needs, or null while it cannot play yet. */
export const asPlayable = (value: unknown): null | Playable => {
  if (!value || typeof value !== 'object') return null
  const video = value as Video
  const base = { title: video.title, vertical: video.orientation === 'portrait' }
  const poster = asMedia(video.poster)
  const posterURL = poster?.sizes?.large?.url ?? poster?.url
  if (video.source === 'youtube') {
    const id = youtubeID(video.youtubeUrl)
    if (!id) return null
    const player = `https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1`
    return {
      ...base,
      embed: player,
      muted: `${player}&mute=1&loop=1&playlist=${id}&controls=0`,
      poster: posterURL ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    }
  }
  const library = process.env.BUNNY_LIBRARY_ID
  if (!library || !video.bunnyVideoId || video.processing !== 'ready') return null
  const player = `https://iframe.mediadelivery.net/embed/${library}/${video.bunnyVideoId}`
  const cdn = process.env.BUNNY_CDN_HOST
  return {
    ...base,
    embed: `${player}?autoplay=true`,
    muted: `${player}?autoplay=true&muted=true&loop=true&preload=true`,
    poster: posterURL ?? (cdn ? `https://${cdn}/${video.bunnyVideoId}/thumbnail.jpg` : null),
  }
}

const asSlide = (sample: Sample): null | Slide => {
  if (!sample.url) return null
  const video = Boolean(sample.mimeType?.startsWith('video/'))
  const shape = (sample.height ?? 0) / (sample.width || 1)
  return {
    detail: sample.detail,
    // Adverts are square or upright, and cutting them would lose their words.
    fit: shape >= 1.6 ? 'phone' : sample.whole || sample.service === 'meta-ads' ? 'whole' : 'cover',
    image: video ? null : ownPath(sample.sizes?.large?.url || sample.url),
    key: `sample-${sample.id}`,
    position: `${sample.focalX ?? 50}% ${sample.focalY ?? 50}%`,
    screens: (sample.screens ?? []).map(asMedia).flatMap((m) => (m ? [m.sizes?.card?.url ? ownPath(m.sizes.card.url) : m.url!] : [])),
    title: sample.title,
    video: video ? ownPath(sample.url) : null,
  }
}

/**
 * What takes turns in each service section: the samples from the admin panel in their own order, then the
 * videos added under Videos for that service, newest first.
 */
export const getSlides = cache(async (): Promise<Record<ServiceSlug, Slide[]>> => {
  const payload = await client()
  const [samples, videos] = await Promise.all([
    payload.find({ collection: 'samples', depth: 1, pagination: false, sort: '_order', ...open, where: { shown: { equals: true } } }),
    payload.find({ collection: 'videos', depth: 1, limit: 60, sort: '-createdAt', ...open, where: { service: { exists: true } } }),
  ])
  const of = (service: ServiceSlug): Slide[] => [
    ...samples.docs.filter((s) => s.service === service).map(asSlide).filter((s) => s !== null),
    ...videos.docs.filter((v) => v.service === service).flatMap((v): Slide[] => {
      const video = asPlayable(v)
      return video?.poster
        ? [{ fit: video.vertical ? 'phone' : 'cover', image: video.poster, key: `video-${v.id}`, screens: [], title: video.title, video: null }]
        : []
    }),
  ]
  return Object.fromEntries(SERVICE_OPTIONS.map(({ value }) => [value, of(value)])) as Record<ServiceSlug, Slide[]>
})
