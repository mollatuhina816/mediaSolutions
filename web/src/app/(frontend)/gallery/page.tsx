import { asMedia, asPlayable, getAlbums } from '@/site/content'
import { Filter } from '@/site/Filter'
import { PhotoGrid } from '@/site/PhotoGrid'
import { pageMeta } from '@/site/seo'
import { PageIntro } from '@/site/ui'
import { VideoPlayer } from '@/site/VideoPlayer'

export const metadata = pageMeta({
  title: 'Gallery',
  description: 'Photos and videos from our work, our studio and behind the scenes at Aspiring Media Solutions, Kolkata.',
  path: '/gallery',
})

const GROUPS = [
  { label: 'Our work', value: 'work' },
  { label: 'Studio', value: 'studio' },
  { label: 'Behind the scenes', value: 'behind-the-scenes' },
  { label: 'Events', value: 'events' },
]

export default async function Gallery() {
  const albums = await getAlbums()
  const items = albums.map((album) => {
    const photos = (album.photos ?? []).flatMap((p) => {
      const media = asMedia(p.photo)
      return media ? [{ alt: media.alt, caption: p.caption || media.caption, height: media.height ?? 900, url: media.url!, width: media.width ?? 1200 }] : []
    })
    const videos = (album.videos ?? []).map(asPlayable).filter((v) => v !== null)
    return {
      group: album.category,
      key: album.id,
      node: (
        <section className="border-t border-rule pt-10" id={album.slug}>
          <h2 className="text-3xl!">{album.title}</h2>
          {album.description && <p className="lead mt-3 mb-8 max-w-[56ch]">{album.description}</p>}
          {photos.length > 0 && <PhotoGrid photos={photos} title={album.title} />}
          {videos.length > 0 && (
            <div className="mt-4 grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
              {videos.map((v) => <VideoPlayer key={v.embed} video={v} />)}
            </div>
          )}
        </section>
      ),
    }
  })
  return (
    <>
      <PageIntro lead="Photos and videos from finished work, the studio and the days in between." title="Gallery" />
      <div className="wrap pb-28">
        <Filter className="grid gap-20" empty="The first albums are on their way." groups={GROUPS} items={items} noun="albums" />
      </div>
    </>
  )
}
