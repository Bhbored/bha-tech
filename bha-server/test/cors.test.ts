import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import type { AddressInfo } from 'node:net'
import { createApp } from '../src/app'

test('the API grants CORS only to configured website origins, including in development', async (t) => {
  const website = 'https://www.example.com'
  const previousOrigins = process.env.WEBSITE_ORIGINS
  const previousEnvironment = process.env.NODE_ENV
  process.env.NODE_ENV = 'development'
  process.env.WEBSITE_ORIGINS = `https://example.com, ${website}`
  const server = createApp().listen(0, '127.0.0.1')
  t.after(() => {
    server.close()
    if (previousOrigins === undefined) delete process.env.WEBSITE_ORIGINS
    else process.env.WEBSITE_ORIGINS = previousOrigins
    if (previousEnvironment === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = previousEnvironment
  })
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`

  const response = await fetch(base + '/health', { headers: { Origin: website } })
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('access-control-allow-origin'), website)
  assert.match(response.headers.get('vary') ?? '', /Origin/i)
  assert.equal(response.headers.get('access-control-allow-credentials'), null)

  const preflight = (origin: string, headers = 'Content-Type') => fetch(base + '/health', {
    method: 'OPTIONS',
    headers: {
      Origin: origin,
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': headers,
    },
  })
  assert.equal((await preflight(website)).status, 204)
  assert.equal((await preflight(website, 'Authorization')).status, 403)
  for (const origin of ['https://www.example.com.invalid', 'http://localhost:5173', 'null']) {
    assert.equal((await preflight(origin)).status, 403)
    const denied = await fetch(base + '/health', { headers: { Origin: origin } })
    assert.equal(denied.headers.get('access-control-allow-origin'), null)
  }
  const portalWrite = await fetch(base + '/login', {
    method: 'POST',
    headers: { Origin: website, 'Sec-Fetch-Site': 'cross-site' },
  })
  assert.equal(portalWrite.status, 403)
})
