// Preview videos on website and app projects, and the check behind the preview window.
// Needs a finished build and a local test database.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { pathToFileURL } from 'node:url'

import 'dotenv/config'
import pg from 'pg'

if (!['127.0.0.1', 'localhost'].includes(new URL(process.env.DATABASE_URL).hostname)) {
  throw new Error('These tests change data, so they only run against a local database.')
}

const disk = 'http://localhost:3199'
const cloud = 'http://localhost:3198'
const run = Date.now().toString(36)
const clip = (name) => readFileSync(path.resolve('src/seed/samples', name))
const good = clip('mbavidya.mp4')
const other = clip('mbbsabroad.mp4')
const store = new Map()
const servers = []
const made = { previews: [], projects: [] }
let cover, db, fakeR2, token, log = ''

const api = async (method, url, { auth = true, base = disk, body } = {}) => {
  const form = body instanceof FormData
  const res = await fetch(`${base}/api${url}`, {
    method,
    headers: { ...(auth && { Authorization: `JWT ${token}` }), ...(body && !form && { 'Content-Type': 'application/json' }) },
    body: form ? body : body && JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  return { status: res.status, data, message: data?.errors?.[0]?.message }
}
const upload = async (name, bytes, { type = 'video/mp4', ...options } = {}) => {
  const body = new FormData()
  body.append('file', new Blob([bytes], { type }), `${name}-${run}.mp4`)
  body.append('_payload', '{}')
  const res = await api('POST', '/previews', { ...options, body })
  if (res.data?.doc) made.previews.push(res.data.doc.id)
  return res
}
const project = async (name, service, extra = {}) => {
  const res = await api('POST', '/projects', {
    body: { title: `${name} ${run}`, slug: `${name}-${run}`, service, summary: 'For tests', cover, _status: 'published', ...extra },
  })
  assert.equal(res.status, 201, res.message)
  made.projects.push(res.data.doc.id)
  return res.data.doc
}
const html = async (url) => (await fetch(disk + url)).text()
/** Pages refresh after a visit, so the second read is the current one. */
const fresh = async (url) => { await html(url); await new Promise((r) => setTimeout(r, 700)); return html(url) }

/** The same clip with a four-letter name changed, looking from the place given. */
const altered = (from, to, after = 'ftyp') => {
  const copy = Buffer.from(good)
  copy.write(to, copy.indexOf(from, copy.indexOf(after)), 'latin1')
  return copy
}

const start = async (base, env) => {
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', new URL(base).port], {
    env: { ...process.env, SERVER_URL: base, ...env },
  })
  servers.push(server)
  for (const s of [server.stdout, server.stderr]) s.on('data', (d) => (log += d))
  for (let i = 0; i < 60; i++) {
    if (await fetch(`${base}/api/projects?limit=1`).then((r) => r.ok, () => false)) return
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error(`The test server did not start: ${log}`)
}
const loader = (file) => `--import=${pathToFileURL(path.resolve(file))}`

before(async () => {
  db = new pg.Client({ connectionString: process.env.DATABASE_URL })
  await db.connect()
  fakeR2 = http.createServer((req, res) => {
    const key = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/test-bucket\//, '')
    const parts = []
    req.on('data', (d) => parts.push(d))
    req.on('end', () => {
      if (req.method === 'PUT') { store.set(key, Buffer.concat(parts)); return res.writeHead(200, { ETag: '"x"' }).end() }
      if (req.method === 'DELETE') { store.delete(key); return res.writeHead(204).end() }
      const file = store.get(key)
      if (!file) return res.writeHead(404, { 'Content-Type': 'application/xml' }).end('<Error><Code>NoSuchKey</Code></Error>')
      res.writeHead(200, { 'Content-Length': file.length, 'Content-Type': 'video/mp4', ETag: '"x"' }).end(req.method === 'HEAD' ? undefined : file)
    })
  })
  await new Promise((r) => fakeR2.listen(0, '127.0.0.1', r))
  await Promise.all([
    start(disk, { NODE_OPTIONS: `--no-deprecation ${loader('tests/mock-services.mjs')}` }),
    start(cloud, {
      NODE_OPTIONS: `--no-deprecation ${loader('tests/mock-services.mjs')} ${loader('tests/mock-r2.mjs')}`,
      TEST_R2_PORT: String(fakeR2.address().port),
      R2_ACCOUNT_ID: 'test', R2_BUCKET: 'test-bucket', R2_ACCESS_KEY_ID: 'key', R2_SECRET_ACCESS_KEY: 'secret', R2_PUBLIC_URL: 'https://files.example.test',
    }),
  ])
  token = (await api('POST', '/users/login', { auth: false, body: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } })).data.token
  assert.ok(token)
  cover = (await api('GET', '/media?limit=1&sort=createdAt')).data.docs[0].id
})

after(async () => {
  for (const id of made.projects) await api('DELETE', `/projects/${id}`)
  for (const id of made.previews) await api('DELETE', `/previews/${id}`)
  await db.end()
  for (const s of servers) s.kill()
  fakeR2.close()
})

test('only a 2-second MP4 that browsers can play is accepted, and only from Admins and Editors', async () => {
  assert.equal((await upload('anon', good, { auth: false })).status, 403)
  const long = await upload('long', clip('kazan-app.mp4'))
  assert.equal(long.status, 400)
  assert.match(long.message, /8 seconds long\. Trim it to 2 seconds/)
  assert.match((await upload('codec', altered('avc1', 'hvc1', 'stsd'))).message, /H\.264/)
  assert.match((await upload('damaged', altered('moov', 'xxxx'))).message, /could not be read/)
  assert.equal((await upload('text', Buffer.from('not a video'))).status, 400)
  assert.match((await upload('huge', Buffer.concat([good, Buffer.alloc(10 * 1024 * 1024)]))).message, /over 10 MB/)
  assert.equal(made.previews.length, 0, 'nothing refused was kept')

  const { data, status } = await upload('fine', good)
  assert.equal(status, 201)
  assert.deepEqual([data.doc.seconds, data.doc.vertical], [2, false])
})

test('a website and an app each keep their own video, which can be replaced and removed separately', async () => {
  const [first, second, third] = [await upload('one', good), await upload('two', other), await upload('three', good)].map((r) => r.data.doc)
  const site = await project('site', 'web-development', { link: 'https://allowed.example.test/', previewVideo: first.id })
  const app = await project('app', 'app-development', { link: 'https://allowed.example.test/', previewVideo: second.id })
  const plain = await project('plain', 'web-development', { link: 'https://allowed.example.test/' })
  let page = await fresh('/portfolio')
  for (const p of [site, app, plain]) assert.ok(page.includes(p.title))
  assert.ok(page.includes(first.filename) && page.includes(second.filename))
  assert.ok((await fresh(`/portfolio/${app.slug}`)).includes(second.filename))

  const part = await fetch(`${disk}/api/previews/file/${first.filename}`, { headers: { Range: 'bytes=0-99' } })
  assert.deepEqual([part.status, part.headers.get('content-type'), (await part.arrayBuffer()).byteLength], [206, 'video/mp4', 100])

  const inUse = await api('DELETE', `/previews/${first.id}`)
  assert.equal(inUse.status, 400)
  assert.match(inUse.message, /Still used in: Project/)

  assert.equal((await api('PATCH', `/projects/${site.id}`, { body: { previewVideo: third.id, _status: 'published' } })).status, 200)
  page = await fresh('/portfolio')
  assert.ok(page.includes(third.filename) && !page.includes(first.filename) && page.includes(second.filename), 'only the website changed')
  assert.equal((await api('DELETE', `/previews/${first.id}`)).status, 200)

  await api('PATCH', `/projects/${app.id}`, { body: { previewVideo: null, _status: 'published' } })
  page = await fresh('/portfolio')
  assert.ok(!page.includes(second.filename) && page.includes(third.filename) && page.includes(app.title))
})

test('the window learns whether a website may be shown, for projects the visitor can see', async () => {
  const check = async (id, options) => { const { data, status } = await api('GET', `/projects/${id}/embed-check`, { auth: false, ...options }); return status === 200 ? data.allowed : status }
  const answers = {}
  for (const name of ['allowed', 'deny', 'sameorigin', 'csp-none', 'csp-us', 'csp-wins', 'unreachable']) {
    answers[name] = await check((await project(name, 'web-development', { link: `https://${name}.example.test/` })).id)
  }
  assert.deepEqual(answers, { allowed: true, deny: false, sameorigin: false, 'csp-none': false, 'csp-us': true, 'csp-wins': true, unreachable: true })
  const { id } = await project('nolink', 'web-development')
  assert.equal(await check(id), 404)
  assert.equal(await check(999999999), 404)
  const draft = await api('POST', '/projects?draft=true', { body: { title: `Draft ${run}`, service: 'web-development', link: 'https://deny.example.test/' } })
  made.projects.push(draft.data.doc.id)
  assert.equal(await check(draft.data.doc.id), 404)
})

test('with R2, the browser uploads the video directly and it is still checked', async () => {
  const send = async (name, bytes) => {
    const filename = `${name}-${run}.mp4`
    const ask = (auth) => api('POST', '/storage-s3-generate-signed-url', { auth, base: cloud, body: { collectionSlug: 'previews', filename, filesize: bytes.length, mimeType: 'video/mp4' } })
    assert.notEqual((await ask(false)).status, 200)
    const { data: ticket } = await ask(true)
    await fetch(`http://127.0.0.1:${fakeR2.address().port}${new URL(ticket.url).pathname}`, { method: 'PUT', body: bytes })
    const body = new FormData()
    body.append('_payload', '{}')
    body.append('file', JSON.stringify({ clientUploadContext: ticket.clientUploadContext, collectionSlug: 'previews', filename: ticket.filename ?? filename, mimeType: 'video/mp4', size: bytes.length }))
    const res = await api('POST', '/previews', { base: cloud, body })
    if (res.data?.doc) made.previews.push(res.data.doc.id)
    return res
  }
  const fine = await send('direct', good)
  assert.equal(fine.status, 201, fine.message)
  assert.equal(fine.data.doc.seconds, 2)
  const address = new URL(fine.data.doc.url)
  assert.equal(address.origin, 'https://files.example.test')
  assert.deepEqual(store.get(address.pathname.slice(1)), good, 'the public address leads to the video')
  assert.match((await send('direct-long', clip('kazan-app.mp4'))).message, /8 seconds long/)
})
