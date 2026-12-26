import type { FieldAccess, GlobalConfig } from 'payload'

import { hasRole, isEditor } from '../access/roles'
import { SERVICE_OPTIONS } from '../content/serviceOptions'
import { refreshGlobal } from '../hooks/revalidate'

const staffOnly: FieldAccess = ({ req }) => hasRole(req.user, 'admin', 'editor', 'sales')
const link = (name: string, label: string) => ({
  name,
  label,
  type: 'text' as const,
  validate: (value: null | string | undefined) =>
    !value || /^https:\/\/\S+\.\S+$/.test(value) || 'Start the link with https://',
})

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Site settings',
  admin: { group: 'Settings' },
  access: { read: () => true, update: isEditor },
  hooks: { afterChange: [refreshGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contact',
          fields: [
            { type: 'row', fields: [{ name: 'phone', type: 'text' }, { name: 'whatsapp', type: 'text', label: 'WhatsApp number' }] },
            { name: 'email', type: 'email', label: 'Public email' },
            {
              name: 'enquiryEmail',
              type: 'email',
              label: 'Send enquiry alerts to',
              access: { read: staffOnly },
              admin: { description: 'Not shown on the website. The public email is used when this is blank.' },
            },
            { name: 'address', type: 'textarea' },
            { name: 'hours', type: 'text', label: 'Opening hours' },
            {
              type: 'row',
              fields: [
                { name: 'latitude', type: 'number', min: -90, max: 90 },
                { name: 'longitude', type: 'number', min: -180, max: 180 },
              ],
            },
          ],
        },
        {
          label: 'Social links',
          fields: [
            link('instagram', 'Instagram'),
            link('facebook', 'Facebook'),
            link('linkedin', 'LinkedIn'),
            link('youtube', 'YouTube'),
          ],
        },
        {
          label: 'Powered by',
          description: 'The partner company shown at the bottom of every page. Leave both blank to hide it.',
          fields: [
            { name: 'partnerName', type: 'text', label: 'Company name', maxLength: 100 },
            {
              name: 'partnerLogo',
              type: 'upload',
              relationTo: 'media',
              label: 'Company logo',
              admin: { description: 'Shown on a white background.' },
            },
          ],
        },
        {
          label: 'Pictures and video',
          fields: [
            {
              name: 'showreel',
              type: 'relationship',
              relationTo: 'videos',
              admin: { description: 'The homepage shows this section once a video is chosen.' },
            },
            { name: 'studioPhotos', type: 'upload', relationTo: 'media', hasMany: true, admin: { description: 'Real photos of your studio, shown on the Studio page.' } },
            {
              name: 'banners',
              type: 'array',
              label: 'Service banners',
              labels: { singular: 'Banner', plural: 'Banners' },
              fields: [
                { name: 'service', type: 'select', required: true, options: [...SERVICE_OPTIONS] },
                { name: 'image', type: 'upload', relationTo: 'media', required: true },
              ],
            },
          ],
        },
        {
          label: 'Tracking',
          description: 'Loads only after a visitor agrees. The cookie notice appears once either ID is filled in.',
          fields: [
            {
              name: 'metaPixelId',
              type: 'text',
              label: 'Meta Pixel ID',
              validate: (v: null | string | undefined) => !v || /^\d{5,20}$/.test(v) || 'Numbers only.',
            },
            {
              name: 'googleAnalyticsId',
              type: 'text',
              label: 'Google Analytics ID',
              validate: (v: null | string | undefined) => !v || /^G-[A-Z0-9]{4,15}$/.test(v) || 'It looks like G-XXXXXXX.',
            },
          ],
        },
      ],
    },
  ],
}
