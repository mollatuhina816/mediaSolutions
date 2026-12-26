import { createHash } from 'crypto'
import type { PayloadHandler } from 'payload'

import { hasRole } from '../access/roles'

const TICKET_SECONDS = 6 * 60 * 60

/**
 * Creates an empty video at Bunny Stream and returns a signature that is valid for that video only.
 * The browser then uploads straight to Bunny, so the API key never leaves the server.
 */
export const createVideoUpload: PayloadHandler = async (req) => {
  if (!hasRole(req.user, 'admin', 'editor')) {
    return Response.json({ error: 'Not allowed.' }, { status: 403 })
  }
  const libraryId = process.env.BUNNY_LIBRARY_ID
  const apiKey = process.env.BUNNY_API_KEY
  if (!libraryId || !apiKey) {
    return Response.json({ error: 'Bunny Stream is not set up yet.' }, { status: 503 })
  }

  const body = (await req.json?.().catch(() => null)) as { title?: unknown } | null
  const title = typeof body?.title === 'string' ? body.title.trim().slice(0, 200) : ''
  const created = await fetch(`https://video.bunnycdn.com/library/${libraryId}/videos`, {
    method: 'POST',
    headers: { AccessKey: apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ title: title || 'Untitled video' }),
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null)
  if (!created?.ok) {
    req.payload.logger.error(`Bunny Stream refused a new video (status ${created?.status ?? 'none'})`)
    return Response.json({ error: 'Bunny Stream did not accept the video.' }, { status: 502 })
  }

  const { guid } = (await created.json()) as { guid: string }
  const expires = Math.floor(Date.now() / 1000) + TICKET_SECONDS
  const signature = createHash('sha256').update(`${libraryId}${apiKey}${expires}${guid}`).digest('hex')
  return Response.json({ expires, libraryId, signature, videoId: guid })
}
