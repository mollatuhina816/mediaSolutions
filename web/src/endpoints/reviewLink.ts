import type { Endpoint, PayloadRequest } from 'payload'

import { hasRole } from '../access/roles'
import { toCSV } from '../lib/csv'
import { newReviewToken, reviewURL } from '../lib/reviewLinks'

const reply = (body: object, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

const load = async (req: PayloadRequest) => {
  const project = Number(req.routeParams?.id)
  if (!Number.isInteger(project)) return { link: undefined, project: null }
  const { docs } = await req.payload.find({
    collection: 'review-links', depth: 0, limit: 1, overrideAccess: true, req, where: { project: { equals: project } },
  })
  return { link: docs[0], project }
}

const show = (req: PayloadRequest, link?: { enabled?: boolean | null; token: string }) =>
  reply(link ? { enabled: Boolean(link.enabled), url: reviewURL(req.payload, link.token, req.origin) } : { url: null })

export const reviewLinkEndpoints: Endpoint[] = [
  {
    path: '/review-links.csv',
    method: 'get',
    handler: async (req) => {
      if (!hasRole(req.user, 'admin', 'editor')) return reply({ error: 'Not allowed.' }, 403)
      const all = { depth: 0, overrideAccess: true, pagination: false, req } as const
      const [projects, links] = await Promise.all([
        req.payload.find({ ...all, collection: 'projects', draft: true, select: { title: true }, sort: '_order' }),
        req.payload.find({ ...all, collection: 'review-links' }),
      ])
      const byProject = new Map(links.docs.map((link) => [link.project as number, link]))
      // Opening "Create new" and leaving saves a blank draft. Those are left out.
      const rows = projects.docs.filter((p) => p.title?.trim()).map((p) => {
        const link = byProject.get(p.id)
        return [p.title, !link ? 'None' : link.enabled ? reviewURL(req.payload, link.token, req.origin) : 'Turned off']
      })
      return new Response(toCSV([['Title', 'Review link'], ...rows]), {
        headers: {
          'Cache-Control': 'no-store',
          'Content-Disposition': 'attachment; filename="review-links.csv"',
          'Content-Type': 'text/csv; charset=utf-8',
        },
      })
    },
  },
  {
    path: '/:id/review-link',
    method: 'get',
    handler: async (req) => {
      if (!hasRole(req.user, 'admin', 'editor')) return reply({ error: 'Not allowed.' }, 403)
      return show(req, (await load(req)).link)
    },
  },
  {
    path: '/:id/review-link',
    method: 'post',
    handler: async (req) => {
      if (!hasRole(req.user, 'admin', 'editor')) return reply({ error: 'Not allowed.' }, 403)
      const { action } = ((await req.json?.().catch(() => null)) ?? {}) as { action?: unknown }
      const { link, project } = await load(req)
      const change =
        action === 'regenerate' ? { enabled: true, token: newReviewToken() }
        : action === 'enable' ? { enabled: true }
        : action === 'disable' ? { enabled: false }
        : null
      if (!change || !project) return reply({ error: 'Unknown request.' }, 400)
      if (link) {
        return show(req, await req.payload.update({ collection: 'review-links', id: link.id, data: change, depth: 0, overrideAccess: true, req }))
      }
      if (action !== 'regenerate') return reply({ error: 'This project has no link yet.' }, 404)
      const { totalDocs } = await req.payload.count({ collection: 'projects', overrideAccess: true, req, where: { id: { equals: project } } })
      if (!totalDocs) return reply({ error: 'Project not found.' }, 404)
      return show(req, await req.payload.create({
        collection: 'review-links', data: { enabled: true, project, token: newReviewToken() }, depth: 0, overrideAccess: true, req,
      }))
    },
  },
]
