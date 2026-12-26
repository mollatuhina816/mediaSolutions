import type { MetadataRoute } from 'next'

import { SERVICES } from '@/content/services'
import { getAlbums, getPosts, getProjects, getTestimonials } from '@/site/content'
import { SITE_URL } from '@/site/seo'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts, albums, reviews] = await Promise.all([getProjects(), getPosts(), getAlbums(), getTestimonials()])
  const fixed = ['', '/services', ...SERVICES.map((s) => `/services/${s.slug}`), '/portfolio', '/blog', '/about', '/contact', '/privacy', '/terms']
  if (albums.length) fixed.push('/gallery')
  if (reviews.length) fixed.push('/reviews')
  return [
    ...fixed.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...projects.map((p) => ({ url: `${SITE_URL}/portfolio/${p.slug}`, lastModified: p.updatedAt })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.updatedAt })),
  ]
}
