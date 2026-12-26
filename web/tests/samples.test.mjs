// Service samples: uploads from the admin panel appear in their service's sections.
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
const picture = clip('studio-room.webp')
const store = new Map()
const servers = []
const made = { samples: [], videos: [] }
let db, fakeR2, token, log = ''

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
const upload = async (title, service, { bytes = good, ext = 'mp4', extra = {}, type = 'video/mp4', ...options } = {}) => {
  const body = new FormData()
  body.append('file', new Blob([bytes], { type }), `${title}-${run}.${ext}`)
  body.append('_payload', JSON.stringify({ service, title: `${title} ${run}`, ...extra }))
  const res = await api('POST', '/samples', { ...options, body })
  if (res.data?.doc) made.samples.push(res.data.doc.id)
  return res
}
const html = async (url) => (await fetch(disk + url)).text()
/** Pages refresh after a visit, so the second read is the current one. */
const fresh = async (url) => { await html(url); await new Promise((r) => setTimeout(r, 700)); return html(url) }

const PAGES = ['/', '/services', '/services/video-editing']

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
})

after(async () => {
  for (const id of made.samples) await api('DELETE', `/samples/${id}`)
  for (const id of made.videos) await api('DELETE', `/videos/${id}`)
  await db.end()
  for (const s of servers) s.kill()
  fakeR2.close()
})

test('only pictures and short videos that browsers can play are accepted, and only from Admins and Editors', async () => {
  assert.equal((await upload('anon', 'video-editing', { auth: false })).status, 403)
  const long = Buffer.from(good)
  const header = long.indexOf('mvhd') + 4
  long.writeUInt32BE(long.readUInt32BE(header + 12) * 45, header + 16)
  assert.match((await upload('long', 'video-editing', { bytes: long })).message, /45 seconds long\. Samples can be up to 30 seconds/)
  const codec = Buffer.from(good)
  codec.write('hvc1', codec.indexOf('avc1', codec.indexOf('stsd')), 'latin1')
  assert.match((await upload('codec', 'video-editing', { bytes: codec })).message, /H\.264/)
  assert.equal((await upload('text', 'studio', { bytes: Buffer.from('hello'), ext: 'txt', type: 'text/plain' })).status, 400)
  assert.equal((await upload('noservice', undefined)).status, 400)
  assert.equal(made.samples.length, 0, 'nothing refused was kept')
})

test('a new video editing sample appears by itself in every video editing section, and can be hidden and deleted', async () => {
  const { data, message, status } = await upload('edit', 'video-editing')
  assert.equal(status, 201, message)
  const { doc } = data
  assert.deepEqual([doc.seconds, doc.width, doc.height, doc.shown], [2, 840, 630, true])
  for (const url of PAGES) assert.ok((await fresh(url)).includes(doc.filename), `${url} shows the new sample`)
  assert.ok(!(await fresh('/services/studio')).includes(doc.filename), 'other services do not')

  await api('PATCH', `/samples/${doc.id}`, { body: { shown: false } })
  for (const url of PAGES) assert.ok(!(await fresh(url)).includes(doc.filename), `${url} hides it`)
  assert.equal((await api('GET', `/samples/${doc.id}`, { auth: false })).status, 404)
  assert.notEqual((await fetch(`${disk}/api/samples/file/${doc.filename}`)).status, 200, 'a hidden file is private')

  await api('PATCH', `/samples/${doc.id}`, { body: { shown: true } })
  assert.ok((await fresh(PAGES[2])).includes(doc.filename))
  assert.equal((await api('DELETE', `/samples/${doc.id}`)).status, 200)
  assert.ok(!(await fresh(PAGES[2])).includes(doc.filename))
})

test('every service shows its own pictures, with no limit that hides new ones', async () => {
  for (const service of ['web-development', 'app-development', 'meta-ads', 'studio']) {
    const { data, message, status } = await upload(`pic-${service}`, service, { bytes: picture, ext: 'webp', type: 'image/webp' })
    assert.equal(status, 201, message)
    assert.equal(data.doc.seconds, null)
    assert.ok((await fresh(`/services/${service}`)).includes(data.doc.title), service)
  }
  let last
  for (let i = 0; i < 14; i++) last = (await upload(`many-${i}`, 'meta-ads', { bytes: picture, ext: 'webp', type: 'image/webp' })).data.doc
  assert.ok((await fresh('/services/meta-ads')).includes(last.title))
})

test('a film added under Videos joins its service too', async () => {
  const film = await api('POST', '/videos', { body: { title: `Film ${run}`, source: 'youtube', youtubeUrl: 'https://youtu.be/abcdefghijk', service: 'video-editing' } })
  assert.equal(film.status, 201, film.message)
  made.videos.push(film.data.doc.id)
  assert.ok((await fresh('/')).includes(`Film ${run}`))
})

test('with R2, the browser uploads the sample directly and it is still checked', async () => {
  const filename = `direct-${run}.mp4`
  const { data: ticket } = await api('POST', '/storage-s3-generate-signed-url', { base: cloud, body: { collectionSlug: 'samples', filename, filesize: good.length, mimeType: 'video/mp4' } })
  await fetch(`http://127.0.0.1:${fakeR2.address().port}${new URL(ticket.url).pathname}`, { method: 'PUT', body: good })
  const body = new FormData()
  body.append('_payload', JSON.stringify({ service: 'video-editing', title: `Direct ${run}` }))
  body.append('file', JSON.stringify({ clientUploadContext: ticket.clientUploadContext, collectionSlug: 'samples', filename: ticket.filename ?? filename, mimeType: 'video/mp4', size: good.length }))
  const res = await api('POST', '/samples', { base: cloud, body })
  assert.equal(res.status, 201, res.message)
  made.samples.push(res.data.doc.id)
  assert.equal(res.data.doc.seconds, 2)
  const address = new URL(res.data.doc.url)
  assert.equal(address.origin, 'https://files.example.test')
  assert.deepEqual(store.get(address.pathname.slice(1)), good)
})
