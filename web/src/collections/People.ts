import type { CollectionConfig } from 'payload'

import { approvedOrStaff, hasRole, isEditor } from '../access/roles'
import { REVIEW_LIMITS } from '../content/reviewRules'
import { reviewEndpoints } from '../endpoints/reviewSubmit'
import { draftAccess, publicAccess } from '../fields/shared'
import { refreshHooks } from '../hooks/revalidate'
import { removeReviewPhoto, syncReviewPhoto } from '../hooks/reviewPhoto'

export const Team: CollectionConfig = {
  slug: 'team',
  orderable: true,
  labels: { singular: 'Team member', plural: 'Team' },
  admin: { useAsTitle: 'name', group: 'Content', defaultColumns: ['name', 'role', '_status'] },
  access: draftAccess,
  versions: { drafts: true, maxPerDoc: 10 },
  hooks: refreshHooks,
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'role', type: 'text', required: true },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'bio', type: 'textarea', maxLength: 400 },
    { name: 'linkedin', type: 'text', label: 'LinkedIn link' },
  ],
}

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  orderable: true,
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'company', 'project', 'status', 'featured', 'createdAt'],
    description: 'Clients send these through a project’s review link. Approved ones appear on the Reviews page. Tick “Show on homepage” to feature one on the homepage too. Drag rows to change the order.',
  },
  access: { create: isEditor, delete: isEditor, read: approvedOrStaff, readVersions: isEditor, update: isEditor },
  endpoints: reviewEndpoints,
  versions: { drafts: false, maxPerDoc: 10 },
  hooks: {
    afterChange: [syncReviewPhoto, ...refreshHooks.afterChange],
    afterDelete: [removeReviewPhoto, ...refreshHooks.afterDelete],
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      required: true,
      index: true,
      defaultValue: 'pending',
      // The usual name was taken by the draft setting this replaces.
      enumName: 'enum_testimonials_review_status',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
      ],
      admin: { position: 'sidebar', description: 'Only approved reviews are public.' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Show on homepage',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Works once the review is approved. Every approved review is on the Reviews page.' },
    },
    {
      name: 'consentAt',
      type: 'date',
      label: 'Agreed to publishing on',
      access: { create: () => false, read: ({ req }) => hasRole(req.user, 'admin', 'editor'), update: () => false },
      admin: { condition: (data) => Boolean(data.consentAt), date: { pickerAppearance: 'dayAndTime' }, position: 'sidebar', readOnly: true },
    },
    { name: 'quote', type: 'textarea', label: 'Written review', required: true, maxLength: REVIEW_LIMITS.quote },
    { name: 'name', type: 'text', label: 'Full name', required: true, maxLength: REVIEW_LIMITS.name },
    { name: 'role', type: 'text', label: 'Designation', maxLength: REVIEW_LIMITS.role },
    { name: 'company', type: 'text', label: 'Company name', maxLength: REVIEW_LIMITS.company },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'project', type: 'relationship', relationTo: 'projects' },
  ],
}

export const Clients: CollectionConfig = {
  slug: 'clients',
  orderable: true,
  labels: { singular: 'Client logo', plural: 'Client logos' },
  admin: { useAsTitle: 'name', group: 'Content' },
  access: publicAccess,
  hooks: refreshHooks,
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'logo', type: 'upload', relationTo: 'media', required: true },
  ],
}
