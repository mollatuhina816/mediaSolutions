import { readFile } from 'fs/promises'
import path from 'path'
import type { Payload } from 'payload'
import { fileURLToPath } from 'url'

import type { ServiceSlug } from '../content/serviceOptions'

type Seed = { detail: string; file: string; screens?: { alt: string; file: string }[]; title: string; whole?: boolean }

const SAMPLES: Partial<Record<ServiceSlug, Seed[]>> = {
  'web-development': [
    { title: 'MBAVidya', detail: 'MBA and PGDM admission guidance', file: 'mbavidya.mp4' },
    { title: 'MBBS Abroad', detail: 'College search for studying abroad', file: 'mbbsabroad.mp4' },
    { title: 'Aspiring Life Education', detail: 'College counselling for JEE and NEET', file: 'aspiringlife.mp4' },
    { title: 'Topper Study Notes', detail: 'Study material for NEET', file: 'topperstudynotes.mp4' },
  ],
  'app-development': [
    {
      title: 'Apna Deen', detail: 'Quran, prayer times and tasbih', file: 'apnadeen-app.mp4',
      screens: [
        { alt: 'Apna Deen Quran reader with a word-by-word translation', file: 'apnadeen-quran.webp' },
        { alt: 'Apna Deen chat with the Islamic AI Scholar', file: 'apnadeen-ai.webp' },
      ],
    },
    {
      title: 'KAZAN', detail: 'Restaurant menu and table builder', file: 'kazan-app.mp4',
      screens: [
        { alt: 'KAZAN dish screen with the price and an Add to table button', file: 'kazan-dish.webp' },
        { alt: 'KAZAN order list with several dishes', file: 'kazan-order.webp' },
      ],
    },
  ],
  studio: [
    { title: 'Inside our studio', detail: 'Lights, tripod and a large screen', file: 'studio-room.webp' },
    { title: 'Podcasts and interviews', detail: 'Two people, a microphone each', file: 'studio-two-people.webp' },
    { title: 'Talking videos', detail: 'One person, speaking to the camera', file: 'studio-talking.webp' },
    { title: 'Explainer videos', detail: 'With captions, maps and graphics', file: 'studio-explainer.webp', whole: true },
  ],
}

const read = async (name: string) => {
  const data = await readFile(path.join(path.dirname(fileURLToPath(import.meta.url)), 'samples', name))
  return { data, mimetype: name.endsWith('.mp4') ? 'video/mp4' : 'image/webp', name, size: data.length }
}

/** Adds the first service samples. A service that already has any, even hidden ones, is left alone. */
export const seedSamples = async (payload: Payload) => {
  const context = { skipRefresh: true }
  for (const [service, seeds] of Object.entries(SAMPLES) as [ServiceSlug, Seed[]][]) {
    if ((await payload.count({ collection: 'samples', where: { service: { equals: service } } })).totalDocs) continue
    for (const { file, screens = [], ...data } of seeds) {
      const ids: number[] = []
      for (const screen of screens) {
        const found = await payload.find({ collection: 'media', limit: 1, where: { alt: { equals: screen.alt } } })
        ids.push((found.docs[0] ?? (await payload.create({ collection: 'media', context, data: { alt: screen.alt }, file: await read(screen.file) }))).id)
      }
      await payload.create({ collection: 'samples', context, data: { ...data, screens: ids, service }, file: await read(file) })
    }
    payload.logger.info(`Added ${seeds.length} samples for ${service}`)
  }
}
