import type { Endpoint } from 'payload'

import { hasRole } from '../access/roles'
import { ImportError, importProjects, importTemplate } from '../lib/importProjects'

const MAX_BYTES = 1024 * 1024
// Keeps one request well inside the hosting time limit.
const MAX_ROWS = 200

const reply = (body: object, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export const projectImportEndpoints: Endpoint[] = [
  {
    path: '/import-template.csv',
    method: 'get',
    handler: async (req) => {
      if (!hasRole(req.user, 'admin', 'editor')) return reply({ error: 'Not allowed.' }, 403)
      return new Response(importTemplate(), {
        headers: {
          'Cache-Control': 'no-store',
          'Content-Disposition': 'attachment; filename="projects-template.csv"',
          'Content-Type': 'text/csv; charset=utf-8',
        },
      })
    },
  },
  {
    path: '/import',
    method: 'post',
    handler: async (req) => {
      if (!hasRole(req.user, 'admin', 'editor')) return reply({ error: 'Not allowed.' }, 403)
      const tooLarge = () => reply({ error: 'The file is larger than 1 MB. Split it into smaller files.' }, 413)
      if (Number(req.headers.get('content-length') ?? 0) > MAX_BYTES) return tooLarge()
      const bytes = new Uint8Array((await req.arrayBuffer?.()) ?? new ArrayBuffer(0))
      if (bytes.length > MAX_BYTES) return tooLarge()
      try {
        return reply(await importProjects(req.payload, bytes, MAX_ROWS))
      } catch (err) {
        if (err instanceof ImportError) return reply({ error: err.message }, 400)
        req.payload.logger.error({ err }, 'The project import stopped')
        return reply({ error: 'The import stopped. Import the same file again; projects already added are skipped.' }, 500)
      }
    },
  },
]
