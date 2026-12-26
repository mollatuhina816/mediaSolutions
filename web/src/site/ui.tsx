import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import { PROCESS } from '@/content/services'
import { serviceLabel } from '@/content/serviceOptions'
import type { Media, Post, Project } from '@/payload-types'

import { asMedia, asOpening, asPreview } from './content'
import { OpenProject } from './OpenProject'
import { PreviewClip } from './PreviewClip'

export const Rising = ({ text }: { text: string }) => (
  <>
    {text.split(' ').map((word, i) => (
      <React.Fragment key={i}>
        <span className="rise">
          <span style={{ '--i': i } as React.CSSProperties}>{word}</span>
        </span>{' '}
      </React.Fragment>
    ))}
  </>
)

export const Heading = ({ children, lead, link }: { children: React.ReactNode; lead?: string; link?: { href: string; label: string } }) => (
  <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 lg:mb-14" data-reveal>
    <div className="max-w-3xl">
      <h2>{children}</h2>
      {lead && <p className="lead mt-4 max-w-[56ch]">{lead}</p>}
    </div>
    {link && (
      <Link className="link" href={link.href}>
        {link.label}
      </Link>
    )}
  </div>
)

export const PageIntro = ({ children, lead, title }: { children?: React.ReactNode; lead?: string; title: string }) => (
  <div className="wrap pt-14 pb-12 lg:pt-24 lg:pb-16">
    <h1 className="max-w-[17ch]">
      <Rising text={title} />
    </h1>
    {lead && <p className="lead mt-6 max-w-[56ch]">{lead}</p>}
    {children}
  </div>
)

export const Picture = ({ className, media, preload, sizes }: { className?: string; media: Media; preload?: boolean; sizes: string }) => (
  <Image
    alt={media.alt}
    className={className}
    height={media.height ?? 900}
    preload={preload}
    sizes={sizes}
    src={media.url!}
    style={{ objectPosition: `${media.focalX ?? 50}% ${media.focalY ?? 50}%` }}
    width={media.width ?? 1600}
  />
)

const tall = (media: Media | null) => Boolean(media && (media.height ?? 0) > (media.width ?? 0) * 1.4)

type PictureProps = { preload?: boolean; project: Partial<Pick<Project, 'media' | 'previewVideo' | 'service'>> & Pick<Project, 'cover'>; sizes: string }

/** The cover, with the project's short video playing over it when there is one. */
export const ProjectPicture = (props: PictureProps) => {
  const preview = asPreview(props.project)
  if (!preview) return <ProjectStill {...props} />
  return (
    <div className="relative aspect-[4/3] overflow-hidden [&>:first-child]:aspect-auto [&>:first-child]:size-full">
      <ProjectStill {...props} />
      <PreviewClip key={preview.src} {...preview} />
    </div>
  )
}

/** Phone screenshots sit in phone frames; wide pictures fill the area. */
const ProjectStill = ({ preload, project, sizes }: PictureProps) => {
  const cover = asMedia(project.cover)
  if (!cover) return <div className="aspect-[4/3] bg-gold-soft" />
  if (!tall(cover)) return <Picture className="aspect-[4/3] w-full object-cover" media={cover} preload={preload} sizes={sizes} />
  const others = (project.media ?? []).map((m) => asMedia(m.file)).filter((m): m is Media => tall(m) && m!.id !== cover.id)
  return (
    <div className="flex aspect-[4/3] items-start justify-center gap-[5%] overflow-hidden bg-gradient-to-b from-gold-soft to-mist pt-[9%]">
      {[others[0], cover, others[1]].map(
        (media, i) =>
          media && (
            <Picture
              className={`phone h-auto w-[27%] ${i === 1 ? '' : 'mt-[9%]'}`}
              key={media.id}
              media={media}
              preload={preload}
              sizes="(min-width: 1024px) 200px, 27vw"
            />
          ),
      )}
    </div>
  )
}

const cardLink = 'after:absolute after:inset-0 decoration-gold decoration-2 underline-offset-4 group-hover:underline'

/** Websites and apps with a live link open in the preview window; everything else opens its case study. */
export const ProjectCard = ({ project }: { project: Project }) => {
  const opening = asOpening(project)
  const page = `/portfolio/${project.slug}`
  return (
    <article className="group relative">
      <div className="overflow-hidden rounded-2xl">
        <div className="transition-transform duration-500 group-hover:scale-[1.03]">
          <ProjectPicture project={project} sizes="(min-width: 1024px) 40vw, 92vw" />
        </div>
      </div>
      <h3 className="mt-5">
        {opening
          ? <OpenProject className={cardLink} href={page} project={opening}>{project.title}</OpenProject>
          : <Link className={cardLink} href={page}>{project.title}</Link>}
      </h3>
      <p className="mt-1 text-soft">{[serviceLabel(project.service), project.client].filter(Boolean).join(' for ')}</p>
    </article>
  )
}

type PostSummary = Pick<Post, 'category' | 'cover' | 'excerpt' | 'id' | 'publishedAt' | 'slug' | 'title'>

export const formatDate = (value?: null | string) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata', year: 'numeric' }) : ''

export const categoryName = (post: Pick<Post, 'category'>) =>
  post.category && typeof post.category === 'object' ? post.category.title : ''

export const PostRow = ({ post }: { post: PostSummary }) => {
  const cover = asMedia(post.cover)
  return (
    <article className="group relative grid gap-x-10 gap-y-4 border-t border-rule py-8 md:grid-cols-[13rem_1fr_auto] md:items-start">
      <p className="text-soft">
        <span className="font-semibold text-gold-deep">{categoryName(post)}</span>
        <br />
        <time dateTime={post.publishedAt ?? undefined}>{formatDate(post.publishedAt)}</time>
      </p>
      <div>
        <h3 className="text-2xl! lg:text-3xl!">
          <Link className="after:absolute after:inset-0 decoration-gold decoration-2 underline-offset-4 group-hover:underline" href={`/blog/${post.slug}`}>
            {post.title}
          </Link>
        </h3>
        <p className="mt-3 max-w-[62ch] text-soft">{post.excerpt}</p>
      </div>
      {cover && <Picture className="aspect-[4/3] w-44 rounded-xl object-cover" media={cover} sizes="176px" />}
    </article>
  )
}

export const Process = ({ plain = false }: { plain?: boolean }) => (
  <section className={plain ? 'band' : 'band bg-mist'}>
    <div className="wrap">
      <Heading lead="The same four steps, whether it is a website, an app or a month of reels.">How we work</Heading>
      <div className="relative">
        <div aria-hidden="true" className="absolute top-0 left-[0.6875rem] h-full w-0.5 bg-rule lg:top-[0.6875rem] lg:left-0 lg:h-0.5 lg:w-full">
          <div className="size-full origin-top-left bg-gradient-to-b from-accent via-gold to-gold-bright lg:bg-gradient-to-r" data-draw />
        </div>
        <ol className="relative grid gap-10 lg:grid-cols-4 lg:gap-8">
          {PROCESS.map((step) => (
            <li className="pl-12 lg:pl-0" key={step.title}>
              <span aria-hidden="true" className="absolute left-0 mt-1 size-6 rounded-full border-[5px] border-accent bg-gold-bright ring-4 ring-gold/20 lg:static lg:mt-0 lg:block" />
              <h3 className="lg:mt-7">{step.title}</h3>
              <p className="mt-2 max-w-[34ch] text-soft">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </section>
)

export const CallToAction = ({ href = '/contact', whatsapp }: { href?: string; whatsapp: null | string }) => (
  <section className="on-night relative overflow-hidden border-t border-gold/30 bg-gradient-to-br from-night via-accent-deep to-accent text-white">
    <svg aria-hidden="true" className="absolute -right-24 -bottom-24 w-[46rem] max-w-none opacity-25" fill="none" viewBox="0 0 600 400">
      <path d="M20 250c60 130 330 90 520-150" stroke="#e8bc4c" strokeLinecap="round" strokeWidth="26" />
      <path d="m470 110 92-32-6 98z" fill="#e8bc4c" />
    </svg>
    <div className="wrap band relative">
      <h2 className="max-w-[16ch] text-[clamp(2.4rem,1.3rem+4.4vw,5rem)]!" data-reveal>
        Tell us what you want to make
      </h2>
      <p className="mt-6 max-w-[48ch] text-xl text-tint" data-reveal>
        A few lines are enough. We will reply with questions, ideas and an honest view of what it takes.
      </p>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link className="btn btn-gold" data-magnetic href={href}>
          Send an enquiry
        </Link>
        {whatsapp && (
          <a className="btn btn-ghost" href={whatsapp} rel="noopener">
            Message on WhatsApp
          </a>
        )}
      </div>
    </div>
  </section>
)
