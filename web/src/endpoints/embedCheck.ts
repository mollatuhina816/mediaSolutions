import type { Endpoint } from 'payload'

import { allowsEmbedding } from '../lib/embedding'

/** Tells the preview window whether the project's website agrees to be shown inside this one. */
export const embedCheck: Endpoint = {
  path: '/:id/embed-check',
  method: 'get',
  handler: async (req) => {
    const id = Number(req.routeParams?.id)
    // Only the saved link of a project the visitor may see is ever asked, never an address sent by them.
    const project = Number.isSafeInteger(id) && id > 0
      ? await req.payload.findByID({
          collection: 'projects', depth: 0, disableErrors: true, id, overrideAccess: false, req, select: { link: true },
        })
      : null
    if (!project?.link) return Response.json({ error: 'Not found' }, { status: 404 })
    const site = process.env.SERVER_URL || process.env.AMPLIFY_APP_URL || req.origin || new URL(req.url!).origin
    return Response.json({ allowed: await allowsEmbedding(project.link, site) }, { headers: { 'Cache-Control': 'no-store' } })
  },
}
