import { sql } from '@payloadcms/db-postgres'
import type {
  CollectionBeforeChangeHook,
  CollectionBeforeDeleteHook,
  CollectionBeforeOperationHook,
  PayloadRequest,
} from 'payload'
import { APIError, Forbidden, ValidationError } from 'payload'

import { transactionDB } from '../lib/transaction'

export const MIN_PASSWORD_LENGTH = 12

/** Runs for create, update and password reset, so no route can skip the length rule. */
export const enforcePasswordRules: CollectionBeforeOperationHook = ({ args, operation }) => {
  if (!['create', 'update', 'updateByID', 'resetPassword'].includes(operation)) return args
  const password = (args as { data?: { password?: unknown } }).data?.password
  if (password === undefined || password === null || password === '') return args
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    throw new ValidationError({
      collection: 'users',
      errors: [
        { message: `Use at least ${MIN_PASSWORD_LENGTH} characters.`, path: 'password' },
      ],
    })
  }
  return args
}

/**
 * Payload lets an anonymous visitor register the first user while the table is empty.
 * Only the startup hook may do that here.
 */
export const blockAnonymousCreate: CollectionBeforeChangeHook = ({ data, operation, req }) => {
  if (operation === 'create' && !req.user && !req.context.bootstrapAdmin) {
    throw new Forbidden(req.t)
  }
  return data
}

/** Serialises admin changes, so two admins cannot remove each other at the same moment. */
const assertAnotherAdmin = async (req: PayloadRequest, id: number | string) => {
  const db = await transactionDB(req)
  await db?.execute(sql`select pg_advisory_xact_lock(726001)`)
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    overrideAccess: true,
    req,
    where: { and: [{ role: { equals: 'admin' } }, { id: { not_equals: id } }] },
  })
  if (totalDocs === 0) {
    throw new APIError('This is the last Admin account. Make someone else an Admin first.', 400, undefined, true)
  }
}

export const protectLastAdminOnChange: CollectionBeforeChangeHook = async ({
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (operation === 'update' && originalDoc?.role === 'admin' && data.role && data.role !== 'admin') {
    await assertAnotherAdmin(req, originalDoc.id)
  }
  return data
}

export const protectLastAdminOnDelete: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const user = await req.payload.findByID({ collection: 'users', id, overrideAccess: true, req })
  if (user.role === 'admin') await assertAnotherAdmin(req, id)
}
