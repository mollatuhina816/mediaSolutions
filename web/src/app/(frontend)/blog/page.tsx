import { getPosts, getPostTexts } from '@/site/content'
import { Filter } from '@/site/Filter'
import { pageMeta } from '@/site/seo'
import { categoryName, PageIntro, PostRow } from '@/site/ui'

export const metadata = pageMeta({
  title: 'Blog',
  description: 'Practical notes on websites, video, social media and ads from the team at Aspiring Media Solutions.',
  path: '/blog',
})

export default async function Blog() {
  const [posts, texts] = await Promise.all([getPosts(), getPostTexts()])
  const names = [...new Set(posts.map(categoryName).filter(Boolean))]
  return (
    <>
      <PageIntro lead="Short, practical notes from the work we do each week." title="Things we have learned" />
      <div className="wrap pb-28">
        <Filter
          className="border-b border-rule"
          empty={posts.length ? 'No articles match that search.' : 'The first articles are on their way.'}
          groups={names.map((name) => ({ label: name, value: name }))}
          items={posts.map((post) => ({ group: categoryName(post), key: post.id, node: <PostRow post={post} />, text: `${post.title} ${post.excerpt} ${categoryName(post)} ${texts.get(post.id) ?? ''}` }))}
          noun="articles"
          search={posts.length > 1 ? 'Search articles' : undefined}
        />
      </div>
    </>
  )
}
