import type { Metadata } from 'next'

import type { Media } from '@/payload-types'

export const SITE_NAME = 'Aspiring Media Solutions'
export const SITE_URL = (process.env.SERVER_URL || process.env.AMPLIFY_APP_URL || 'http://localhost:3100').replace(/\/$/, '')

/** Only the real address may appear in search results, not test or preview deployments. */
export const INDEXABLE = Boolean(process.env.SERVER_URL) && !SITE_URL.includes('localhost')

export const pageMeta = (args: {
  description: string
  image?: Media | null
  path: string
  title: string
  type?: 'article' | 'website'
}): Metadata => {
  // A small picture, such as a phone screenshot, looks blurred when stretched to a share card.
  const share = (args.image?.width ?? 0) >= 1200 ? (args.image?.sizes?.share?.url ?? args.image?.url) : null
  const images = [share ? { url: share, alt: args.image?.alt } : { url: '/brand/share.jpg', alt: SITE_NAME }]
  return {
    title: args.title,
    description: args.description,
    alternates: { canonical: args.path },
    openGraph: { title: args.title, description: args.description, images, siteName: SITE_NAME, type: args.type ?? 'website', url: args.path, locale: 'en_IN' },
    twitter: { card: 'summary_large_image' },
  }
}

export const JsonLd = ({ data }: { data: object }) => (
  <script
    dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c') }}
    type="application/ld+json"
  />
)
