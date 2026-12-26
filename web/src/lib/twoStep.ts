import { createHash, createHmac, randomBytes, timingSafeEqual } from 'crypto'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
const STEP_SECONDS = 30

export const newSecret = () => Array.from(randomBytes(32), (b) => ALPHABET[b & 31]).join('')

const decode = (secret: string) => {
  let bits = ''
  for (const c of secret) bits += ALPHABET.indexOf(c).toString(2).padStart(5, '0')
  return Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)))
}

/** RFC 6238: six digits, 30 seconds, SHA-1, which is what authenticator apps expect. */
export const codeAt = (secret: string, step: number) => {
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(step))
  const hash = createHmac('sha1', decode(secret)).update(counter).digest()
  const offset = hash[19] & 15
  return String((hash.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, '0')
}

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))

/** Returns the matching time step, or null. A step at or before `lastStep` was already used. */
export const matchCode = (secret: string, code: string, lastStep = 0, now = Date.now()) => {
  const current = Math.floor(now / 1000 / STEP_SECONDS)
  for (const step of [current, current - 1, current + 1]) {
    if (step > lastStep && same(codeAt(secret, step), code)) return step
  }
  return null
}

export const hashRecovery = (code: string) =>
  createHash('sha256').update(code.toUpperCase().replace(/[^A-Z2-7]/g, '')).digest('hex')

/** 80 random bits each, so a plain hash is enough to store them. */
export const newRecoveryCodes = () =>
  Array.from({ length: 8 }, () =>
    Array.from(randomBytes(16), (b) => ALPHABET[b & 31]).join('').match(/.{4}/g)!.join('-'),
  )
