import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { serviceLabel } from '@/content/serviceOptions'
import { asMedia, asOpening, asPlayable, getProject, getProjects, getSettings, getTestimonials } from '@/site/content'
import { OpenProject } from '@/site/OpenProject'
import { RichContent } from '@/site/RichContent'
import { pageMeta } from '@/site/seo'
import { whatsappURL } from '@/site/SiteFooter'
import { Testimonials } from '@/site/Testimonials'
import { CallToAction, Heading, Picture, ProjectCard, ProjectPicture, Rising } from '@/site/ui'
import { VideoPlayer } from '@/site/VideoPlayer'

type Props = { params: Promise<{ slug: string }> }

export const generateStaticParams = async () => (await getProjects()).map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject((await params).slug)
  if (!project) return {}
  return pageMeta({
    title: project.seo?.title || project.title,
    description: project.seo?.description || project.summary,
    image: asMedia(project.seo?.image) ?? asMedia(project.cover),
    path: `/portfolio/${project.slug}`,
  })
}

export default async function ProjectPage({ params }: Props) {
  const project = await getProject((await params).slug)
  if (!project) notFound()
  const [all, settings, testimonials] = await Promise.all([getProjects(), getSettings(), getTestimonials()])
  const reviews = testimonials.filter((t) => t.project && typeof t.project === 'object' && t.project.id === project.id)
  const others = all.filter((p) => p.id !== project.id).sort((a, b) => Number(b.service === project.service) - Number(a.service === project.service)).slice(0, 2)
  const videos = (project.videos ?? []).map(asPlayable).filter((v) => v !== null)
  const images = (project.media ?? []).flatMap((m) => {
    const media = asMedia(m.file)
    return media ? [{ caption: m.caption || media.caption, media, phone: (media.height ?? 0) > (media.width ?? 0) * 1.4 }] : []
  })
  const opening = asOpening(project)
  const facts = [
    ['Client', project.client],
    ['Service', serviceLabel(project.service)],
    ['Year', project.year],
  ].filter(([, value]) => value)

  return (
    <>
      <article>
        <header className="wrap pt-14 pb-12 lg:pt-20">
          <h1 className="max-w-[18ch]"><Rising text={project.title} /></h1>
          <p className="lead mt-6 max-w-[56ch]">{project.summary}</p>
        </header>
        <div className="wrap">
          <div className="overflow-hidden rounded-2xl [&>*]:lg:aspect-[2/1]">
            <ProjectPicture preload project={project} sizes="(min-width: 1280px) 1280px, 92vw" />
          </div>
        </div>
        <div className="wrap band grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <dl className="lg:sticky lg:top-32">
              {facts.map(([label, value]) => (
                <div className="border-t border-rule py-4" key={label}>
                  <dt className="text-soft">{label}</dt>
                  <dd className="text-lg font-semibold">{value}</dd>
                </div>
              ))}
              {opening
                ? <OpenProject className="btn btn-main mt-4" href={opening.link} project={opening}>Open the live project</OpenProject>
                : project.link && <a className="btn btn-line mt-4" href={project.link} rel="noopener">Visit the live project</a>}
            </dl>
          </div>
          <div>
            {project.caseStudy && <RichContent data={project.caseStudy} />}
            {(project.features?.length ?? 0) > 0 && (
              <>
                <h2 className="mt-14 mb-6 text-3xl!">What we built</h2>
                <dl>
                  {project.features!.map((f) => (
                    <div className="grid gap-1 border-t border-rule py-5 sm:grid-cols-[14rem_1fr] sm:gap-8" key={f.id}>
                      <dt className="font-bold">{f.title}</dt>
                      <dd className="text-soft">{f.text}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
          </div>
        </div>
        {images.length > 0 && (
          <section className="band bg-mist">
            <div className="wrap">
              <h2 className="mb-12">A closer look</h2>
              <ul className={images.every((i) => i.phone) ? 'grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4' : 'grid gap-8 md:grid-cols-2'}>
                {images.map(({ caption, media, phone }) => (
                  <li data-reveal key={media.id}>
                    <figure className={phone ? 'mx-auto max-w-64' : ''}>
                      <Picture className={phone ? 'phone h-auto w-full' : 'h-auto w-full rounded-2xl'} media={media} sizes={phone ? '256px' : '(min-width: 768px) 46vw, 92vw'} />
                      {caption && <figcaption className="mt-4 text-soft">{caption}</figcaption>}
                    </figure>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {videos.length > 0 && (
          <section className="wrap band grid items-start gap-6 md:grid-cols-2">
            {videos.map((video) => <VideoPlayer key={video.embed} video={video} />)}
          </section>
        )}
      </article>
      {reviews.length > 0 && (
        <section className="band">
          <div className="wrap">
            <Heading>What the client says</Heading>
            <Testimonials items={reviews} />
          </div>
        </section>
      )}
      {others.length > 0 && (
        <section className="band">
          <div className="wrap">
            <Heading link={{ href: '/portfolio', label: 'See the full portfolio' }}>More work</Heading>
            <div className="grid gap-x-8 gap-y-12 md:grid-cols-2">{others.map((p) => <ProjectCard key={p.id} project={p} />)}</div>
          </div>
        </section>
      )}
      <p className="wrap py-14"><Link className="link" href={`/services/${project.service}`}>{`More about ${serviceLabel(project.service)}`}</Link></p>
      <CallToAction href={`/services/${project.service}#enquire`} whatsapp={whatsappURL(settings.whatsapp)} />
    </>
  )
}
