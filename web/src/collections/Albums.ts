import type { CollectionConfig } from 'payload'

import { draftAccess, slugField } from '../fields/shared'
import { refreshHooks } from '../hooks/revalidate'

export const Albums: CollectionConfig = {
  slug: 'albums',
  orderable: true,
  labels: { singular: 'Gallery album', plural: 'Gallery albums' },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'category', '_status'],
    description: 'Drag rows to change the order on the website.',
  },
  access: draftAccess,
  versions: { drafts: true, maxPerDoc: 15 },
  hooks: refreshHooks,
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      name: 'category',
      type: 'select',
      required: true,
      defaultValue: 'work',
      options: [
        { label: 'Our work', value: 'work' },
        { label: 'Studio', value: 'studio' },
        { label: 'Behind the scenes', value: 'behind-the-scenes' },
        { label: 'Events', value: 'events' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'description', type: 'textarea', maxLength: 240 },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    {
      name: 'photos',
      type: 'array',
      labels: { singular: 'Photo', plural: 'Photos' },
      fields: [
        { name: 'photo', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', type: 'text' },
      ],
    },
    { name: 'videos', type: 'relationship', relationTo: 'videos', hasMany: true },
  ],
}
