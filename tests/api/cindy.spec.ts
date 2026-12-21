import { Buffer } from 'node:buffer'
import { generateKeyPairSync, sign } from 'node:crypto'

import { env } from 'cloudflare:workers'

import { fetch, fetchWithAuth, deleteStoredLinks, setLinkStoreD1Mode, postJson } from '../utils'

const pair = generateKeyPairSync('ed25519')
const slug = 'cindy-test-' + crypto.randomUUID()
const other = 'other-' + crypto.randomUUID()
const url = 'https://example.com/class'
function envelope(command: unknown, at = Math.floor(Date.now() / 1000)) {
  const message = JSON.stringify({ aud: 'alink-cindy-v1', id: crypto.randomUUID(), at, command })
  return {
    message,
    signature: sign(null, Buffer.from(message), pair.privateKey).toString('base64url'),
  }
}
const send = (value: unknown, path = '/api/cindy') => postJson(path, value, false)
beforeAll(async () => {
  env.SINK_CINDY_PUBLIC_KEY = pair.publicKey
    .export({ format: 'der', type: 'spki' })
    .toString('base64')
  await setLinkStoreD1Mode()
})
afterAll(async () => {
  await deleteStoredLinks([slug, other])
  delete env.SINK_CINDY_PUBLIC_KEY
})
it('signs a creation once, rejects replays and conflicts, and reads its own destination', async () => {
  const req = envelope({ action: 'create', slug, url })
  expect((await send(req)).status).toBe(201)
  expect((await send(req)).status).toBe(409)
  expect(
    (await send(envelope({ action: 'create', slug, url: 'https://example.org' }))).status,
  ).toBe(409)
  const response = await send(envelope({ action: 'query', slug }))
  expect(response.status).toBe(200)
  expect(await response.json()).toMatchObject({ url, slug })
})
it('cannot read unassigned links, change ownership, enable proxies or use management routes', async () => {
  expect((await postJson('/api/link/create', { url, slug: other })).status).toBe(201)
  expect((await send(envelope({ action: 'query', slug: other }))).status).toBe(404)
  for (const extra of [
    { action: 'delete' },
    { action: 'edit' },
    { action: 'create', url, proxy: true },
    { action: 'create', url, ownerEmail: 'admin@example.org' },
    { action: 'create', url: 'file:///sample' },
  ]) {
    expect((await send(envelope({ slug: other, ...extra }))).status).toBe(400)
  }
  expect((await send(envelope({ action: 'query', slug: other }), '/api/link/delete')).status).toBe(
    401,
  )
  expect((await fetch('/api/security/events')).status).toBe(401)
  const log = await fetchWithAuth('/api/security/events')
  expect(log.status).toBe(200)
  expect(await log.text()).not.toContain(url)
})
it('rejects expired and modified envelopes', async () => {
  const req = envelope({ action: 'query', slug })
  expect((await send({ ...req, message: req.message + ' ' })).status).toBe(401)
  expect((await send(envelope({ action: 'query', slug }, 1))).status).toBe(401)
})
it('locks the failing client without locking other clients or public config', async () => {
  const ip = { 'CF-Connecting-IP': '192.0.2.13' }
  for (let i = 0; i < 8; i++)
    expect(
      (await fetch('/api/verify', { headers: { ...ip, Authorization: 'Bearer invalid-test' } }))
        .status,
    ).toBe(401)
  const locked = await fetch('/api/verify', {
    headers: { ...ip, Authorization: 'Bearer invalid-test' },
  })
  expect(locked.status).toBe(429)
  expect(locked.headers.get('retry-after')).toBe('60')
  expect((await fetchWithAuth('/api/verify', { headers: ip })).status).toBe(429)
  expect((await fetchWithAuth('/api/verify')).status).toBe(200)
  expect((await fetch('/api/config', { headers: ip })).status).toBe(200)
})
