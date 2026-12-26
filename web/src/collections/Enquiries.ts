import type { CollectionConfig } from 'payload'

import { hasRole, isAdmin } from '../access/roles'
import { serviceLabel } from '../content/serviceOptions'
import { serviceField } from '../fields/shared'
import { sendEnquiryAlert } from '../emails/enquiryAlert'

const isSales = ({ req }: { req: { user: Parameters<typeof hasRole>[0] } }) => hasRole(req.user, 'admin', 'sales')
const received = { readOnly: true }

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  defaultSort: '-createdAt',
  admin: {
    useAsTitle: 'name',
    group: 'Sales',
    defaultColumns: ['name', 'service', 'status', 'phone', 'createdAt'],
    listSearchableFields: ['name', 'email', 'phone', 'message'],
    hidden: ({ user }) => !['admin', 'sales'].includes((user as { role?: string } | null)?.role ?? ''),
  },
  // Enquiries arrive only through the website form, which checks them on the server.
  access: { create: () => false, delete: isAdmin, read: isSales, update: isSales },
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation === 'create') await sendEnquiryAlert(req, doc, serviceLabel(doc.service))
      },
    ],
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      required: true,
      index: true,
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Quote sent', value: 'quoted' },
        { label: 'Won', value: 'won' },
        { label: 'Lost', value: 'lost' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'notes', type: 'textarea', label: 'Internal notes', admin: { position: 'sidebar' } },
    { name: 'name', type: 'text', required: true, admin: received },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text', admin: received },
        { name: 'email', type: 'text', admin: received },
      ],
    },
    serviceField({ admin: received }),
    { name: 'preferredDate', type: 'date', label: 'Preferred studio date', admin: { ...received, condition: (d) => Boolean(d.preferredDate) } },
    { name: 'message', type: 'textarea', required: true, admin: received },
    { name: 'source', type: 'text', label: 'Sent from page', admin: { ...received, position: 'sidebar' } },
    { name: 'sender', type: 'text', index: true, hidden: true },
  ],
}
