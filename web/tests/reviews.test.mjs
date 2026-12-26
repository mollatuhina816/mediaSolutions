// Client reviews: links, submission, photos and approval. Needs a finished build and a local test database.
// One server keeps files on disk, as on a developer's computer. The other uses a stand-in for R2.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { pathToFileURL } from 'node:url'

import 'dotenv/config'
import pg from 'pg'
import sharp from 'sharp'

if (!['127.0.0.1', 'localhost'].includes(new URL(process.env.DATABASE_URL).hostname)) {
  throw new Error('These tests change data, so they only run against a local database.')
}

const disk = 'http://localhost:3197'
const cloud = 'http://localhost:3198'
const run = Date.now().toString(36)
const fixture = (name) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url))
const loader = (file) => `--import=${pathToFileURL(path.resolve(file))}`
const store = new Map()
const servers = []
let db, token, project, fakeR2, log = ''

const api = async (method, url, { auth, base = disk, body, form, headers } = {}) => {
  const res = await fetch(`${base}/api${url}`, {
    method,
    headers: { ...(auth && { Authorization: `JWT ${token}` }), ...(body && { 'Content-Type': 'application/json' }), ...headers },
    body: form ?? (body && JSON.stringify(body)),
  })
  return { status: res.status, data: await res.json().catch(() => null) }
}
const html = async (url, base = disk) => (await fetch(base + url)).text()
// Headings are split into animated words, so tags are taken out before reading them.
const visibleText = async (url) => (await html(url)).replace(/<[^>]*>/g, '')
const link = async (id = project.id) => (await api('GET', `/projects/${id}/review-link`, { auth: true })).data
const tokenOf = ({ url }) => url.split('/').pop()
const act = (action, id = project.id) => api('POST', `/projects/${id}/review-link`, { auth: true, body: { action } })
const words = `Working with the team was a pleasure ${run}.`
const review = async (fields = {}, { base = disk, from = `${Math.random()}`, photo = fixture('photo.jpg'), photoName = 'me.jpg' } = {}) => {
  const form = new FormData()
  const all = { token: tokenOf(await link()), name: `Client ${run}`, role: 'Founder', quote: words, consent: 'yes', 'cf-turnstile-response': 'good', ...fields }
  for (const [k, v] of Object.entries(all)) if (v !== undefined) form.append(k, v)
  if (photo) form.append('photo', new Blob([photo]), photoName)
  return api('POST', '/testimonials/review', { base, form, headers: { 'x-forwarded-for': from } })
}
const saved = async (name) => (await db.query('select t.*, m.filename, m.review_photo, m.mime_type, m.width, m.height from testimonials t left join media m on m.id = t.photo_id where t.name = $1', [name])).rows
const resetLimits = () => db.query("delete from payload_kv where key like 'limit:%'")

const start = async (base, env) => {
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', new URL(base).port], {
    env: { ...process.env, SERVER_URL: base, TURNSTILE_SECRET_KEY: 'turnstile-test-key', ...env },
  })
  servers.push(server)
  for (const s of [server.stdout, server.stderr]) s.on('data', (d) => (log += d))
  for (let i = 0; i < 60; i++) {
    if (await fetch(`${base}/api/projects?limit=1`).then((r) => r.ok, () => false)) return
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error(`The test server did not start: ${log}`)
}

before(async () => {
  db = new pg.Client({ connectionString: process.env.DATABASE_URL })
  await db.connect()
  await resetLimits()
  fakeR2 = http.createServer((req, res) => {
    const key = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/test-bucket\//, '')
    const parts = []
    req.on('data', (d) => parts.push(d))
    req.on('end', () => {
      if (req.method === 'PUT') { store.set(key, Buffer.concat(parts)); return res.writeHead(200, { ETag: '"x"' }).end() }
      if (req.method === 'DELETE') { store.delete(key); return res.writeHead(204).end() }
      const file = store.get(key)
      if (!file) return res.writeHead(404, { 'Content-Type': 'application/xml' }).end('<Error><Code>NoSuchKey</Code></Error>')
      res.writeHead(200, { 'Content-Length': file.length }).end(file)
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
  const signedIn = await api('POST', '/users/login', { body: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } })
  assert.equal(signedIn.status, 200, 'the Admin can sign in')
  token = signedIn.data.token
  const { data } = await api('GET', '/media?limit=1&sort=createdAt', { auth: true })
  const made = await api('POST', '/projects', {
    auth: true,
    body: { title: `Review test ${run}`, slug: `review-test-${run}`, service: 'studio', summary: 'For tests', cover: data.docs[0].id, _status: 'published' },
  })
  assert.equal(made.status, 201)
  project = made.data.doc
})

after(async () => {
  const { rows } = await db.query('select id from testimonials where name like $1', [`%${run}%`])
  for (const { id } of rows) await api('DELETE', `/testimonials/${id}`, { auth: true })
  const made = await db.query('select id from projects where title like $1', [`%${run}%`])
  for (const { id } of made.rows) await api('DELETE', `/projects/${id}`, { auth: true })
  await resetLimits()
  await db.end()
  for (const s of servers) s.kill()
  fakeR2.close()
})

test('every project has its own link, and editing or restoring the project never changes it', async () => {
  const { rows } = await db.query('select count(*)::int n from projects p left join review_links r on r.project_id = p.id where r.token is null')
  assert.equal(rows[0].n, 0, 'older projects have links too')
  const first = await link()
  assert.match(first.url, new RegExp(`^${disk}/review/[\\w-]{32}$`))
  await api('PATCH', `/projects/${project.id}`, { auth: true, body: { summary: 'Edited', _status: 'published' } })
  const { data: versions } = await api('GET', `/projects/versions?where[parent][equals]=${project.id}&limit=1&sort=createdAt`, { auth: true })
  assert.equal((await api('POST', `/projects/versions/${versions.docs[0].id}`, { auth: true })).status, 200)
  assert.deepEqual(await link(), first)
  const copy = await api('POST', `/projects/${project.id}/duplicate`, { auth: true, body: {} })
  assert.equal(copy.status, 200)
  assert.notEqual((await link(copy.data.doc.id)).url, first.url)
  assert.equal((await api('DELETE', `/projects/${copy.data.doc.id}`, { auth: true })).status, 200)
  assert.equal((await db.query('select 1 from review_links where project_id = $1', [copy.data.doc.id])).rows.length, 0)
})

test('visitors and Sales cannot reach tokens, and public answers never contain one', async () => {
  const secret = tokenOf(await link())
  assert.equal((await api('GET', `/projects/${project.id}/review-link`)).status, 403)
  assert.equal((await api('POST', `/projects/${project.id}/review-link`, { body: { action: 'regenerate' } })).status, 403)
  for (const auth of [false, true]) assert.equal((await api('GET', '/review-links', { auth })).status, 403)
  for (const url of ['/api/projects?depth=5', `/api/projects/${project.id}?depth=5`, '/api/testimonials?depth=5', '/', `/portfolio/${project.slug}`, '/portfolio', '/sitemap.xml']) {
    assert.ok(!(await html(url)).includes(secret), url)
  }
  const mail = `sales-${run}@example.test`
  const password = `sales-password-${run}`
  const made = await api('POST', '/users', { auth: true, body: { name: 'Sales', email: mail, password, role: 'sales' } })
  const sales = (await api('POST', '/users/login', { body: { email: mail, password } })).data.token
  assert.equal((await api('GET', `/projects/${project.id}/review-link`, { headers: { Authorization: `JWT ${sales}` } })).status, 403)
  await api('DELETE', `/users/${made.data.doc.id}`, { auth: true })
})

test('the page: right project, hidden from search engines, clear words for bad or disabled links', async () => {
  const old = tokenOf(await link())
  const open = await html(`/review/${old}`)
  assert.ok(open.includes(`Review test ${run}`))
  assert.match(open, /<meta name="robots" content="noindex, nofollow"/)
  assert.match(await visibleText('/review/not-a-real-token'), /This review link is not valid/)

  assert.equal((await act('disable')).data.enabled, false)
  assert.match(await visibleText(`/review/${old}`), /This review link is turned off/)
  assert.match((await review()).data.errors.form, /turned off/)
  assert.equal(tokenOf((await act('enable')).data), old)
  const fresh = tokenOf((await act('regenerate')).data)
  assert.notEqual(fresh, old)
  assert.match(await visibleText(`/review/${old}`), /not valid/)
  assert.equal((await review({ token: old })).status, 404)
})

test('mistakes are explained and nothing is saved', async () => {
  const bad = async (fields, options) => (await review(fields, options)).data.errors
  assert.ok((await bad({ name: ' ' })).name)
  assert.ok((await bad({ role: '' })).role)
  assert.ok((await bad({ quote: 'Too short' })).quote)
  assert.ok((await bad({ quote: 'x'.repeat(1001) })).quote)
  assert.ok((await bad({ name: 'x'.repeat(101) })).name)
  assert.ok((await bad({ consent: undefined })).consent)
  assert.ok((await bad({}, { photo: null })).photo)
  assert.ok((await bad({ photoKey: 'review-uploads/1-aaaaaaaaaaaaaaaaaaaaaaaa' }, { photo: null })).photo)
  assert.match((await bad({}, { photo: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'), photoName: 'me.jpg' })).photo, /JPG, PNG/)
  assert.match((await bad({}, { photo: Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(500)]) })).photo, /could not open/)
  assert.match((await bad({}, { photo: Buffer.alloc(10 * 1024 * 1024 + 1) })).photo, /10 MB/)
  assert.match((await bad({ 'cf-turnstile-response': 'bad' })).form, /spam check/)
  assert.deepEqual((await review({ website: 'http://spam.example' })).data, { sent: true })
  assert.equal((await saved(`Client ${run}`)).length, 0)
  assert.equal((await db.query("select count(*)::int n from media where alt = $1", [`Photo of Client ${run}`])).rows[0].n, 0)
})

test('all four photo types become an upright 400 x 400 WebP with no metadata', async () => {
  await resetLimits()
  const wide = sharp({ create: { width: 3000, height: 40, channels: 4, background: '#2255aa' } })
  const photos = {
    'photo.jpg': fixture('photo.jpg'),
    'photo.heic': fixture('photo.heic'),
    'photo.png': await wide.clone().png().toBuffer(),
    'photo.webp': await wide.clone().resize(37, 90).webp().toBuffer(),
  }
  for (const [photoName, photo] of Object.entries(photos)) {
    const name = `${photoName} ${run}`
    assert.deepEqual((await review({ name }, { photo, photoName })).data, { sent: true }, photoName)
    const [row] = await saved(name)
    assert.deepEqual([row.mime_type, Number(row.width), Number(row.height)], ['image/webp', 400, 400])
    const picture = readFileSync(path.resolve('media', row.filename))
    const meta = await sharp(picture).metadata()
    assert.deepEqual([meta.format, meta.width, meta.height, meta.exif, meta.orientation], ['webp', 400, 400, undefined, undefined])
    if (/jpg|heic/.test(photoName)) {
      // Stored sideways: red belongs at the top and blue at the bottom.
      const at = async (top) => sharp(picture).extract({ left: 10, top, width: 1, height: 1 }).removeAlpha().raw().toBuffer()
      const [up, down] = [await at(4), await at(395)]
      assert.ok(up[0] > up[2] && down[2] > down[0], `${photoName} is upright`)
    }
  }
})

test('a review waits for approval, then shows on its pages with the current cover, and can be withdrawn', async () => {
  await resetLimits()
  const name = `Approved ${run}`
  assert.deepEqual((await review({ name, company: '   ', project: '1', status: 'approved' })).data, { sent: true })
  const [row] = await saved(name)
  assert.deepEqual([row.status, row.company, row.project_id, row.review_photo], ['pending', 'Self Growth', project.id, 'hidden'])
  assert.ok(row.consent_at)
  const url = `/portfolio/${project.slug}`
  const visible = async () => Promise.all(['/', '/reviews', url].map(async (at) => (await html(at)).includes(name)))

  assert.deepEqual(await visible(), [false, false, false])
  const button = async () => /<a [^>]*href="\/reviews"[^>]*>Read all reviews<\/a>/.test(await html('/'))
  assert.ok(await button(), 'the button does not wait for a selected review')
  assert.equal((await api('GET', `/testimonials/${row.id}`)).status, 404)
  assert.ok(!(await html('/api/media?limit=500')).includes(row.filename), 'a waiting photo is not listed')
  assert.notEqual((await fetch(`${disk}/api/media/file/${row.filename}`)).status, 200)
  assert.equal((await api('PATCH', `/testimonials/${row.id}`, { body: { status: 'approved' } })).status, 403)
  assert.equal((await api('POST', '/testimonials', { body: { name, quote: words, status: 'approved' } })).status, 403)

  const set = (status) => api('PATCH', `/testimonials/${row.id}`, { auth: true, body: { status } })
  assert.equal((await set('approved')).status, 200)
  assert.deepEqual(await visible(), [false, true, true], 'approved reviews stay off the homepage until selected')
  const feature = (featured, options = { auth: true }) => api('PATCH', `/testimonials/${row.id}`, { ...options, body: { featured } })
  assert.equal((await feature(true, {})).status, 403)
  assert.equal((await feature(true)).status, 200)
  assert.deepEqual(await visible(), [true, true, true])
  assert.ok(await button())
  assert.ok((await html('/sitemap.xml')).includes('/reviews'))
  assert.equal((await feature(false)).status, 200)
  assert.deepEqual(await visible(), [false, true, true])
  assert.equal((await feature(true)).status, 200)
  assert.equal((await fetch(`${disk}/api/media/file/${row.filename}`)).status, 200)
  const open = (await api('GET', `/testimonials/${row.id}?depth=0`)).data
  assert.equal(open.name, name)
  assert.ok(!('consentAt' in open))

  // The card follows the project's cover when it changes.
  const { data: pictures } = await api('GET', '/media?limit=2&sort=createdAt', { auth: true })
  const cards = async () => (await html(url)).split('What the client says')[1].split('</section>')[0]
  const has = (text, file) => text.includes(encodeURIComponent(`/api/media/file/${file}`)) || text.includes(file)
  assert.ok(has(await cards(), pictures.docs[0].filename))
  await api('PATCH', `/projects/${project.id}`, { auth: true, body: { cover: pictures.docs[1].id, _status: 'published' } })
  const changed = await cards()
  assert.ok(has(changed, pictures.docs[1].filename) && !has(changed, pictures.docs[0].filename))

  assert.equal((await set('rejected')).status, 200)
  assert.deepEqual(await visible(), [false, false, false], 'a rejected review is hidden even when selected')
  assert.notEqual((await fetch(`${disk}/api/media/file/${row.filename}`)).status, 200)
  assert.equal((await api('DELETE', `/testimonials/${row.id}`, { auth: true })).status, 200)
  assert.equal((await db.query('select 1 from media where id = $1', [row.photo_id])).rows.length, 0, 'the photo goes with the review')
})

test('repeat sending is stopped, by address and by link', async () => {
  await resetLimits()
  const photo = Buffer.from('not a photo, so nothing is saved')
  const statuses = async (n, from) => (await Promise.all(Array.from({ length: n }, () => review({}, { from: from ?? `${Math.random()}`, photo })))).map((r) => r.status)
  assert.equal((await statuses(12, 'same-address')).filter((s) => s === 429).length, 2)
  assert.equal((await statuses(12)).filter((s) => s === 429).length, 2, '20 tries for one link')
})

test('with R2, the browser uploads the original directly and only the small photo is kept', async () => {
  await resetLimits()
  const secret = tokenOf(await link())
  const photo = await sharp({ create: { width: 2600, height: 2600, channels: 3, noise: { type: 'gaussian', mean: 128, sigma: 40 } } }).jpeg({ quality: 97 }).toBuffer()
  assert.ok(photo.length > 6 * 1024 * 1024 && photo.length < 10 * 1024 * 1024, `test photo is ${photo.length} bytes`)
  const ask = (body) => api('POST', '/testimonials/review-photo', { base: cloud, body: { size: photo.length, token: secret, type: 'image/jpeg', ...body } })
  assert.equal((await ask({ token: 'x'.repeat(32) })).status, 404)
  assert.ok((await ask({ size: 10 * 1024 * 1024 + 1 })).data.errors.photo)
  assert.ok((await ask({ type: 'image/svg+xml' })).data.errors.photo)

  const { data: ticket } = await ask()
  const url = new URL(ticket.url)
  assert.equal(url.host, 'test.r2.cloudflarestorage.com')
  assert.equal(url.searchParams.get('X-Amz-SignedHeaders'), 'content-length;content-type;host')
  await fetch(`http://127.0.0.1:${fakeR2.address().port}${url.pathname}`, { method: 'PUT', body: photo })
  assert.ok(store.has(ticket.key))

  const name = `Direct ${run}`
  assert.deepEqual((await review({ name, photoKey: ticket.key }, { base: cloud, photo: null })).data, { sent: true })
  assert.ok(!store.has(ticket.key), 'the original is deleted')
  const [row] = await saved(name)
  const kept = [...store].filter(([key]) => key.includes(row.filename))
  assert.equal(kept.length, 1)
  assert.equal((await sharp(kept[0][1]).metadata()).width, 400)
  assert.match((await review({ photoKey: ticket.key }, { base: cloud, photo: null })).data.errors.photo, /did not arrive/)
  assert.equal((await api('DELETE', `/testimonials/${row.id}`, { auth: true, base: cloud })).status, 200)
  assert.ok(!store.has(kept[0][0]))
})

test('no client details or tokens reach the server log', async () => {
  for (const value of [words, `Client ${run}`, tokenOf(await link())]) assert.ok(!log.includes(value))
})
