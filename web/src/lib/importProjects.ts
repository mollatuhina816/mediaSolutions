import type { Payload } from 'payload'

import { isLiveLink, LIVE_LINK_HELP, SUMMARY_MAX } from '../content/projectRules'
import { SERVICE_OPTIONS, type ServiceSlug } from '../content/serviceOptions'
import { slugify } from '../fields/shared'
import { parseCSV, toCSV } from './csv'

const COLUMNS = ['title', 'description', 'url', 'service'] as const
const EXAMPLE_TITLE = 'Example project (delete this row)'

/** The example row is ignored if someone forgets to delete it. */
export const importTemplate = () =>
  toCSV([
    [...COLUMNS],
    [EXAMPLE_TITLE, `What you made and for whom, in up to ${SUMMARY_MAX} characters.`, 'https://example.com', SERVICE_OPTIONS[0].label],
  ])

export type ImportRow = { line: number; reason?: string; title: string }
export type ImportResult = { added: ImportRow[]; failed: ImportRow[]; skipped: ImportRow[] }

/** The whole file was refused. The message is written for the person importing it. */
export class ImportError extends Error {}

const tidy = (value: string) => value.normalize('NFC').trim().replace(/\s+/g, ' ')
const keyOf = (title: string, service: string) => `${service}|${tidy(title).toLowerCase()}`
const findService = (value: string) =>
  SERVICE_OPTIONS.find((s) => [s.label.toLowerCase(), s.value].includes(tidy(value).toLowerCase() as never))?.value

const readRows = (bytes: Uint8Array) => {
  let text: string
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    throw new ImportError('The file is not UTF-8. In Excel, save it as "CSV UTF-8 (Comma delimited)".')
  }
  try {
    return parseCSV(text)
  } catch (err) {
    throw new ImportError((err as Error).message)
  }
}

/**
 * Adds draft projects from a CSV. A project with the same title and service is left as it is,
 * so the same file can be used again. Each new project gets its review link from the collection's hook.
 */
export const importProjects = async (payload: Payload, bytes: Uint8Array, maxRows = Infinity): Promise<ImportResult> => {
  const rows = readRows(bytes)
  const header = rows.shift()?.cells.map((c) => c.trim().toLowerCase()) ?? []
  const absent = COLUMNS.filter((c) => !header.includes(c))
  if (absent.length) throw new ImportError(`The first row must name the columns ${COLUMNS.join(', ')}. Missing: ${absent.join(', ')}.`)
  if (rows.length > maxRows) throw new ImportError(`The file has ${rows.length} rows. Import up to ${maxRows} at a time.`)

  // A published project can also have a newer draft with another title, so both are read.
  const known = new Set<string>()
  const slugs = new Set<string>()
  for (const draft of [false, true]) {
    const { docs } = await payload.find({
      collection: 'projects', depth: 0, draft, pagination: false, select: { service: true, slug: true, title: true },
    })
    for (const doc of docs) {
      if (doc.title && doc.service) known.add(keyOf(doc.title, doc.service))
      if (doc.slug) slugs.add(doc.slug)
    }
  }

  const freeSlug = (title: string, service: ServiceSlug) => {
    const base = slugify(title) || service
    const options = [base, `${base}-${service}`]
    for (let n = 2; ; n++) {
      const slug = options.shift() ?? `${base}-${service}-${n}`
      if (!slugs.has(slug)) return slug
    }
  }

  const result: ImportResult = { added: [], failed: [], skipped: [] }
  for (const { cells, line } of rows) {
    const read = (column: (typeof COLUMNS)[number]) => (cells[header.indexOf(column)] ?? '').trim()
    const title = tidy(read('title'))
    const summary = read('description')
    const link = read('url')
    const service = findService(read('service'))
    if (title === EXAMPLE_TITLE) {
      result.skipped.push({ line, reason: 'the example row', title })
      continue
    }

    const problems = COLUMNS.filter((c) => !read(c)).map((c) => `${c} is blank`)
    if (cells.length > header.length) problems.push('there are more cells than columns; put quotes around text that contains commas')
    if (summary.length > SUMMARY_MAX) problems.push(`description has ${summary.length} characters; the limit is ${SUMMARY_MAX}`)
    if (link && !isLiveLink(link)) problems.push(`url "${link}" is not valid. ${LIVE_LINK_HELP}`)
    if (read('service') && !service) problems.push(`service "${read('service')}" does not exist. Use one of: ${SERVICE_OPTIONS.map((s) => s.label).join(', ')}`)

    if (!problems.length && service) {
      const key = keyOf(title, service)
      if (known.has(key)) {
        result.skipped.push({ line, reason: 'already there', title })
        continue
      }
      const slug = freeSlug(title, service)
      try {
        await payload.create({
          collection: 'projects',
          context: { skipRefresh: true },
          data: { _status: 'draft', link, service, slug, summary, title },
          draft: true,
        })
        known.add(key)
        slugs.add(slug)
        result.added.push({ line, title })
        continue
      } catch (err) {
        payload.logger.error({ err }, 'A project could not be imported')
        problems.push('it could not be saved. Try the file again')
      }
    }
    result.failed.push({ line, reason: problems.join('; '), title: title || '(no title)' })
  }
  return result
}
