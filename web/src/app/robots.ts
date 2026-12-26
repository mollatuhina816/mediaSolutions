import type { MetadataRoute } from 'next'

import { INDEXABLE, SITE_URL } from '@/site/seo'

export default function robots(): MetadataRoute.Robots {
  return INDEXABLE
    ? { rules: { userAgent: '*', disallow: ['/admin', '/api/', '/preview'], allow: ['/', '/api/media/file/'] }, sitemap: `${SITE_URL}/sitemap.xml` }
    : { rules: { userAgent: '*', disallow: '/' } }
}
