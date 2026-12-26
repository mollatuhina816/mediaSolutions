/**
 * Loads the first real content. Run with: npm run seed
 * It only adds what is missing and never overwrites edits made in the admin panel.
 */
import config from '@payload-config'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { readFile } from 'fs/promises'
import path from 'path'
import { getPayload } from 'payload'
import { fileURLToPath } from 'url'

import { ARTICLES, CASE_STUDY, SCREENS } from './content'
import { seedSamples } from './samples'

const images = path.join(path.dirname(fileURLToPath(import.meta.url)), 'images')
const resolved = await config
const payload = await getPayload({ config })
const context = { skipRefresh: true }
const editorConfig = await editorConfigFactory.default({ config: resolved })
const rich = (markdown: string) => convertMarkdownToLexical({ editorConfig, markdown }) as never

const settings = await payload.findGlobal({ slug: 'settings', depth: 0 })
if (!settings.phone && !settings.email) {
  await payload.updateGlobal({
    slug: 'settings',
    context,
    data: {
      phone: '+91 90512 24240',
      whatsapp: '+91 90512 24240',
      email: 'connect@aspiringmediasolutions.in',
      address: 'BB 71, Shantipally, Naskarhat, Rajdanga, Kolkata 700107, West Bengal',
      latitude: 22.5153278,
      longitude: 88.3962493,
    },
  })
  payload.logger.info('Added contact details')
}

const missing = async (collection: 'albums' | 'posts' | 'projects', slug: string) =>
  (await payload.count({ collection, where: { slug: { equals: slug } } })).totalDocs === 0

if ((await missing('projects', CASE_STUDY.slug)) || (await missing('albums', 'telecaller-app-screens'))) {
  const ids: number[] = []
  for (const screen of SCREENS) {
    const found = await payload.find({ collection: 'media', limit: 1, where: { alt: { equals: screen.alt } } })
    const media =
      found.docs[0] ??
      (await payload.create({
        collection: 'media',
        context,
        data: { alt: screen.alt, caption: screen.caption },
        file: { data: await readFile(path.join(images, screen.file)), mimetype: 'image/jpeg', name: screen.file, size: 0 },
      }))
    ids.push(media.id)
  }
  if (await missing('projects', CASE_STUDY.slug)) {
    const { body, ...project } = CASE_STUDY
    await payload.create({
      collection: 'projects',
      context,
      data: {
        ...project,
        caseStudy: rich(body),
        cover: ids[0],
        media: ids.map((file) => ({ file })),
        _status: 'published',
      },
    })
    payload.logger.info('Added the Telecaller App project')
  }
  if (await missing('albums', 'telecaller-app-screens')) {
    await payload.create({
      collection: 'albums',
      context,
      data: {
        title: 'Telecaller App screens',
        slug: 'telecaller-app-screens',
        category: 'work',
        description: 'Four screens from the calling and attendance app we built for Innovation Education.',
        cover: ids[0],
        photos: ids.map((photo) => ({ photo })),
        _status: 'published',
      },
    })
    payload.logger.info('Added a gallery album')
  }
}

for (const { body, category, ...article } of ARTICLES) {
  if (!(await missing('posts', article.slug))) continue
  const found = await payload.find({ collection: 'categories', limit: 1, where: { title: { equals: category } } })
  const parent =
    found.docs[0] ?? (await payload.create({ collection: 'categories', context, data: { title: category, slug: '' } }))
  await payload.create({
    collection: 'posts',
    context,
    data: { ...article, body: rich(body), category: parent.id, _status: 'published' },
  })
  payload.logger.info(`Added article: ${article.title}`)
}

await seedSamples(payload)

payload.logger.info('Content is ready')
process.exit(0)
