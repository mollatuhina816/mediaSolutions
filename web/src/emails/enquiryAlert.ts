import type { PayloadRequest } from 'payload'

import type { Enquiry } from '../payload-types'

const escape = (value: string) =>
  value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`).replace(/\r?\n/g, '<br>')

/** The enquiry is already saved, so a failed email is logged and never loses it. */
export const sendEnquiryAlert = async (req: PayloadRequest, enquiry: Enquiry, service: string) => {
  if (!process.env.RESEND_API_KEY) return
  try {
    const settings = await req.payload.findGlobal({ slug: 'settings', depth: 0, overrideAccess: true, req })
    const to = settings.enquiryEmail || settings.email
    if (!to) return
    const rows: [string, null | string | undefined][] = [
      ['Name', enquiry.name],
      ['Phone', enquiry.phone],
      ['Email', enquiry.email],
      ['Service', service],
      ['Preferred date', enquiry.preferredDate?.slice(0, 10)],
      ['Message', enquiry.message],
      ['Sent from', enquiry.source],
    ]
    const site = req.payload.config.serverURL
    await req.payload.sendEmail({
      to,
      replyTo: enquiry.email || undefined,
      subject: `New enquiry: ${service} (${enquiry.name.replace(/[\r\n]+/g, ' ')})`,
      html: `<table cellpadding="6">${rows
        .filter(([, value]) => value)
        .map(([label, value]) => `<tr><th align="left" valign="top">${label}</th><td>${escape(value!)}</td></tr>`)
        .join('')}</table>${site ? `<p><a href="${site}/admin/collections/enquiries/${enquiry.id}">Open in the admin panel</a></p>` : ''}`,
    })
  } catch {
    req.payload.logger.error(`Alert for enquiry ${enquiry.id} was not sent`)
  }
}
