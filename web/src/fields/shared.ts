import type { CollectionConfig, Field, GroupField, TextField } from 'payload'

import { isEditor, publishedOrStaff } from '../access/roles'
import { SERVICE_OPTIONS } from '../content/serviceOptions'

export const slugify = (value: string) =>
  value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f'’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90)

export const slugField = (from = 'title'): TextField => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: { position: 'sidebar', description: 'The page address. Leave blank to create it from the title.' },
  hooks: { beforeValidate: [({ data, value }) => slugify(value || data?.[from] || '') || value] },
})

export const serviceField = (overrides: Partial<Extract<Field, { type: 'select' }>> = {}): Field =>
  ({ name: 'service', type: 'select', options: [...SERVICE_OPTIONS], ...overrides }) as Field

export const seoFields: GroupField = {
  name: 'seo',
  type: 'group',
  label: 'Search and sharing',
  admin: { description: 'Optional. The title, summary and cover are used when these are blank.' },
  fields: [
    { name: 'title', type: 'text', maxLength: 70 },
    { name: 'description', type: 'textarea', maxLength: 170 },
    { name: 'image', type: 'upload', relationTo: 'media' },
  ],
}

/** Editors write; the public reads published entries only. */
export const draftAccess: CollectionConfig['access'] = {
  create: isEditor,
  delete: isEditor,
  read: publishedOrStaff,
  readVersions: isEditor,
  update: isEditor,
}

/** For content without drafts. */
export const publicAccess: CollectionConfig['access'] = {
  create: isEditor,
  delete: isEditor,
  read: () => true,
  update: isEditor,
}

export const previewURL = (path: string) => `/preview?path=${encodeURIComponent(path)}`
