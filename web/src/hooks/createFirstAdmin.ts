import type { Payload } from 'payload'

import { MIN_PASSWORD_LENGTH } from './userGuards'

const countUsers = async (payload: Payload) =>
  (await payload.count({ collection: 'users', overrideAccess: true })).totalDocs

/**
 * Creates the first Admin from ADMIN_EMAIL and ADMIN_PASSWORD, only while there are no users.
 * With no users and a missing value it throws, which stops the release.
 * Messages name the variables and never include their values.
 */
export const createFirstAdmin = async (payload: Payload): Promise<void> => {
  if ((await countUsers(payload)) > 0) return

  const email = process.env.ADMIN_EMAIL?.trim()
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) {
    throw new Error('No users exist yet. Set ADMIN_EMAIL and ADMIN_PASSWORD, then deploy again.')
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`ADMIN_PASSWORD must have at least ${MIN_PASSWORD_LENGTH} characters.`)
  }

  try {
    await payload.create({
      collection: 'users',
      context: { bootstrapAdmin: true },
      data: { name: 'Admin', email, password, role: 'admin' },
      overrideAccess: true,
    })
    payload.logger.info('First Admin account created.')
  } catch {
    // Another server or build worker may have created the same account first.
    // The original error is not passed on, because it can contain the query's values.
    if ((await countUsers(payload)) > 0) return
    throw new Error('Could not create the first Admin. Check that ADMIN_EMAIL is a valid address.')
  }
}
