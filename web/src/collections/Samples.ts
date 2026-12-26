import path from 'path'
import { fileURLToPath } from 'url'

import type { CollectionBeforeValidateHook, CollectionConfig } from 'payload'

import { hasRole } from '../access/roles'
import { publicAccess, serviceField } from '../fields/shared'
import { checkVideo, refuseFile } from '../hooks/checkVideo'
import { refreshHooks } from '../hooks/revalidate'

const MAX_SECONDS = 30

const readFacts: CollectionBeforeValidateHook = async ({ data, req }) => {
  if (!req.file || !data) return data
  if (!req.file.mimetype.startsWith('video/')) return { ...data, seconds: null }
  const { height, seconds, width } = await checkVideo(req.file, 30)
  if (seconds > MAX_SECONDS + 0.5) throw refuseFile(`This video is ${seconds} seconds long. Samples can be up to ${MAX_SECONDS} seconds.`)
  return { ...data, height, seconds, width }
}

export const Samples: CollectionConfig = {
  slug: 'samples',
  orderable: true,
  labels: { singular: 'Service sample', plural: 'Service samples' },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'service', 'filename', 'shown'],
    listSearchableFields: ['title', 'filename'],
    description:
      'Pictures and short silent videos that take turns in each service section, on the homepage and the service pages. Drag rows to change the order.',
  },
  access: {
    ...publicAccess,
    read: ({ req }) => hasRole(req.user, 'admin', 'editor') || { shown: { equals: true } },
  },
  hooks: { ...refreshHooks, beforeValidate: [readFacts] },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 60, admin: { description: 'Shown on the sample, such as the project name.' } },
    { name: 'detail', type: 'text', label: 'Short line below the title', maxLength: 80 },
    {
      name: 'whole',
      type: 'checkbox',
      defaultValue: false,
      label: 'Show the whole picture',
      admin: { description: 'Samples fill their box, so the edges can be cut off. Tick this when the edges matter. Meta Ads and phone recordings are always shown whole.' },
    },
    {
      name: 'screens',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      maxRows: 2,
      label: 'Side screens',
      admin: { condition: (data) => data.service === 'app-development', description: 'Up to two phone screenshots, shown on either side of the sample.' },
    },
    serviceField({ required: true, index: true, admin: { position: 'sidebar' } }),
    { name: 'shown', type: 'checkbox', defaultValue: true, label: 'Show on the website', admin: { position: 'sidebar' } },
    { name: 'seconds', type: 'number', label: 'Length in seconds', admin: { condition: (data) => Boolean(data.seconds), position: 'sidebar', readOnly: true } },
  ],
  upload: {
    // Used only on a computer without R2 settings, like the images.
    staticDir: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../media/samples'),
    bulkUpload: true,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4'],
    adminThumbnail: 'large',
    imageSizes: [{ name: 'large', width: 1600, withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 82 } } }],
  },
}
