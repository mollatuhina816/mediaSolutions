import { readFile } from 'fs/promises'
import { APIError, type PayloadRequest } from 'payload'

import { readMP4, type VideoFacts } from '../lib/mp4'

export const refuseFile = (message: string) => new APIError(message, 400, undefined, true)

/** Reads a new MP4 and refuses one that is too large or that some browsers cannot play. */
export const checkVideo = async (file: NonNullable<PayloadRequest['file']>, maxMB: number): Promise<VideoFacts> => {
  // Files that went straight to R2 arrive here as a temporary file.
  const bytes = file.tempFilePath ? await readFile(file.tempFilePath) : file.data
  if (bytes.length > maxMB * 1024 * 1024) throw refuseFile(`This video is over ${maxMB} MB. Export a smaller one.`)
  const video = readMP4(bytes)
  if (!video) throw refuseFile('This video could not be read. Export it again as MP4 (H.264).')
  if (!['avc1', 'avc3'].includes(video.codec)) throw refuseFile('Some browsers cannot play this video. Export it as MP4 with the H.264 format.')
  return { ...video, seconds: Math.round(video.seconds * 100) / 100 }
}
