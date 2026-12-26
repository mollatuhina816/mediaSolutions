import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { SERVICES } from '@/content/services'
import { serviceLabel } from '@/content/serviceOptions'
import { asMedia, asOpening, asPlayable, getClients, getPosts, getProjects, getSettings, getSlides, getTestimonials } from '@/site/content'
import { Hero } from '@/site/Hero'
import { OpenProject } from '@/site/OpenProject'
import { pageMeta } from '@/site/seo'
import { ServiceSamples } from '@/site/ServiceSamples'
import { whatsappURL } from '@/site/SiteFooter'
import { Testimonials } from '@/site/Testimonials'
import { CallToAction, Heading, PostRow, Process, ProjectCard, ProjectPicture } from '@/site/ui'
import { VideoPlayer } from '@/site/VideoPlayer'

export const metadata: Metadata = {
  ...pageMeta({
    title: 'Websites, apps, ads and video in Kolkata',
    description: 'Aspiring Media Solutions designs websites and apps, runs Meta ads, edits video and has its own studio in Rajdanga, Kolkata.',
    path: '/',
  }),
}

export default async function Home() {
  const [projects, posts, clients, testimonials, settings, slides] = await Promise.all([
    getProjects(), getPosts(3), getClients(), getTestimonials(), getSettings(), getSlides(),
  ])
  const featured = projects.filter((p) => p.featured)
  const opening = featured.length === 1 ? asOpening(featured[0]) : null
  const homeReviews = testimonials.filter((t) => t.featured)
  const showreel = asPlayable(settings.showreel)
  const phoneScreen = projects
    .filter((p) => p.service === 'app-development')
    .map((p) => asMedia(p.cover))
    .find((m) => m && (m.height ?? 0) > (m.width ?? 0) * 1.4)

  return (
    <>
      <Hero screen={phoneScreen ?? null} slides={slides} />

      <section className="band bg-mist">
        <div className="wrap">
          <Heading lead="Take one, or let them work together. The people who build your website sit next to the people who film for it." link={{ href: '/services', label: 'Compare all services' }}>
            What we do
          </Heading>
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
            {SERVICES.map((service, i) => (
                <li className={i < 2 ? 'lg:col-span-3' : `lg:col-span-2 ${i === 4 ? 'md:col-span-2' : ''}`} data-reveal key={service.slug}>
                  <Link className={`group flex h-full overflow-hidden rounded-2xl border border-rule/80 bg-white shadow-xs transition-colors duration-300 hover:border-gold ${i < 2 ? 'flex-col sm:flex-row sm:items-center md:flex-col md:items-stretch xl:flex-row xl:items-center' : i === 4 ? 'flex-col md:max-lg:flex-row md:max-lg:items-center' : 'flex-col'}`} data-tilt href={`/services/${service.slug}`}>
                    <ServiceSamples
                      className={`aspect-[4/3] w-full ${i < 2 ? 'sm:max-md:w-1/2 xl:w-1/2' : i === 4 ? 'md:max-lg:w-1/2' : ''}`}
                      service={service.slug}
                      slides={slides[service.slug]}
                    />
                    <span className="block flex-1 p-7">
                      <span className="block text-2xl leading-tight font-bold tracking-tight decoration-gold decoration-2 underline-offset-4 [font-stretch:118%] group-hover:underline">{service.name}</span>
                      <span className="mt-3 block text-soft">{service.short}</span>
                    </span>
                  </Link>
                </li>
            ))}
          </ul>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="band overflow-hidden">
          <div className="wrap">
            <Heading link={{ href: '/portfolio', label: 'See the full portfolio' }}>Recent work</Heading>
            {featured.length === 1 ? (
              <article className="group relative grid items-center gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
                <div className="overflow-hidden rounded-2xl" data-reveal>
                  <ProjectPicture project={featured[0]} sizes="(min-width: 1024px) 55vw, 92vw" />
                </div>
                <div data-reveal>
                  <p className="text-soft">{[serviceLabel(featured[0].service), featured[0].client].filter(Boolean).join(' for ')}</p>
                  <h3 className="mt-3 text-3xl! lg:text-4xl!">{featured[0].title}</h3>
                  <p className="lead mt-4">{featured[0].summary}</p>
                  {opening && <OpenProject className="btn btn-main mt-7 mr-3 after:absolute after:inset-0" href={opening.caseStudy} project={opening}>Open the project</OpenProject>}
                  <Link className={`btn btn-line mt-7 ${opening ? 'relative z-1' : 'after:absolute after:inset-0'}`} href={`/portfolio/${featured[0].slug}`}>Read the case study</Link>
                </div>
              </article>
            ) : (
              <ul className="-mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-4 lg:mx-0 lg:snap-none lg:px-0" data-track>
                {featured.map((project) => (
                  <li className="w-[82vw] max-w-[34rem] shrink-0 snap-center lg:w-[34rem]" key={project.id}>
                    <ProjectCard project={project} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {showreel && (
        <section className="on-night band overflow-hidden border-y border-gold/25 bg-night text-white">
          <div className="wrap">
            <h2 className="mb-10 max-w-[16ch]" data-reveal>Filmed and cut in our studio</h2>
            <div className={showreel.vertical ? 'mx-auto max-w-sm' : ''} data-expand>
              <VideoPlayer preview video={showreel} />
            </div>
          </div>
        </section>
      )}

      <Process />

      <section className="band overflow-hidden">
        <div className="wrap">
          <Heading lead={testimonials.length > 0 ? undefined : 'The first client reviews are on their way.'}>People we work with</Heading>
        </div>
        {clients.length > 0 && (
          <div className="marquee items-center">
            {[false, true].map((copy) => (
              <ul aria-hidden={copy || undefined} className="flex shrink-0 items-center gap-16 pr-16" key={String(copy)}>
                {clients.map((client) => {
                  const logo = asMedia(client.logo)
                  return logo && (
                    <li key={client.id}>
                      <Image alt={copy ? '' : client.name} className="h-14 w-auto object-contain" height={56} src={logo.url!} width={Math.round(56 * ((logo.width ?? 3) / (logo.height ?? 1)))} />
                    </li>
                  )
                })}
              </ul>
            ))}
          </div>
        )}
        {homeReviews.length > 0 && (
          <div className="wrap mt-14"><Testimonials items={homeReviews} /></div>
        )}
        <div className={`wrap ${clients.length > 0 || homeReviews.length > 0 ? 'mt-12' : ''}`}>
          <Link className="btn btn-main" href="/reviews">Read all reviews</Link>
        </div>
      </section>

      {posts.length > 0 && (
        <section className="band">
          <div className="wrap">
            <Heading link={{ href: '/blog', label: 'All articles' }}>From the blog</Heading>
            <div className="border-b border-rule">
              {posts.map((post) => <PostRow key={post.id} post={post} />)}
            </div>
          </div>
        </section>
      )}

      <CallToAction whatsapp={whatsappURL(settings.whatsapp)} />
    </>
  )
}
