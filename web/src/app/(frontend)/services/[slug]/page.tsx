import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { findService, SERVICES } from '@/content/services'
import { asMedia, asPlayable, getProjects, getSettings, getSlides, getVideos } from '@/site/content'
import { EnquiryForm } from '@/site/EnquiryForm'
import { JsonLd, pageMeta, SITE_URL } from '@/site/seo'
import { ServiceSamples } from '@/site/ServiceSamples'
import { Heading, Picture, Process, ProjectCard, Rising } from '@/site/ui'
import { VideoPlayer } from '@/site/VideoPlayer'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => SERVICES.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = findService((await params).slug)
  return service ? pageMeta({ title: service.metaTitle, description: service.metaDescription, path: `/services/${service.slug}` }) : {}
}

export default async function ServicePage({ params }: Props) {
  const service = findService((await params).slug)
  if (!service) notFound()
  const [settings, projects, videos, slides] = await Promise.all([getSettings(), getProjects(service.slug), getVideos(service.slug), getSlides()])
  const banner = asMedia(settings.banners?.find((b) => b.service === service.slug)?.image)
  const photos = service.slug === 'studio' ? (settings.studioPhotos ?? []).map(asMedia).filter((m) => m !== null) : []
  const playable = videos.map(asPlayable).filter((v) => v !== null)

  return (
    <>
      <section className="border-b border-rule/70 bg-gradient-to-br from-mist via-paper to-gold-soft/60">
        <div className="wrap grid items-center gap-x-12 gap-y-10 py-14 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div>
            <p className="mb-4 text-lg font-semibold text-gold-deep">{service.name}</p>
            <h1><Rising text={service.headline} /></h1>
            <p className="lead mt-6 max-w-[50ch]">{service.intro}</p>
            <a className="btn btn-main mt-8" data-magnetic href="#enquire">
              {service.slug === 'studio' ? 'Ask about a date' : 'Ask for a quote'}
            </a>
          </div>
          {banner
            ? <Picture className="aspect-[4/3] w-full rounded-2xl object-cover shadow-xl" media={banner} preload sizes="(min-width: 1024px) 44vw, 92vw" />
            : (
              <div className="overflow-hidden rounded-2xl border border-gold/40 shadow-xl">
                <ServiceSamples className="aspect-[4/3] w-full" large service={service.slug} slides={slides[service.slug]} />
              </div>
            )}
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <Heading>{service.slug === 'studio' ? 'What is in the studio' : 'What is included'}</Heading>
          <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {service.included.map((item) => (
              <div className="border-t-2 border-gold pt-4" data-reveal key={item.title}>
                <dt className="text-xl font-bold">{item.title}</dt>
                <dd className="mt-2 text-soft">{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {photos.length > 0 && (
        <section className="wrap grid gap-4 pb-24 sm:grid-cols-2">
          {photos.map((photo) => <Picture className="aspect-[4/3] w-full rounded-2xl object-cover" key={photo.id} media={photo} sizes="(min-width: 640px) 46vw, 92vw" />)}
        </section>
      )}

      {playable.length > 0 && (
        <section className="on-night band border-y border-gold/25 bg-night text-white">
          <div className="wrap">
            <h2 className="mb-10">Watch some of it</h2>
            <div className="grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
              {playable.map((video) => (
                <figure key={video.embed}>
                  <VideoPlayer video={video} />
                  <figcaption className="mt-3 text-night-soft">{video.title}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="band bg-mist">
        <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.6fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <h2>{service.detail.title}</h2>
            <p className="lead mt-4">{service.detail.intro}</p>
          </div>
          <ul>
            {service.detail.items.map((item) => (
              <li className="border-t border-rule py-7 last:border-b" data-reveal key={item.title}>
                <h3 className="text-2xl!">{item.title}</h3>
                <p className="mt-2 max-w-[56ch] text-soft">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {projects.length > 0 && (
        <section className="band">
          <div className="wrap">
            <Heading link={{ href: '/portfolio', label: 'See the full portfolio' }}>Work like this</Heading>
            <div className="grid gap-x-8 gap-y-12 md:grid-cols-2">
              {projects.slice(0, 4).map((project) => <ProjectCard key={project.id} project={project} />)}
            </div>
          </div>
        </section>
      )}

      <Process plain={projects.length === 0} />

      <section className={projects.length ? 'band' : 'band bg-mist'}>
        <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.6fr]">
          <h2>Questions people ask</h2>
          <div>
            {service.faqs.map((faq) => (
              <details className="group border-t border-rule last:border-b" key={faq.q}>
                <summary className="flex list-none items-center justify-between gap-6 py-6 text-xl font-semibold [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <span aria-hidden="true" className="relative size-4 shrink-0 before:absolute before:top-[7px] before:h-0.5 before:w-4 before:bg-gold after:absolute after:left-[7px] after:h-4 after:w-0.5 after:bg-gold after:transition-transform group-open:after:rotate-90" />
                </summary>
                <p className="max-w-[60ch] pb-7 text-soft">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="band scroll-mt-20 border-t border-rule" id="enquire">
        <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2>{service.slug === 'studio' ? 'Book time in the studio' : 'Tell us about your project'}</h2>
            <p className="lead mt-4">A few lines are enough to start.</p>
          </div>
          <EnquiryForm service={service.slug} turnstileKey={process.env.TURNSTILE_SITE_KEY} />
        </div>
      </section>

      <JsonLd data={{ '@type': 'Service', name: service.name, description: service.metaDescription, areaServed: 'Kolkata', url: `${SITE_URL}/services/${service.slug}`, provider: { '@id': `${SITE_URL}/#business` } }} />
    </>
  )
}
