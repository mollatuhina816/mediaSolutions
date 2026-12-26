import { sql } from '@payloadcms/db-postgres'
import type { CollectionBeforeLoginHook, PayloadRequest } from 'payload'
import { APIError } from 'payload'

import { hashRecovery, matchCode } from '../lib/twoStep'
import { transactionDB } from '../lib/transaction'

export const CODE_COOKIE = 'ams-code'
const MAX_FAILS = 5
const LOCK_MS = 15 * 60 * 1000

type Secrets = {
  id: number | string
  twoStepEnabled?: boolean | null
  twoStepLastStep?: null | number
  twoStepRecovery?: null | string[]
  twoStepSecret?: null | string
}

const refuse = (message: string) => new APIError(message, 401, undefined, true)

/** Checks an app code or a recovery code, and returns what must be saved so it cannot be reused. */
export const checkCode = (req: PayloadRequest, user: Secrets, raw: string) => {
  const code = raw.trim()
  if (/^\d{6}$/.test(code)) {
    const step = matchCode(req.payload.decrypt(user.twoStepSecret!), code, user.twoStepLastStep ?? 0)
    return step === null ? null : { twoStepLastStep: step }
  }
  const hash = hashRecovery(code)
  const left = user.twoStepRecovery ?? []
  return left.includes(hash) ? { twoStepRecovery: left.filter((h) => h !== hash) } : null
}

const readCookie = (req: PayloadRequest) => {
  const pair = req.headers.get('cookie')?.split(/;\s*/).find((c) => c.startsWith(`${CODE_COOKIE}=`))
  try {
    return pair ? decodeURIComponent(pair.slice(CODE_COOKIE.length + 1)) : ''
  } catch {
    return ''
  }
}

/** Runs after the password is accepted, for sign-in and for password resets. */
export const twoStepLogin: CollectionBeforeLoginHook = async ({ req, user }) => {
  const secrets = user as unknown as Secrets
  if (!secrets.twoStepEnabled || !secrets.twoStepSecret) return user

  // One attempt at a time per account, so parallel guesses cannot dodge the limit.
  const db = await transactionDB(req)
  await db?.execute(sql`select pg_advisory_xact_lock(726002, ${Number(secrets.id)})`)

  const key = `two-step:${secrets.id}`
  const record = (await req.payload.kv.get<{ fails: number; until: number }>(key)) ?? { fails: 0, until: 0 }
  if (record.until > Date.now()) throw refuse('Too many wrong codes. Try again in 15 minutes.')

  const code = readCookie(req)
  if (!code) throw refuse('Enter the code from your authenticator app, then sign in again.')

  const saved = checkCode(req, secrets, code)
  if (!saved) {
    // Kept outside this request's transaction, which is undone when the sign-in is refused.
    const fails = record.fails + 1
    await req.payload.kv.set(key, fails >= MAX_FAILS ? { fails: 0, until: Date.now() + LOCK_MS } : { fails, until: 0 })
    throw refuse('That code is not right. Check your authenticator app and try again.')
  }
  await req.payload.kv.delete(key)
  await req.payload.db.updateOne({ collection: 'users', id: secrets.id, data: saved, req })
  return user
}
