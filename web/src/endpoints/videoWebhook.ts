import type { PayloadHandler } from 'payload'

import { readBunnyVideo } from '../lib/bunny'

/**
 * Bunny calls this when a video finishes processing. The message itself is not trusted: it only
 * prompts the server to ask Bunny about a video that already exists here.
 */
export const videoWebhook: PayloadHandler = async (req) => {
  const body = (await req.json?.().catch(() => null)) as { VideoGuid?: unknown } | null
  if (typeof body?.VideoGuid !== 'string') return Response.json({ ok: false }, { status: 400 })
  const { docs } = await req.payload.find({
    collection: 'videos',
    limit: 1,
    overrideAccess: true,
    where: { bunnyVideoId: { equals: body.VideoGuid } },
  })
  const info = docs[0] && (await readBunnyVideo(body.VideoGuid))
  if (docs[0] && info && (info.processing !== docs[0].processing || info.duration !== docs[0].duration)) {
    await req.payload.update({
      collection: 'videos',
      id: docs[0].id,
      context: { fromWebhook: true },
      data: info,
      overrideAccess: true,
    })
  }
  return Response.json({ ok: true })
}
