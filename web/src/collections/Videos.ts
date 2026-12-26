import type { CollectionConfig } from 'payload'

import { createVideoUpload } from '../endpoints/videoUpload'
import { videoWebhook } from '../endpoints/videoWebhook'
import { publicAccess, serviceField } from '../fields/shared'
import { preventDeleteInUse } from '../hooks/preventDeleteInUse'
import { refreshAfterChange } from '../hooks/revalidate'
import { deleteBunnyVideo, readBunnyVideo } from '../lib/bunny'

export const youtubeID = (url?: null | string) =>
  url?.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/)?.[1]

export const Videos: CollectionConfig = {
  slug: 'videos',
  admin: { useAsTitle: 'title', group: 'Files', defaultColumns: ['title', 'source', 'processing', 'updatedAt'] },
  access: publicAccess,
  endpoints: [
    { path: '/upload-ticket', method: 'post', handler: createVideoUpload },
    { path: '/webhook', method: 'post', handler: videoWebhook },
  ],
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        if (data.source === 'bunny' && data.bunnyVideoId && !req.context.fromWebhook) {
          Object.assign(data, await readBunnyVideo(data.bunnyVideoId))
        }
        return data
      },
    ],
    afterChange: [refreshAfterChange],
    beforeDelete: [preventDeleteInUse('videos')],
    afterDelete: [
      async ({ doc, req }) => {
        if (doc.bunnyVideoId && !(await deleteBunnyVideo(doc.bunnyVideoId))) {
          req.payload.logger.warn(`Video ${doc.bunnyVideoId} is still stored at Bunny Stream`)
        }
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'source',
      type: 'radio',
      required: true,
      defaultValue: 'bunny',
      options: [
        { label: 'Upload a file', value: 'bunny' },
        { label: 'YouTube link', value: 'youtube' },
      ],
    },
    {
      name: 'bunnyVideoId',
      type: 'text',
      label: 'Video file',
      admin: {
        condition: (data) => data.source !== 'youtube',
        components: { Field: '/components/VideoUpload#VideoUpload' },
      },
      validate: (value: null | string | undefined, { data }: { data: { source?: string } }) =>
        data.source === 'youtube' || Boolean(value) || 'Upload a video first.',
    },
    {
      name: 'youtubeUrl',
      type: 'text',
      label: 'YouTube link',
      admin: { condition: (data) => data.source === 'youtube' },
      validate: (value: null | string | undefined, { data }: { data: { source?: string } }) =>
        data.source !== 'youtube' || Boolean(youtubeID(value)) || 'Paste a full YouTube link.',
    },
    {
      name: 'poster',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Shown before the video plays. Leave blank to use a frame from the video.' },
    },
    serviceField({ admin: { position: 'sidebar' } }),
    {
      name: 'orientation',
      type: 'select',
      defaultValue: 'landscape',
      required: true,
      options: [
        { label: 'Wide (16:9)', value: 'landscape' },
        { label: 'Vertical (9:16)', value: 'portrait' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'duration', type: 'number', label: 'Length in seconds', admin: { position: 'sidebar', readOnly: true } },
    {
      name: 'processing',
      type: 'select',
      options: [
        { label: 'Being prepared', value: 'working' },
        { label: 'Ready', value: 'ready' },
        { label: 'Failed', value: 'failed' },
      ],
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
}
