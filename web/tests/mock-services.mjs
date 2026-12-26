// Loaded into the test server only. Stands in for Resend, Bunny and Turnstile, so tests send nothing outside.
import { appendFileSync } from 'fs'

const realFetch = globalThis.fetch
globalThis.fetch = async (input, init) => {
  const url = String(input?.url ?? input)
  if (url.startsWith('https://api.resend.com/')) {
    const mail = JSON.parse(init.body)
    appendFileSync(process.env.TEST_OUTBOX, JSON.stringify(mail) + '\n')
    if (mail.subject.includes('Email outage')) return Response.json({ message: 'down', name: 'x', statusCode: 500 }, { status: 500 })
    return Response.json({ id: 'test' })
  }
  if (url.startsWith('https://video.bunnycdn.com/')) return Response.json({ guid: 'test-video', length: 12, status: 4, success: true })
  if (url.startsWith('https://challenges.cloudflare.com/')) return Response.json({ success: String(init.body).includes('response=good') })
  if (new URL(url, 'http://x').hostname.endsWith('.example.test')) {
    const rules = {
      deny: { 'X-Frame-Options': 'DENY' },
      sameorigin: { 'X-Frame-Options': 'SAMEORIGIN' },
      'csp-none': { 'Content-Security-Policy': "default-src *; frame-ancestors 'none'" },
      'csp-us': { 'Content-Security-Policy': 'frame-ancestors https://else.example.test http://localhost:3199' },
      'csp-wins': { 'Content-Security-Policy': 'frame-ancestors *', 'X-Frame-Options': 'DENY' },
    }
    const name = new URL(url).hostname.split('.')[0]
    if (name === 'unreachable') throw new TypeError('fetch failed')
    return new Response('<h1>Project</h1>', { headers: { 'Content-Type': 'text/html', ...rules[name] } })
  }
  return realFetch(input, init)
}
