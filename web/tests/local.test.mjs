// Run with: npm test (needs a finished build and a local test database).
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createHmac, randomBytes } from 'node:crypto'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { pathToFileURL } from 'node:url'

import 'dotenv/config'
import pg from 'pg'
import sharp from 'sharp'

const port = 3199
const base = `http://localhost:${port}`
const dir = mkdtempSync(path.join(tmpdir(), 'site-test-'))
const outbox = path.join(dir, 'outbox.jsonl')
const run = Date.now().toString(36)
const email = (name) => `${name}-${run}@example.test`
const secret = () => randomBytes(12).toString('base64url')
const used = [process.env.ADMIN_PASSWORD]
let server, log = '', db, admin

if (!['127.0.0.1', 'localhost'].includes(new URL(process.env.DATABASE_URL).hostname)) {
  throw new Error('These tests change data, so they only run against a local database.')
}

const api = async (method, url, { token, body, form } = {}) => {
  const res = await fetch(`${base}/api${url}`, {
    method,
    headers: { ...(token && { Authorization: `JWT ${token}` }), ...(body && { 'Content-Type': 'application/json' }) },
    body: form ?? (body && JSON.stringify(body)),
  })
  return { status: res.status, data: await res.json().catch(() => null) }
}
const login = (mail, password) => api('POST', '/users/login', { body: { email: mail, password } })
const page = async (url, headers) => {
  const res = await fetch(base + url, { headers })
  return { status: res.status, html: await res.text() }
}
const mailbox = () => readFileSync(outbox, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l))
// Sends the form the way a browser without JavaScript does.
const enquire = async (from, fields, sender) => {
  const { html } = await page(from)
  const form = html.match(/<form[^>]*>[\s\S]*?<\/form>/)[0]
  const data = new FormData()
  const plain = (t) => t.replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  for (const [tag] of form.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
    data.append(tag.match(/name="([^"]*)"/)[1], plain(tag.match(/value="([^"]*)"/)?.[1] ?? ''))
  }
  for (const [k, v] of Object.entries({ 'cf-turnstile-response': 'good', ...fields })) data.append(k, v)
  const res = await fetch(base + from, { method: 'POST', body: data, headers: { 'x-forwarded-for': sender ?? `${run}-${Math.random()}` } })
  return res.text()
}
const enquiries = async (name) => (await db.query('select * from enquiries where name = $1', [name])).rows
const addUser = async (name, role) => {
  const password = secret()
  used.push(password)
  const made = await api('POST', '/users', { token: admin.token, body: { name, email: email(name), password, role } })
  assert.equal(made.status, 201)
  const { data } = await login(email(name), password)
  return { id: made.data.doc.id, token: data.token, password, email: email(name) }
}

before(async () => {
  writeFileSync(outbox, '')
  db = new pg.Client({ connectionString: process.env.DATABASE_URL })
  await db.connect()
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port)], {
    env: {
      ...process.env,
      NODE_OPTIONS: `--no-deprecation --import=${pathToFileURL(path.resolve('tests/mock-services.mjs'))}`,
      TEST_OUTBOX: outbox,
      SERVER_URL: base,
      RESEND_API_KEY: 'test',
      EMAIL_FROM: 'site@example.test',
      BUNNY_LIBRARY_ID: '1',
      BUNNY_API_KEY: 'bunny-test-key',
      TURNSTILE_SECRET_KEY: 'turnstile-test-key',
    },
  })
  for (const s of [server.stdout, server.stderr]) s.on('data', (d) => (log += d))
  for (let i = 0; i < 60; i++) {
    if (await fetch(base).then((r) => r.ok, () => false)) break
    await new Promise((r) => setTimeout(r, 500))
  }
  const res = await login(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD)
  assert.equal(res.status, 200, 'first Admin can sign in')
  admin = { token: res.data.token, id: res.data.user.id }
})

after(async () => {
  server.kill()
  await db.query('delete from users where email like $1', [`%-${run}@example.test`])
  await db.query('delete from posts where slug like $1', [`post-${run}%`])
  await db.query('delete from enquiries where name like $1', [`%${run}%`])
  await db.end()
})

test('admin panel loads and GraphQL is off', async () => {
  assert.equal((await page('/admin/login')).status, 200)
  assert.equal((await api('POST', '/graphql', { body: { query: '{__typename}' } })).status, 404)
})

test('visitors cannot create accounts, read users or see hosting details', async () => {
  const body = { name: 'x', email: email('intruder'), password: secret(), role: 'admin' }
  assert.equal((await api('POST', '/users/first-register', { body })).status, 403)
  assert.equal((await api('POST', '/users', { body })).status, 403)
  assert.equal((await api('GET', '/users')).status, 403)
  assert.equal((await api('GET', '/hosting-status')).status, 403)
})

test('with no users at all, a visitor still cannot register', async () => {
  const body = { name: 'x', email: email('first'), password: secret(), role: 'admin' }
  await db.query('alter table users rename to users_kept')
  try {
    await db.query('create table users (like users_kept including all)')
    assert.equal((await api('POST', '/users/first-register', { body })).status, 403)
    assert.equal((await db.query('select count(*)::int n from users')).rows[0].n, 0)
  } finally {
    await db.query('drop table if exists users')
    await db.query('alter table users_kept rename to users')
  }
})

test('passwords need 12 characters', async () => {
  const body = { name: 'x', email: email('short'), password: 'elevenchars', role: 'editor' }
  assert.equal((await api('POST', '/users', { token: admin.token, body })).status, 400)
})

test('editors manage only themselves and cannot change roles', async () => {
  const editor = await addUser('editor', 'editor')
  const sales = await addUser('sales', 'sales')
  const list = await api('GET', '/users', { token: editor.token })
  assert.deepEqual(list.data.docs.map((u) => u.id), [editor.id])
  assert.equal((await api('PATCH', `/users/${sales.id}`, { token: editor.token, body: { name: 'y' } })).status, 403)
  assert.equal((await api('DELETE', `/users/${sales.id}`, { token: editor.token })).status, 403)
  await api('PATCH', `/users/${editor.id}`, { token: editor.token, body: { role: 'admin' } })
  const { rows } = await db.query('select role from users where id = $1', [editor.id])
  assert.equal(rows[0].role, 'editor')
  assert.equal((await api('GET', '/hosting-status', { token: editor.token })).status, 403)

  assert.equal((await api('PATCH', `/users/${editor.id}`, { token: editor.token, body: { password: 'short' } })).status, 400)
  const next = secret()
  used.push(next)
  assert.equal((await api('PATCH', `/users/${editor.id}`, { token: editor.token, body: { password: next } })).status, 200)
  assert.equal((await login(editor.email, next)).status, 200)
  assert.equal((await login(editor.email, editor.password)).status, 401)
})

test('the last Admin cannot be demoted or deleted, even by two requests at once', async () => {
  const others = await db.query("select count(*)::int n from users where role = 'admin'")
  assert.equal(others.rows[0].n, 1)
  assert.equal((await api('PATCH', `/users/${admin.id}`, { token: admin.token, body: { role: 'editor' } })).status, 400)
  assert.equal((await api('DELETE', `/users/${admin.id}`, { token: admin.token })).status, 400)

  const second = await addUser('admin2', 'admin')
  const results = await Promise.all([
    api('PATCH', `/users/${admin.id}`, { token: second.token, body: { role: 'editor' } }),
    api('PATCH', `/users/${second.id}`, { token: admin.token, body: { role: 'editor' } }),
  ])
  const left = await db.query("select count(*)::int n from users where role = 'admin'")
  await db.query("update users set role = 'admin' where id = $1", [admin.id])
  await db.query('delete from users where id = $1', [second.id])
  assert.equal(left.rows[0].n, 1, `statuses ${results.map((r) => r.status)}`)
})

test('five wrong passwords lock the account and an Admin can unlock it', async () => {
  const user = await addUser('locked', 'editor')
  for (let i = 0; i < 5; i++) await login(user.email, 'wrong-password-1')
  assert.notEqual((await login(user.email, user.password)).status, 200)
  assert.equal((await api('POST', '/users/unlock', { body: { email: user.email } })).status, 403)
  assert.equal((await api('POST', '/users/unlock', { token: admin.token, body: { email: user.email } })).status, 200)
  assert.equal((await login(user.email, user.password)).status, 200)
})

test('forgotten passwords: same answer for everyone, one-use link, old password stops working', async () => {
  const user = await addUser('forgetful', 'editor')
  const known = await api('POST', '/users/forgot-password', { body: { email: user.email } })
  const unknown = await api('POST', '/users/forgot-password', { body: { email: email('nobody') } })
  assert.deepEqual(known, unknown)
  const mails = mailbox().filter((m) => [m.to].flat().includes(user.email))
  assert.equal(mails.length, 1)
  const link = mails[0].html.match(/href="([^"]+)"/)[1]
  assert.ok(link.startsWith(`${base}/admin/reset/`), 'link uses the site address')
  const token = link.split('/').pop()
  const { rows } = await db.query('select reset_password_expiration e from users where id = $1', [user.id])
  assert.ok(Math.abs(rows[0].e - Date.now() - 3600_000) < 60_000, 'link lasts one hour')

  const reset = (password) => api('POST', '/users/reset-password', { body: { token, password } })
  assert.equal((await reset('short')).status, 400)
  const next = secret()
  used.push(next)
  assert.equal((await reset(next)).status, 200)
  assert.equal((await reset(secret())).status, 403)
  assert.equal((await login(user.email, next)).status, 200)
  assert.equal((await login(user.email, user.password)).status, 401)
})

test('publishing, editing, unpublishing and deleting refresh the pages', async () => {
  const slug = `post-${run}`
  const title = `Title ${run}`
  const token = admin.token
  const text = (t) => ({ root: { type: 'root', version: 1, direction: null, format: '', indent: 0, children: [{ type: 'paragraph', version: 1, direction: null, format: '', indent: 0, children: [{ type: 'text', version: 1, text: t, detail: 0, format: 0, mode: 'normal', style: '' }] }] } })
  const url = (s) => `/blog/${s}`
  assert.equal((await page(url(slug))).status, 404)
  const { data: cats } = await api('GET', '/categories?limit=1')
  const made = await api('POST', '/posts?draft=true', { token, body: { title, slug, excerpt: 'Short', body: text('Hello'), category: cats.docs[0].id, _status: 'draft' } })
  assert.equal(made.status, 201)
  const id = made.data.doc.id
  assert.ok(!(await page('/blog')).html.includes(title), 'drafts stay hidden')
  assert.equal((await page(url(slug))).status, 404)
  assert.equal((await api('GET', `/posts/${id}`)).status, 404)

  // Preview: refused to visitors, works for staff, and never leaks into the public page.
  assert.equal((await fetch(`${base}/preview?path=${url(slug)}`, { redirect: 'manual' })).status, 403)
  assert.equal((await fetch(`${base}/preview?path=//evil.example`, { redirect: 'manual' })).status, 400)
  const entry = await fetch(`${base}/preview?path=${url(slug)}`, { redirect: 'manual', headers: { Cookie: `payload-token=${token}`, 'Sec-Fetch-Site': 'same-origin' } })
  assert.equal(entry.status, 307)
  const bypass = entry.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
  assert.ok((await page(url(slug), { Cookie: `payload-token=${token}; ${bypass}`, 'Sec-Fetch-Site': 'same-origin' })).html.includes(title), 'staff see the draft')
  assert.equal((await page(url(slug), { Cookie: bypass })).status, 404, 'the preview cookie alone shows nothing')
  assert.equal((await page(url(slug))).status, 404)

  await api('PATCH', `/posts/${id}`, { token, body: { _status: 'published' } })
  for (const where of ['/', '/blog', '/sitemap.xml']) assert.ok((await page(where)).html.includes(where === '/sitemap.xml' ? slug : title), where)
  assert.equal((await page(url(slug))).status, 200)

  await api('PATCH', `/posts/${id}?draft=true`, { token, body: { title: 'Unfinished edit', _status: 'draft' } })
  assert.ok((await page(url(slug))).html.includes(title), 'draft edits do not reach the public page')
  assert.ok(!(await page(url(slug))).html.includes('Unfinished edit'))

  await api('PATCH', `/posts/${id}`, { token, body: { title, slug: `${slug}-new`, _status: 'published' } })
  assert.equal((await page(url(slug))).status, 404)
  assert.equal((await page(url(`${slug}-new`))).status, 200)

  await api('PATCH', `/posts/${id}`, { token, body: { _status: 'draft' } })
  assert.equal((await page(url(`${slug}-new`))).status, 404)
  assert.ok(!(await page('/blog')).html.includes(title))

  await api('PATCH', `/posts/${id}`, { token, body: { _status: 'published' } })
  assert.equal((await page(url(`${slug}-new`))).status, 200)
  assert.equal((await api('DELETE', `/posts/${id}`, { token })).status, 200)
  assert.equal((await page(url(`${slug}-new`))).status, 404)
})

test('changing contact details updates every page, and the alert address stays private', async () => {
  const token = admin.token
  const { data: before } = await api('GET', '/globals/settings', { token })
  try {
    await api('POST', '/globals/settings', { token, body: { phone: '+91 11111 22222', enquiryEmail: 'alerts@example.test' } })
    for (const url of ['/', '/contact', '/services/studio']) assert.ok((await page(url)).html.includes('+91 11111 22222'), url)
    assert.ok(!('enquiryEmail' in (await api('GET', '/globals/settings')).data))
    assert.ok(!(await page('/contact')).html.includes('alerts@example.test'))
  } finally {
    await api('POST', '/globals/settings', { token, body: { phone: before.phone, enquiryEmail: before.enquiryEmail ?? null } })
  }
})

test('the partner name and logo show on every page, follow edits, and hide when blank', async () => {
  const token = admin.token
  const { data: before } = await api('GET', '/globals/settings?depth=0', { token })
  const { data: pictures } = await api('GET', '/media?limit=1&sort=createdAt', { token })
  const [logo] = pictures.docs
  const name = `Partner ${run}`
  const footer = async (url) => (await page(url)).html.split('<footer')[1].split('</footer>')[0]
  try {
    assert.equal((await api('POST', '/globals/settings', { body: { partnerName: name } })).status, 403)
    assert.equal((await api('POST', '/globals/settings', { token, body: { partnerName: name, partnerLogo: logo.id } })).status, 200)
    for (const url of ['/', '/contact', '/services/studio']) {
      const html = await footer(url)
      assert.ok(html.includes('Powered by') && html.includes(name) && html.includes(encodeURIComponent(logo.filename)), url)
    }
    const refused = await api('DELETE', `/media/${logo.id}`, { token })
    assert.match(refused.data.errors[0].message, /Site settings/)
    await api('POST', '/globals/settings', { token, body: { partnerName: null, partnerLogo: null } })
    assert.ok(!(await footer('/')).includes('Powered by'))
  } finally {
    await api('POST', '/globals/settings', { token, body: { partnerName: before.partnerName ?? null, partnerLogo: before.partnerLogo ?? null } })
  }
})

test('an enquiry is saved, emailed and visible to Sales only', async () => {
  const sales = await addUser('sales3', 'sales')
  const editor = await addUser('editor3', 'editor')
  const name = `Asha <b>${run}</b>`
  const html = await enquire('/services/studio', { name, phone: '+91 98765 43210', email: 'asha@example.test', service: 'studio', message: 'I would like to film a menu.', preferredDate: '2099-01-15' })
  assert.match(html, /Your enquiry is with us/)
  const [row] = await enquiries(name)
  assert.equal(row.source, '/services/studio')
  assert.equal(row.status, 'new')
  assert.equal(new Date(row.preferred_date).toISOString().slice(0, 10), '2099-01-15')
  const mail = mailbox().find((m) => m.subject.includes(run))
  assert.ok(mail && !mail.html.includes('<b>'), 'alert is sent and its text is made safe')
  assert.equal((await api('GET', `/enquiries/${row.id}`)).status, 403)
  assert.equal((await api('GET', `/enquiries/${row.id}`, { token: editor.token })).status, 403)
  assert.equal((await api('PATCH', `/enquiries/${row.id}`, { token: sales.token, body: { status: 'contacted' } })).data.doc.status, 'contacted')
  assert.equal((await api('DELETE', `/enquiries/${row.id}`, { token: sales.token })).status, 403)
  assert.equal((await api('POST', '/enquiries', { body: { name, message: 'direct call' } })).status, 403)
})

test('enquiries: mistakes are explained, robots and repeats are stopped, an email outage loses nothing', async () => {
  const good = { name: `Ravi ${run}`, phone: '9876543210', message: 'Please call about a website.' }
  assert.match(await enquire('/contact', { ...good, phone: '' }), /Enter a phone number or an email/)
  assert.match(await enquire('/contact', { ...good, email: 'nope' }), /Check the email/)
  assert.match(await enquire('/contact', { ...good, 'cf-turnstile-response': 'bad' }), /spam check/)
  await enquire('/contact', { ...good, website: 'http://spam.example' })
  assert.equal((await enquiries(good.name)).length, 0)

  for (let i = 0; i < 6; i++) await enquire('/contact', good, `sender-${run}`)
  assert.equal((await enquiries(good.name)).length, 5)

  const unlucky = `Email outage ${run}`
  assert.match(await enquire('/contact', { ...good, name: unlucky }), /Your enquiry is with us/)
  assert.equal((await enquiries(unlucky)).length, 1)
  assert.ok(!log.includes('9876543210'), 'no contact details in the log')
})

const totp = (secret, offset = 0) => {
  const bits = [...secret].map((c) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0')).join('')
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000) + offset))
  const h = createHmac('sha1', Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)))).update(counter).digest()
  return String((h.readUInt32BE(h[19] & 15) & 0x7fffffff) % 1e6).padStart(6, '0')
}

test('two-step sign-in: needs a fresh code, recovery codes work once, guessing is stopped', async () => {
  const user = await addUser('careful', 'editor')
  const signIn = (code) =>
    fetch(`${base}/api/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(code && { Cookie: `ams-code=${code}` }) },
      body: JSON.stringify({ email: user.email, password: user.password }),
    }).then((r) => r.status)
  const step = (what, body, token = user.token) => api('POST', `/users/two-step/${what}`, { token, body: body ?? {} })

  assert.equal((await api('POST', '/users/two-step/setup', { body: {} })).status, 401)
  const { secret: key } = (await step('setup')).data
  assert.equal((await step('enable', { code: '000000' })).status, 400)
  const { recovery } = (await step('enable', { code: totp(key, -1) })).data
  assert.equal(recovery.length, 8)
  const seen = JSON.stringify((await api('GET', `/users/${user.id}`, { token: admin.token })).data)
  assert.ok(!seen.includes('twoStepSecret') && !seen.includes('twoStepRecovery'), 'secrets are never sent out')

  assert.equal(await signIn(), 401)
  assert.equal(await signIn('123456'), 401)
  const code = totp(key)
  assert.equal(await signIn(code), 200)
  assert.equal(await signIn(code), 401, 'a code works once')
  assert.equal(await signIn(recovery[0]), 200)
  assert.equal(await signIn(recovery[0]), 401, 'a recovery code works once')

  assert.equal((await step('disable', { code: 'wrong' })).status, 400)
  for (let i = 0; i < 5; i++) await signIn('111111')
  assert.equal(await signIn(recovery[1]), 401, 'locked after five wrong codes')
  assert.equal((await step('disable', { id: user.id }, admin.token)).status, 200, 'an Admin can help')
  assert.equal(await signIn(), 200)
})

test('files that a page uses cannot be deleted; a video becomes playable when Bunny reports it', async () => {
  const token = admin.token
  const { data } = await api('GET', '/projects?limit=1&depth=0')
  const refused = await api('DELETE', `/media/${data.docs[0].cover}`, { token })
  assert.equal(refused.status, 400)
  assert.match(refused.data.errors[0].message, /Still used in: Project/)

  const guid = `vid-${run}`
  const made = await api('POST', '/videos', { token, body: { title: `Clip ${run}`, source: 'bunny', bunnyVideoId: guid, orientation: 'landscape', service: 'video-editing' } })
  assert.equal(made.status, 201)
  const id = made.data.doc.id
  try {
    await db.query("update videos set processing = 'working' where id = $1", [id])
    assert.equal((await api('POST', '/videos/webhook', { body: { VideoGuid: guid } })).status, 200)
    assert.equal((await api('GET', `/videos/${id}`)).data.processing, 'ready')
    assert.ok((await page('/services/video-editing')).html.includes(`Clip ${run}`))
    assert.equal((await api('POST', '/videos', { token, body: { title: 'x', source: 'youtube', youtubeUrl: 'https://example.com', orientation: 'landscape' } })).status, 400)
  } finally {
    await api('DELETE', `/videos/${id}`, { token })
  }
})

test('the navigation lists every service, calls the company number and opens the main quote form', async () => {
  const html = await (await fetch(`${base}/about`)).text()
  const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'))
  for (const slug of ['web-development', 'app-development', 'meta-ads', 'video-editing', 'studio']) {
    assert.ok(header.includes(`href="/services/${slug}"`), slug)
    assert.equal((await fetch(`${base}/services/${slug}`)).status, 200)
  }
  const { rows } = await db.query('select phone from settings limit 1')
  assert.ok(header.includes(`href="tel:${rows[0].phone.replace(/[^\d+]/g, '')}"`))
  assert.ok(header.includes('href="/contact"'))
  assert.ok(header.includes('href="https://quote.aspiringmediasolutions.in/intake"') && !header.includes('https://demo.'))
})

test('every page opens, unknown addresses do not, and safety headers are present', async () => {
  const { html } = await page('/sitemap.xml')
  const urls = [...html.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
  assert.ok(urls.length >= 16)
  for (const url of urls) {
    const { html: body, status } = await page(url)
    assert.equal(status, 200, url)
    assert.equal((body.match(/<h1/g) ?? []).length, 1, `one main heading on ${url}`)
    assert.match(body, /<meta name="description"/, url)
    assert.match(body, /rel="canonical"/, url)
  }
  // Every picture on the homepage and the project page must really load.
  for (const url of ['/', '/portfolio/telecaller-app']) {
    const { html: body } = await page(url)
    const pictures = [...body.matchAll(/<img[^>]*? src="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'))
    assert.ok(pictures.length > 1)
    for (const src of new Set(pictures)) assert.equal((await fetch(new URL(src, base))).status, 200, src)
  }
  for (const url of ['/nope', '/services/nope', '/blog/nope', '/portfolio/nope']) assert.equal((await page(url)).status, 404, url)
  const head = (await fetch(base)).headers
  assert.equal(head.get('x-frame-options'), 'SAMEORIGIN')
  assert.equal(head.get('x-powered-by'), null)
})

test('Sales cannot change content; uploads and video tickets follow the same rule', async () => {
  const sales = await addUser('sales2', 'sales')
  const editor = await addUser('editor2', 'editor')
  const png = await sharp({ create: { width: 2400, height: 1600, channels: 3, background: '#6a1fc2' } }).png().toBuffer()
  const form = () => {
    const f = new FormData()
    f.append('file', new Blob([png], { type: 'image/png' }), `t-${run}.png`)
    f.append('_payload', JSON.stringify({ alt: 'Test' }))
    return f
  }
  assert.equal((await api('POST', '/posts', { token: sales.token, body: { title: 'x', slug: 'x' } })).status, 403)
  assert.equal((await api('POST', '/media', { token: sales.token, form: form() })).status, 403)
  const up = await api('POST', '/media', { token: editor.token, form: form() })
  assert.equal(up.status, 201)
  assert.equal(up.data.doc.sizes.card.width, 640)
  assert.equal(up.data.doc.sizes.large.mimeType, 'image/webp')
  await api('DELETE', `/media/${up.data.doc.id}`, { token: editor.token })

  assert.equal((await api('POST', '/videos/upload-ticket', { token: sales.token, body: {} })).status, 403)
  const ticket = await api('POST', '/videos/upload-ticket', { token: editor.token, body: { title: 'x' } })
  assert.equal(ticket.data.videoId, 'test-video')
  assert.ok(!JSON.stringify(ticket.data).includes('bunny-test-key'))
})

test('the server survives the database closing every connection', async () => {
  await Promise.all(Array.from({ length: 5 }, () => api('GET', '/hosting-status', { token: admin.token })))
  const killed = await db.query(
    'select count(pg_terminate_backend(pid))::int n from pg_stat_activity where pid <> pg_backend_pid() and datname = current_database()',
  )
  assert.ok(killed.rows[0].n > 0)
  await new Promise((r) => setTimeout(r, 1000))
  assert.equal(server.exitCode, null)
  assert.equal((await api('GET', '/hosting-status', { token: admin.token })).status, 200)
  assert.match(log, /Idle database connection closed/)
})

test('no password reaches the server log', () => {
  for (const value of used) assert.ok(!log.includes(value))
})
