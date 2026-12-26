// Bulk project import, review links for drafts, and the link list in the admin panel.
// Needs a finished build and a local test database.
import assert from 'node:assert/strict'
import { execFile, spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { pathToFileURL } from 'node:url'

import 'dotenv/config'
import pg from 'pg'

if (!['127.0.0.1', 'localhost'].includes(new URL(process.env.DATABASE_URL).hostname)) {
  throw new Error('These tests change data, so they only run against a local database.')
}

const base = 'http://localhost:3199'
const run = Date.now().toString(36)
const folder = mkdtempSync(path.join(os.tmpdir(), 'import-'))
let db, token, server, log = ''

const api = async (method, url, { auth = true, body, as = token } = {}) => {
  const res = await fetch(`${base}/api${url}`, {
    method,
    headers: { ...(auth && { Authorization: `JWT ${as}` }), ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
  })
  const text = await res.text()
  let data = text
  try { data = JSON.parse(text) } catch { /* not JSON */ }
  return { status: res.status, data, headers: res.headers }
}
const html = async (url, headers) => (await fetch(base + url, { headers })).text()
const importCSV = (content) => new Promise((resolve) => {
  const file = path.join(folder, `${Math.random()}.csv`)
  writeFileSync(file, content)
  execFile(process.execPath, ['--no-deprecation', 'node_modules/payload/bin.js', 'run', 'src/scripts/importProjects.ts', file], (err, out, errors) => resolve({ code: err?.code ?? 0, out: out + errors }))
})
const projects = async (title) => (await db.query('select p.*, r.token from projects p left join review_links r on r.project_id = p.id where p.title = $1 order by p.id', [title])).rows
const linkOf = async (id) => (await api('GET', `/projects/${id}/review-link`)).data.url

before(async () => {
  db = new pg.Client({ connectionString: process.env.DATABASE_URL })
  await db.connect()
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', '3199'], {
    env: { ...process.env, SERVER_URL: base, NODE_OPTIONS: `--no-deprecation --import=${pathToFileURL(path.resolve('tests/mock-services.mjs'))}` },
  })
  for (const s of [server.stdout, server.stderr]) s.on('data', (d) => (log += d))
  for (let i = 0; ; i++) {
    if (await fetch(`${base}/api/projects?limit=1`).then((r) => r.ok, () => false)) break
    if (i > 60) throw new Error(`The test server did not start: ${log}`)
    await new Promise((r) => setTimeout(r, 500))
  }
  token = (await api('POST', '/users/login', { auth: false, body: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } })).data.token
  assert.ok(token)
})

after(async () => {
  const { rows } = await db.query('select id from projects where title like $1 or slug like $2', [`%${run}%`, `%${run}%`])
  for (const { id } of rows) await api('DELETE', `/projects/${id}`)
  await db.end()
  server.kill()
  rmSync(folder, { recursive: true })
})

test('the import adds drafts with links, reports bad rows, and running it again adds nothing', async () => {
  const shop = `Shop, "Online" ${run}`
  const csv = [
    '\uFEFFTitle,description,URL,service',
    `"Shop, ""Online"" ${run}","Two lines,`,
    'with a comma",https://shop.example.com,Web Development',
    `Same name ${run},First,https://a.example.com,web-development`,
    `Same name ${run},Second,https://b.example.com,app development`,
    `  same   NAME ${run} ,Repeat in the file,https://c.example.com,Web Development`,
    `Bad service ${run},Text,https://d.example.com,Plumbing`,
    `Bad address ${run},Text,http://d.example.com,Studio`,
    `Too long ${run},${'x'.repeat(241)},https://d.example.com,Studio`,
    `Blank ${run},,,Studio`,
    `Extra ${run},One, two,https://d.example.com,Studio`,
    ',,,',
  ].join('\r\n')
  const first = await importCSV(csv)
  assert.equal(first.code, 1, first.out)
  assert.match(first.out, /Added 3, skipped 1, failed 5\./)
  assert.match(first.out, /Line 7: Bad service .*"Plumbing" does not exist\. Use one of: Web Development/)
  assert.match(first.out, /Line 8: .*https:\/\//)
  assert.match(first.out, /Line 9: .*241 characters; the limit is 240/)
  assert.match(first.out, /Line 10: .*description is blank; url is blank/)
  assert.match(first.out, /Line 11: .*more cells than columns/)

  const [saved] = await projects(shop)
  assert.deepEqual([saved._status, saved.summary, saved.link, saved.service, saved.cover_id], ['draft', 'Two lines,\nwith a comma', 'https://shop.example.com', 'web-development', null])
  const same = await projects(`Same name ${run}`)
  assert.equal(same.length, 2)
  assert.notEqual(same[0].slug, same[1].slug)
  const tokens = [saved, ...same].map((p) => p.token)
  assert.equal(new Set(tokens).size, 3)
  for (const t of tokens) assert.match(t, /^[\w-]{32}$/)

  const again = await importCSV(csv)
  assert.match(again.out, /Added 0, skipped 4, failed 5\./)
  assert.deepEqual((await projects(`Same name ${run}`)).map((p) => p.token), tokens.slice(1))
})

test('a file that cannot be read properly adds nothing', async () => {
  const results = await Promise.all([
    importCSV(`title,description,service\nNo url ${run},Text,Studio`),
    importCSV(Buffer.from(`title,description,url,service\nCaf\xe9 ${run},Text,https://a.example.com,Studio`, 'latin1')),
  ])
  assert.deepEqual(results.map((r) => r.code), [1, 1])
  assert.match(results[0].out, /Missing: url/)
  assert.match(results[1].out, /not UTF-8/)
  assert.equal((await projects(`No url ${run}`)).length, 0)
})

test('the admin panel: template and upload follow the same rules, for Admins and Editors only', async () => {
  const template = await api('GET', '/projects/import-template.csv')
  assert.match(template.headers.get('content-disposition'), /projects-template\.csv/)
  assert.match(template.data, /"title","description","url","service"/)
  const send = async (body, headers = { Authorization: `JWT ${token}` }) => {
    const res = await fetch(`${base}/api/projects/import`, { method: 'POST', headers: { 'Content-Type': 'text/csv', ...headers }, body })
    return { status: res.status, data: await res.json() }
  }
  const good = `Uploaded ${run}`
  const file = `${template.data}${good},Text,https://up.example.com,Studio\r\nBad upload ${run},Text,https://up.example.com,Plumbing\r\n`
  assert.equal((await send(file, {})).status, 403)
  assert.equal((await api('GET', '/projects/import-template.csv', { auth: false })).status, 403)
  assert.equal((await projects(good)).length, 0)

  const first = await send(file)
  assert.equal(first.status, 200)
  assert.deepEqual([first.data.added.length, first.data.skipped.length, first.data.failed.length], [1, 1, 1])
  assert.equal(first.data.failed[0].line, 4)
  assert.match(first.data.failed[0].reason, /"Plumbing" does not exist/)
  const [saved] = await projects(good)
  assert.equal(saved._status, 'draft')
  assert.match(saved.token, /^[\w-]{32}$/)
  const again = await send(file)
  assert.deepEqual([again.data.added.length, again.data.skipped.length], [0, 2])
  assert.equal((await projects(good)).length, 1)

  const wrong = await send('name,text\na,b')
  assert.equal(wrong.status, 400)
  assert.match(wrong.data.error, /Missing: title/)
  assert.match((await send(`title,description,url,service\n${`Many ${run},Text,https://a.example.com,Studio\n`.repeat(201)}`)).data.error, /up to 200/)
  assert.equal((await send('x'.repeat(1024 * 1024 + 1))).status, 413)
})

test('drafts: no cover needed until publishing; the link stays the same and shows title and cover only', async () => {
  const title = `Draft life ${run}`
  const secret = `Private summary ${run}`
  const made = await api('POST', '/projects?draft=true', { body: { title, service: 'studio', summary: secret, client: `Hidden client ${run}` } })
  assert.equal(made.status, 201)
  const { id, slug } = made.data.doc
  const url = await linkOf(id)
  const page = new URL(url).pathname

  assert.equal((await api('PATCH', `/projects/${id}`, { body: { _status: 'published' } })).status, 400, 'publishing needs a cover')
  let shown = await html(page)
  assert.ok(shown.includes(title) && shown.includes('Project picture coming soon'))
  for (const text of [secret, `Hidden client ${run}`, slug]) assert.ok(!shown.includes(text), text)
  assert.equal((await fetch(`${base}/portfolio/${slug}`)).status, 404)
  assert.equal((await api('GET', `/projects/${id}`, { auth: false })).status, 404)

  // An edit saved as a draft, as the admin panel does it.
  const { data: pictures } = await api('GET', '/media?limit=2&sort=createdAt')
  const [one, two] = pictures.docs
  const has = (text, file) => text.includes(encodeURIComponent(`/api/media/file/${file}`))
  assert.equal((await api('PATCH', `/projects/${id}?draft=true&autosave=true`, { body: { cover: one.id, title: `${title} B` } })).status, 200)
  shown = await html(page)
  assert.ok(shown.includes(`${title} B`) && has(shown, one.filename) && !shown.includes('coming soon'))
  assert.ok(!shown.includes(secret))
  if (one.alt) assert.ok(!shown.includes(one.alt))
  assert.equal(await linkOf(id), url)

  assert.equal((await api('PATCH', `/projects/${id}`, { body: { _status: 'published' } })).status, 200)
  assert.equal(await linkOf(id), url)

  // Unpublished edits to a live project stay private.
  await api('PATCH', `/projects/${id}?draft=true`, { body: { cover: two.id, title: `Secret rename ${run}` } })
  shown = await html(page)
  assert.ok(shown.includes(`${title} B`) && !shown.includes('Secret rename') && has(shown, one.filename) && !has(shown, two.filename))
})

test('a client can review a draft project', async () => {
  const [draft] = await projects(`Same name ${run}`)
  const form = new FormData()
  for (const [k, v] of Object.entries({ token: draft.token, name: 'x' })) form.append(k, v)
  const res = await fetch(`${base}/api/testimonials/review`, { method: 'POST', body: form })
  const { errors } = await res.json()
  assert.equal(res.status, 400)
  assert.ok(errors.name && !errors.form, 'the link is accepted; only the missing answers are refused')
})

test('the CSV export and the list column: for Admins and Editors only', async () => {
  const [draft, other] = await projects(`Same name ${run}`)
  await api('POST', '/projects?draft=true', { body: { title: `=1+1 ${run}`, service: 'studio' } })
  await api('POST', `/projects/${other.id}/review-link`, { body: { action: 'disable' } })
  const file = await api('GET', '/projects/review-links.csv')
  assert.equal(file.status, 200)
  assert.match(file.headers.get('content-type'), /text\/csv/)
  assert.match(file.headers.get('content-disposition'), /review-links\.csv/)
  const lines = file.data.replace(/^\uFEFF/, '').split('\r\n')
  assert.equal(lines[0], '"Title","Review link"')
  assert.ok(lines.includes(`"Same name ${run}","${base}/review/${draft.token}"`))
  assert.ok(lines.includes(`"Same name ${run}","Turned off"`))
  assert.ok(lines.some((l) => l.startsWith(`"Shop, ""Online"" ${run}",`)))
  assert.ok(lines.some((l) => l.startsWith(`"'=1+1 ${run}",`)), 'a title cannot run as a formula')
  assert.ok(!file.data.includes(other.token))
  assert.equal((await api('GET', '/projects/review-links.csv', { auth: false })).status, 403)

  const mail = `sales-${run}@example.test`
  const password = `sales-password-${run}`
  const made = await api('POST', '/users', { body: { name: 'Sales', email: mail, password, role: 'sales' } })
  const sales = (await api('POST', '/users/login', { auth: false, body: { email: mail, password } })).data.token
  const list = (as) => html('/admin/collections/projects?limit=100&columns=["title","reviewLink"]', { Cookie: `payload-token=${as}`, 'Sec-Fetch-Site': 'same-origin' })
  try {
    assert.equal((await api('GET', '/projects/review-links.csv', { as: sales })).status, 403)
    const mine = await list(token)
    assert.ok(mine.includes(draft.token) && mine.includes('review-links.csv'))
    assert.ok(!mine.includes(other.token))
    const { rows } = await db.query("select r.token from review_links r join projects p on p.id = r.project_id where p._status = 'published'")
    assert.ok(rows.length && mine.includes(rows[0].token))
    const theirs = await list(sales)
    for (const row of rows) assert.ok(!theirs.includes(row.token))
    assert.ok(!theirs.includes('review-links.csv') && !theirs.includes('import-template.csv'))
  } finally {
    await api('DELETE', `/users/${made.data.doc.id}`)
  }
})
