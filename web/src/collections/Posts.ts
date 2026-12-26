import type { CollectionConfig } from 'payload'

import { draftAccess, previewURL, publicAccess, seoFields, slugField } from '../fields/shared'
import { refreshHooks } from '../hooks/revalidate'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Article', plural: 'Blog articles' },
  defaultSort: '-publishedAt',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'category', 'publishedAt', '_status'],
    preview: (doc) => previewURL(`/blog/${doc.slug}`),
    livePreview: { url: ({ data }) => previewURL(`/blog/${data.slug}`) },
  },
  access: draftAccess,
  versions: { drafts: { autosave: { interval: 1500 } }, maxPerDoc: 25 },
  hooks: {
    ...refreshHooks,
    beforeChange: [
      ({ data }) => {
        if (data._status === 'published' && !data.publishedAt) data.publishedAt = new Date().toISOString()
        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    { name: 'excerpt', type: 'textarea', required: true, maxLength: 240, label: 'Summary' },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'body', type: 'richText', required: true },
    { name: 'category', type: 'relationship', relationTo: 'categories', required: true, admin: { position: 'sidebar' } },
    { name: 'author', type: 'text', defaultValue: 'Aspiring Media Solutions', admin: { position: 'sidebar' } },
    {
      name: 'publishedAt',
      type: 'date',
      index: true,
      label: 'Publish date',
      admin: { position: 'sidebar', description: 'Shown on the article. Set when you first publish, if blank.' },
    },
    seoFields,
  ],
}

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Blog category', plural: 'Blog categories' },
  admin: { useAsTitle: 'title', group: 'Content' },
  access: publicAccess,
  hooks: refreshHooks,
  fields: [{ name: 'title', type: 'text', required: true, unique: true }, slugField()],
}
