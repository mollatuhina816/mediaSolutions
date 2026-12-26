type BunnyVideo = { length?: number; status?: number }

const request = async (id: string, method: 'DELETE' | 'GET') => {
  const { BUNNY_API_KEY, BUNNY_LIBRARY_ID } = process.env
  if (!BUNNY_API_KEY || !BUNNY_LIBRARY_ID) return null
  return fetch(`https://video.bunnycdn.com/library/${BUNNY_LIBRARY_ID}/videos/${encodeURIComponent(id)}`, {
    method,
    headers: { AccessKey: BUNNY_API_KEY, Accept: 'application/json' },
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null)
}

/** Bunny reports 4 when every version is ready, and 5 or 6 when processing failed. */
export const readBunnyVideo = async (id: string) => {
  const res = await request(id, 'GET')
  if (!res?.ok) return null
  const { length, status } = (await res.json()) as BunnyVideo
  return {
    duration: length || undefined,
    processing: status === 4 ? 'ready' : status === 5 || status === 6 ? 'failed' : 'working',
  } as const
}

export const deleteBunnyVideo = async (id: string) => {
  const res = await request(id, 'DELETE')
  return res === null || res.ok || res.status === 404
}
