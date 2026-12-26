/**
 * Adds draft projects from a CSV with the columns title, description, url and service.
 * Run with: npm run import:projects <file.csv>
 * The Import CSV button in the admin panel does the same. The rules are in lib/importProjects.ts.
 */
import config from '@payload-config'
import { readFile } from 'fs/promises'
import path from 'path'
import { getPayload } from 'payload'

import { ImportError, importProjects } from '../lib/importProjects'

const stop = (message: string): never => {
  console.error(message)
  process.exit(1)
}

const file = process.argv.slice(2).find((arg) => /\.csv$/i.test(arg)) ?? stop('Name the file: npm run import:projects projects.csv')
const bytes = await readFile(path.resolve(file)).catch(() => stop(`Could not open ${path.resolve(file)}`))

const payload = await getPayload({ config })
console.log(`Database: ${new URL(process.env.DATABASE_URL ?? 'postgres://unknown').hostname}`)

const { added, failed, skipped } = await importProjects(payload, bytes).catch((err) => {
  if (err instanceof ImportError) return stop(err.message)
  throw err
})
for (const { line, title } of added) console.log(`Line ${line}: added: ${title}`)
for (const { line, reason, title } of skipped) console.log(`Line ${line}: skipped, ${reason}: ${title}`)
console.log(`\nAdded ${added.length}, skipped ${skipped.length}, failed ${failed.length}.`)
if (failed.length) console.error(`\nFailed rows:\n${failed.map((f) => `Line ${f.line}: ${f.title}: ${f.reason}`).join('\n')}`)
process.exit(failed.length ? 1 : 0)
