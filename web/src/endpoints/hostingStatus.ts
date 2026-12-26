import { sql } from '@payloadcms/db-postgres'
import type { PayloadHandler } from 'payload'

import { hasRole } from '../access/roles'

/** Admin-only facts for the week 1 hosting test. Remove it with TestPosts. */
export const hostingStatus: PayloadHandler = async (req) => {
  if (!hasRole(req.user, 'admin')) return Response.json({ error: 'Not allowed.' }, { status: 403 })
  const started = performance.now()
  const db = req.payload.db as unknown as {
    drizzle: { execute: (q: unknown) => Promise<{ rows: Record<string, unknown>[] }> }
  }
  const { rows } = await db.drizzle.execute(sql`
    select current_setting('server_version') as postgres,
           (select backend_start from pg_stat_activity where pid = pg_backend_pid()) as connection_opened,
           (select count(*)::int from payload_migrations) as migrations,
           (select name from payload_migrations order by id desc limit 1) as latest_migration`)
  return Response.json(
    {
      node: process.version,
      serverUptimeSeconds: Math.round(process.uptime()),
      databaseMs: Math.round(performance.now() - started),
      ...rows[0],
      checkedAt: new Date().toISOString(),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
