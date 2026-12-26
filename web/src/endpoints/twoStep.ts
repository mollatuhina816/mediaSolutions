import type { Endpoint, PayloadRequest } from 'payload'
import QRCode from 'qrcode'

import { hasRole } from '../access/roles'
import { checkCode } from '../hooks/twoStepLogin'
import { hashRecovery, matchCode, newRecoveryCodes, newSecret } from '../lib/twoStep'

const reply = (body: object, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const bodyOf = async (req: PayloadRequest) => ((await req.json?.().catch(() => null)) ?? {}) as Record<string, unknown>
const load = (req: PayloadRequest, id: number | string) =>
  req.payload.findByID({ collection: 'users', id, overrideAccess: true, req, showHiddenFields: true })
const save = (req: PayloadRequest, id: number | string, data: Record<string, unknown>) =>
  req.payload.db.updateOne({ collection: 'users', id, data, req })

export const twoStepEndpoints: Endpoint[] = [
  {
    path: '/two-step/setup',
    method: 'post',
    handler: async (req) => {
      if (!req.user) return reply({ error: 'Sign in first.' }, 401)
      const user = await load(req, req.user.id)
      if (user.twoStepEnabled) return reply({ error: 'Two-step sign-in is already on.' }, 400)
      const secret = newSecret()
      await save(req, user.id, { twoStepSecret: req.payload.encrypt(secret) })
      const label = encodeURIComponent(`Aspiring Media:${user.email}`)
      const qr = await QRCode.toDataURL(`otpauth://totp/${label}?secret=${secret}&issuer=Aspiring%20Media`, { margin: 1, width: 200 })
      return reply({ qr, secret })
    },
  },
  {
    path: '/two-step/enable',
    method: 'post',
    handler: async (req) => {
      if (!req.user) return reply({ error: 'Sign in first.' }, 401)
      const { code } = await bodyOf(req)
      const user = await load(req, req.user.id)
      if (user.twoStepEnabled || !user.twoStepSecret) return reply({ error: 'Start the setup again.' }, 400)
      const step = matchCode(req.payload.decrypt(user.twoStepSecret), String(code ?? '').trim())
      if (step === null) return reply({ error: 'That code is not right. Try the newest one.' }, 400)
      const recovery = newRecoveryCodes()
      await save(req, user.id, {
        twoStepEnabled: true,
        twoStepLastStep: step,
        twoStepRecovery: recovery.map(hashRecovery),
      })
      return reply({ recovery })
    },
  },
  {
    path: '/two-step/disable',
    method: 'post',
    handler: async (req) => {
      if (!req.user) return reply({ error: 'Sign in first.' }, 401)
      const { code, id } = await bodyOf(req)
      const target = (id as number | string | undefined) ?? req.user.id
      const self = String(target) === String(req.user.id)
      if (!self && !hasRole(req.user, 'admin')) return reply({ error: 'Only an Admin can do this.' }, 403)
      const user = await load(req, target).catch(() => null)
      if (!user) return reply({ error: 'Account not found.' }, 404)
      // An Admin helps a colleague who lost their phone. For your own account, prove you hold the code.
      if (self && user.twoStepEnabled && !checkCode(req, user as never, String(code ?? ''))) {
        return reply({ error: 'That code is not right.' }, 400)
      }
      await save(req, user.id, { twoStepEnabled: false, twoStepLastStep: 0, twoStepRecovery: null, twoStepSecret: null })
      return reply({ ok: true })
    },
  },
]
