import type { Metadata, Viewport } from 'next'
import { Archivo } from 'next/font/google'
import { draftMode } from 'next/headers'
import React from 'react'

import { quoteFormURL } from '@/content/quoteForm'
import { Consent } from '@/site/Consent'
import { getAlbums, getSettings } from '@/site/content'
import { MotionLayer } from '@/site/MotionLayer'
import { PreviewBar } from '@/site/PreviewBar'
import { INDEXABLE, JsonLd, SITE_NAME, SITE_URL } from '@/site/seo'
import { SiteFooter } from '@/site/SiteFooter'
import { SiteHeader } from '@/site/SiteHeader'

import './styles.css'

const archivo = Archivo({ axes: ['wdth'], display: 'swap', subsets: ['latin'], variable: '--font-archivo' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}, Kolkata`, template: `%s | ${SITE_NAME}` },
  description: 'Websites, apps, Meta ads, video editing and a photo and video studio, by one team in Kolkata.',
  icons: { icon: '/brand/icon.png', apple: '/brand/icon.png' },
  robots: INDEXABLE ? undefined : { follow: false, index: false },
}

export const viewport: Viewport = { themeColor: '#1a092e' }

export default async function Layout({ children }: { children: React.ReactNode }) {
  const [settings, albums, { isEnabled }] = await Promise.all([getSettings(), getAlbums(), draftMode()])
  const items = [
    { href: '/', label: 'Home' },
    { href: '/services', label: 'Services' },
    { href: '/portfolio', label: 'Portfolio' },
    ...(albums.length ? [{ href: '/gallery', label: 'Gallery' }] : []),
    { href: '/reviews', label: 'Reviews' },
    { href: '/blog', label: 'Blog' },
    { href: '/about', label: 'About' },
  ]
  return (
    <html className={archivo.variable} lang="en-IN">
      <body>
        <a className="btn btn-main fixed top-3 left-3 z-50 -translate-y-24 focus:translate-y-0" href="#content">
          Skip to content
        </a>
        <SiteHeader email={settings.email} items={items} phone={settings.phone} quoteURL={quoteFormURL()} />
        <main id="content">{children}</main>
        <SiteFooter items={items} settings={settings} />
        <MotionLayer />
        {(settings.metaPixelId || settings.googleAnalyticsId) && (
          <Consent analyticsId={settings.googleAnalyticsId} pixelId={settings.metaPixelId} />
        )}
        {isEnabled && <PreviewBar />}
        <JsonLd
          data={{
            '@type': 'ProfessionalService',
            '@id': `${SITE_URL}/#business`,
            name: SITE_NAME,
            url: SITE_URL,
            logo: `${SITE_URL}/brand/icon.png`,
            image: `${SITE_URL}/brand/share.jpg`,
            telephone: settings.phone ?? undefined,
            email: settings.email ?? undefined,
            address: settings.address ?? undefined,
            geo: settings.latitude && settings.longitude
              ? { '@type': 'GeoCoordinates', latitude: settings.latitude, longitude: settings.longitude }
              : undefined,
            sameAs: [settings.instagram, settings.facebook, settings.linkedin, settings.youtube].filter(Boolean),
          }}
        />
      </body>
    </html>
  )
}
