/** True when the visitor passed the spam check, or when Turnstile is not set up. */
export const passedTurnstile = async (token: string) => {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return true
  if (!token) return false
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: token }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null)
  return Boolean(((await response?.json().catch(() => null)) as { success?: boolean } | null)?.success)
}
