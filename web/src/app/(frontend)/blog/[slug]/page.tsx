import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { asMedia, getPost, getPosts, getSettings } from '@/site/content'
import { RichContent } from '@/site/RichContent'
import { JsonLd, pageMeta, SITE_URL } from '@/site/seo'
import { whatsappURL } from '@/site/SiteFooter'
import { CallToAction, categoryName, formatDate, Picture, PostRow, Rising } from '@/site/ui'

type Props = { params: Promise<{ slug: string }> }

export const generateStaticParams = async () => (await getPosts()).map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug)
  if (!post) return {}
  return pageMeta({
    title: post.seo?.title || post.title,
    description: post.seo?.description || post.excerpt,
    image: asMedia(post.seo?.image) ?? asMedia(post.cover),
    path: `/blog/${post.slug}`,
    type: 'article',
  })
}

export default async function Article({ params }: Props) {
  const post = await getPost((await params).slug)
  if (!post) notFound()
  const [posts, settings] = await Promise.all([getPosts(), getSettings()])
  const cover = asMedia(post.cover)
  const others = posts.filter((p) => p.id !== post.id).slice(0, 2)
  return (
    <>
      <article className="pb-24">
        <header className="wrap max-w-[60rem]! pt-14 pb-10 lg:pt-20">
          <p className="mb-5 text-soft">
            <span className="font-semibold text-gold-deep">{categoryName(post)}</span>, <time dateTime={post.publishedAt ?? undefined}>{formatDate(post.publishedAt)}</time>
          </p>
          <h1 className="text-[clamp(2.2rem,1.4rem+3.2vw,4rem)]!"><Rising text={post.title} /></h1>
          <p className="lead mt-6">{post.excerpt}</p>
          {post.author && <p className="mt-6 font-semibold">{post.author}</p>}
        </header>
        {cover && (
          <div className="wrap mb-12"><Picture className="aspect-[2/1] w-full rounded-2xl object-cover" media={cover} preload sizes="(min-width: 1280px) 1280px, 92vw" /></div>
        )}
        <div className="wrap max-w-[60rem]!"><div className="max-w-[68ch] text-lg"><RichContent data={post.body} /></div></div>
      </article>
      {others.length > 0 && (
        <section className="wrap pb-24">
          <h2 className="mb-8 text-3xl!">Read next</h2>
          <div className="border-b border-rule">{others.map((p) => <PostRow key={p.id} post={p} />)}</div>
        </section>
      )}
      <CallToAction whatsapp={whatsappURL(settings.whatsapp)} />
      <JsonLd
        data={{
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt,
          image: cover ? new URL(cover.url!, SITE_URL).href : `${SITE_URL}/brand/share.jpg`,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          author: { '@type': 'Organization', name: post.author || 'Aspiring Media Solutions' },
          publisher: { '@id': `${SITE_URL}/#business` },
          mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
        }}
      />
    </>
  )
}
