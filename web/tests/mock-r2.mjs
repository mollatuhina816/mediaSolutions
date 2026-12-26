// Loaded into the test server only. Sends R2 traffic to a small stand-in on this computer.
import http from 'node:http'
import https from 'node:https'
import { syncBuiltinESMExports } from 'node:module'

const real = https.request
https.request = (...args) => {
  const options = args[0]
  if (!String(options?.host ?? options?.hostname ?? '').endsWith('.r2.cloudflarestorage.com')) return real(...args)
  return http.request({ ...options, agent: undefined, host: '127.0.0.1', hostname: '127.0.0.1', port: process.env.TEST_R2_PORT, protocol: 'http:' }, ...args.slice(1))
}
syncBuiltinESMExports()
