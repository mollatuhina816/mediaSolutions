import { Button } from '@payloadcms/ui'
import { headers } from 'next/headers'
import type { DefaultServerCellComponentProps, Payload, PayloadRequest } from 'payload'
import React, { cache } from 'react'

import { hasRole } from '../access/roles'
import { reviewURL } from '../lib/reviewLinks'
import { ProjectImport } from './ProjectImport'
import { ReviewLinkCopy } from './ReviewLinkCopy'

/** Every link, read once per page load. Null for people who may not see them, such as Sales. */
const loadLinks = cache(async (payload: Payload) => {
  const sent = await headers()
  const { user } = await payload.auth({ headers: sent })
  if (!hasRole(user, 'admin', 'editor')) return null
  const { docs } = await payload.find({ collection: 'review-links', depth: 0, overrideAccess: true, pagination: false })
  const origin = `${sent.get('x-forwarded-proto')?.split(',')[0] ?? 'http'}://${sent.get('host')}`
  return new Map(docs.map((link) => [link.project as number, { enabled: link.enabled, url: reviewURL(payload, link.token, origin) }]))
})

export const ReviewLinkCell = async ({ payload, rowData }: DefaultServerCellComponentProps) => {
  const link = (await loadLinks(payload))?.get(rowData.id as number)
  if (!link) return <span>None</span>
  return link.enabled ? <ReviewLinkCopy title={rowData.title || 'this project'} url={link.url} /> : <span>Turned off</span>
}

/** The buttons above the list of projects. */
export const ProjectTools = ({ user }: { user?: PayloadRequest['user'] }) =>
  hasRole(user ?? null, 'admin', 'editor') ? (
    <div className="project-tools">
      <ProjectImport />
      <Button buttonStyle="secondary" el="anchor" margin={false} size="small" url="/api/projects/review-links.csv">
        Export review links (CSV)
      </Button>
    </div>
  ) : null
