import type { PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'

/**
 * On Amplify, each new connection signs in with a short-lived token. Elsewhere (local work, RDS
 * or Lightsail) DATABASE_URL is used.
 */
export const databasePool = async () => {
  // Amplify ends sessions after about an hour, so connections retire before that.
  const shared = { max: 5, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 15_000, maxLifetimeSeconds: 45 * 60 }
  if (process.env.AMPLIFY_DATABASE_HOST) {
    const { createDatabaseConnector } = await import('@aws-amplifygen3/db-js')
    return { ...(await createDatabaseConnector().pgConfig()), ...shared }
  }
  if (!process.env.DATABASE_URL) {
    throw new Error('No database is configured. Set DATABASE_URL, or deploy with an Amplify database.')
  }
  return { connectionString: process.env.DATABASE_URL, ...shared }
}

/**
 * A sleeping or restarting database closes idle connections. Without a listener, Node treats
 * that as a fatal error and stops the server. The pool opens a new connection by itself.
 */
export const surviveClosedConnections = (payload: Payload) => {
  const { pool } = payload.db as unknown as PostgresAdapter
  pool.on('error', (err: Error & { code?: string }) => {
    payload.logger.warn(`Idle database connection closed (${err.code ?? 'no code'})`)
  })
}
