import path from 'path'
import { fileURLToPath } from 'url'

import type { CollectionConfig } from 'payload'

import { hasRole } from '../access/roles'
import { publicAccess } from '../fields/shared'
import { preventDeleteInUse } from '../hooks/preventDeleteInUse'
import { refreshAfterChange } from '../hooks/revalidate'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Image', plural: 'Images' },
  admin: { group: 'Files', defaultColumns: ['filename', 'alt', 'updatedAt'] },
  access: {
    ...publicAccess,
    // The photo of someone whose review is not approved must not turn up in public lists.
    read: ({ req }) =>
      hasRole(req.user, 'admin', 'editor', 'sales') || { or: [{ reviewPhoto: { exists: false } }, { reviewPhoto: { equals: 'shown' } }] },
  },
  hooks: { afterChange: [refreshAfterChange], beforeDelete: [preventDeleteInUse('media')] },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Description of the image',
      admin: { description: 'Read aloud to people who cannot see the image. Say what it shows.' },
    },
    { name: 'caption', type: 'text' },
    // Set by the review form and by approving or rejecting a review. Blank for every other picture.
    {
      name: 'reviewPhoto',
      type: 'select',
      options: ['hidden', 'shown'],
      access: { create: () => false, update: () => false },
      admin: { hidden: true },
    },
  ],
  upload: {
    // Used only on a computer without R2 settings. A fixed path works wherever the server is started from.
    staticDir: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../media'),
    bulkUpload: true,
    focalPoint: true,
    adminThumbnail: 'card',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    imageSizes: [
      { name: 'card', width: 640, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'large', width: 1600, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'share', width: 1200, height: 630, formatOptions: { format: 'jpeg', options: { quality: 82 } } },
    ],
  },
}
