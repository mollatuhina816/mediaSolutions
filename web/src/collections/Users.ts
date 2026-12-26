import type { CollectionConfig } from 'payload'

import { hasRole, isAdmin, isAdminField, isAdminOrSelf } from '../access/roles'
import { twoStepEndpoints } from '../endpoints/twoStep'
import { twoStepLogin } from '../hooks/twoStepLogin'
import {
  blockAnonymousCreate,
  enforcePasswordRules,
  protectLastAdminOnChange,
  protectLastAdminOnDelete,
} from '../hooks/userGuards'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'name',
    group: 'Settings',
    defaultColumns: ['name', 'email', 'role'],
  },
  access: {
    admin: ({ req }) => hasRole(req.user, 'admin', 'editor', 'sales'),
    create: isAdmin,
    delete: isAdmin,
    read: isAdminOrSelf,
    unlock: isAdmin,
    update: isAdminOrSelf,
  },
  auth: {
    // Browsers still accept secure cookies on localhost.
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
    forgotPassword: { expiration: 60 * 60 * 1000 },
    lockTime: 15 * 60 * 1000,
    maxLoginAttempts: 5,
    tokenExpiration: 8 * 60 * 60,
  },
  endpoints: twoStepEndpoints,
  hooks: {
    beforeLogin: [twoStepLogin],
    beforeOperation: [enforcePasswordRules],
    beforeChange: [blockAnonymousCreate, protectLastAdminOnChange],
    beforeDelete: [protectLastAdminOnDelete],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
        { label: 'Sales', value: 'sales' },
      ],
      access: { create: isAdminField, update: isAdminField },
    },
    {
      name: 'twoStep',
      type: 'ui',
      label: 'Two-step sign-in',
      admin: { components: { Field: '/components/TwoStepSetup#TwoStepSetup' }, disableListColumn: true },
    },
    {
      name: 'twoStepEnabled',
      type: 'checkbox',
      label: 'Two-step sign-in',
      defaultValue: false,
      admin: { hidden: true },
      access: { create: () => false, update: () => false },
    },
    // Written only by the two-step endpoints, and never returned by the API.
    { name: 'twoStepSecret', type: 'text', hidden: true, access: { create: () => false, read: () => false, update: () => false } },
    { name: 'twoStepRecovery', type: 'json', hidden: true, access: { create: () => false, read: () => false, update: () => false } },
    { name: 'twoStepLastStep', type: 'number', hidden: true, access: { create: () => false, read: () => false, update: () => false } },
  ],
}
