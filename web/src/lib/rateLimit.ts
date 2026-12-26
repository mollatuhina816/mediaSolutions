import { sql } from '@payloadcms/db-postgres'
import { createHmac } from 'crypto'
import type { Payload } from 'payload'

type Drizzle = { execute: (query: unknown) => Promise<{ rows: Record<string, unknown>[] }> }

/**
 * Counts one try and says whether it is within the limit. One statement does both, so tries made
 * at the same moment are all counted. `who` is stored only as a keyed hash.
 */
export const withinLimit = async (payload: Payload, name: string, who: string, limit: number, seconds: number) => {
  const { drizzle } = payload.db as unknown as { drizzle: Drizzle }
  const key = `limit:${name}:${createHmac('sha256', payload.secret).update(`${name}:${who}`).digest('hex').slice(0, 32)}`
  const now = Date.now()
  const fresh = JSON.stringify({ hits: 1, until: now + seconds * 1000 })
  const { rows } = await drizzle.execute(sql`
    insert into payload_kv (key, data) values (${key}, ${fresh}::jsonb)
    on conflict (key) do update set data = case
      when (payload_kv.data->>'until')::bigint <= ${now}::bigint then excluded.data
      else jsonb_set(payload_kv.data, '{hits}', to_jsonb((payload_kv.data->>'hits')::int + 1)) end
    returning (data->>'hits')::int as hits`)
  // Finished counts are of no use, so they do not pile up.
  await drizzle.execute(sql`delete from payload_kv where key like 'limit:%' and (data->>'until')::bigint <= ${now}::bigint`)
  return Number(rows[0].hits) <= limit
}
