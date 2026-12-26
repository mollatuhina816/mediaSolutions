import type { CollectionConfig } from 'payload'

import { hasPreview, isLiveLink, LIVE_LINK_HELP, SUMMARY_MAX } from '../content/projectRules'
import { embedCheck } from '../endpoints/embedCheck'
import { projectImportEndpoints } from '../endpoints/projectImport'
import { reviewLinkEndpoints } from '../endpoints/reviewLink'
import { draftAccess, previewURL, seoFields, serviceField, slugField } from '../fields/shared'
import { refreshHooks } from '../hooks/revalidate'
import { createReviewLink, deleteReviewLink } from '../hooks/reviewLink'

export const Projects: CollectionConfig = {
  slug: 'projects',
  orderable: true,
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'service', 'previewVideo', 'featured', '_status', 'reviewLink'],
    components: { beforeListTable: ['/components/ReviewLinkList#ProjectTools'] },
    description: 'Drag rows to change the order on the website.',
    preview: (doc) => previewURL(`/portfolio/${doc.slug}`),
    livePreview: { url: ({ data }) => previewURL(`/portfolio/${data.slug}`) },
  },
  access: draftAccess,
  versions: { drafts: { autosave: { interval: 1500 } }, maxPerDoc: 25 },
  endpoints: [...projectImportEndpoints, ...reviewLinkEndpoints, embedCheck],
  hooks: {
    ...refreshHooks,
    afterChange: [createReviewLink, ...refreshHooks.afterChange],
    beforeDelete: [deleteReviewLink],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    serviceField({ required: true, index: true, admin: { position: 'sidebar' } }),
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Show on the homepage.' },
    },
    {
      name: 'reviewLink',
      type: 'ui',
      label: 'Review link',
      admin: {
        components: { Cell: '/components/ReviewLinkList#ReviewLinkCell', Field: '/components/ReviewLink#ReviewLink' },
        position: 'sidebar',
      },
    },
    { name: 'summary', type: 'textarea', required: true, maxLength: SUMMARY_MAX },
    // Drafts save without required fields. Publishing checks them all.
    { name: 'cover', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'previewVideo',
      type: 'upload',
      relationTo: 'previews',
      label: 'Preview video (2 seconds)',
      admin: {
        condition: (data) => hasPreview(data.service),
        description:
          'Plays silently over the cover on the website. MP4 (H.264), 2 seconds, up to 10 MB. To replace it, remove this one with the X and upload another.',
      },
    },
    {
      type: 'row',
      fields: [
        { name: 'client', type: 'text' },
        { name: 'year', type: 'number', min: 2000, max: 2100 },
        {
          name: 'link',
          type: 'text',
          label: 'Live link',
          admin: { description: 'Website and app projects open this address in a preview window on your site.' },
          validate: (value: null | string | undefined) =>
            !value || isLiveLink(value) || LIVE_LINK_HELP,
        },
      ],
    },
    { name: 'caseStudy', type: 'richText', label: 'Case study' },
    {
      name: 'features',
      type: 'array',
      labels: { singular: 'Feature', plural: 'What was built' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea' },
      ],
    },
    {
      name: 'media',
      type: 'array',
      label: 'Images',
      labels: { singular: 'Image', plural: 'Images' },
      fields: [
        { name: 'file', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', type: 'text' },
      ],
    },
    { name: 'videos', type: 'relationship', relationTo: 'videos', hasMany: true },
    seoFields,
  ],
}
