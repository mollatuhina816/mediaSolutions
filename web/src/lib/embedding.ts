const REMEMBER = 10 * 60 * 1000
const known = new Map<string, { allowed: boolean; until: number }>()

const matches = (source: string, page: URL, site: URL) => {
  if (source === '*') return true
  if (source === "'self'") return page.origin === site.origin
  if (/^https?:$/.test(source)) return site.protocol === source || (source === 'http:' && site.protocol === 'https:')
  const [, scheme, host, port] = source.match(/^(?:(https?):\/\/)?([^/:]+)(?::(\d+|\*))?/) ?? []
  if (!host || (scheme && `${scheme}:` !== site.protocol)) return false
  if (port ? port !== '*' && port !== site.port : site.port) return false
  return host.startsWith('*.') ? site.hostname.endsWith(host.slice(1)) : host === site.hostname
}

/** Whether these headers let `site` show `page` inside itself. Browsers apply the same rules. */
export const headersAllow = (headers: Headers, page: URL, site: URL) => {
  const rules = (headers.get('content-security-policy') ?? '')
    .split(/[;,]/).map((rule) => rule.trim().toLowerCase().split(/\s+/)).filter(([name]) => name === 'frame-ancestors')
  // When both are sent, browsers ignore the older X-Frame-Options.
  if (rules.length) return rules.every(([, ...sources]) => sources.some((s) => matches(s, page, site)))
  const old = (headers.get('x-frame-options') ?? '').toLowerCase()
  return !(old.includes('deny') || (old.includes('sameorigin') && page.origin !== site.origin))
}

/** A browser does not tell a page that a frame was refused, so the server asks the website beforehand. */
export const allowsEmbedding = async (link: string, siteOrigin: string) => {
  const key = `${siteOrigin} ${link}`
  const old = known.get(key)
  if (old && old.until > Date.now()) return old.allowed
  let allowed = true // No answer here does not mean none for the visitor, so the window still tries.
  try {
    const res = await fetch(link, { cache: 'no-store', headers: { Accept: 'text/html' }, signal: AbortSignal.timeout(5000) })
    void res.body?.cancel()
    allowed = headersAllow(res.headers, new URL(res.url || link), new URL(siteOrigin))
  } catch {
    return allowed
  }
  if (known.size > 500) known.clear()
  known.set(key, { allowed, until: Date.now() + REMEMBER })
  return allowed
}
