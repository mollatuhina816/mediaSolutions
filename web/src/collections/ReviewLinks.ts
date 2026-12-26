import type { CollectionConfig } from 'payload'

const never = () => false

/**
 * One private review address per project. It is kept apart from the project, so that the token is
 * never part of a project's API response, drafts or older versions. The API refuses everyone: the
 * admin panel uses the endpoints in endpoints/reviewLink.ts.
 */
export const ReviewLinks: CollectionConfig = {
  slug: 'review-links',
  admin: { hidden: true },
  access: { create: never, delete: never, read: never, update: never },
  lockDocuments: false,
  fields: [
    { name: 'project', type: 'relationship', relationTo: 'projects', required: true, unique: true, index: true },
    { name: 'token', type: 'text', required: true, unique: true, index: true },
    { name: 'enabled', type: 'checkbox', required: true, defaultValue: true },
  ],
}
