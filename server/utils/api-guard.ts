import { createHash } from 'node:crypto'

import { and, eq, gt, lt } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import type { H3Event } from 'nitro/h3'
import { createError, getHeader, setResponseHeader } from 'nitro/h3'

import { apiEvents } from '../database/schema'
import { requireCloudflareEnv } from './bindings'

function clientKey(event: H3Event) {
  const ip = getHeader(event, 'cf-connecting-ip') || 'local'
  return createHash('sha256').update(ip).digest('hex')
}

export function nowSeconds() {
  return Math.floor(Date.now() / 1000)
}

function deny(event: H3Event): never {
  setResponseHeader(event, 'Retry-After', '60')
  throw createError({
    status: 429,
    statusText: 'Too Many Requests',
    headers: { 'Retry-After': '60' },
  })
}

async function limited(event: H3Event, kind: string): Promise<never> {
  const env = requireCloudflareEnv(event)
  // Bound logging independently of request volume. No URL, IP, user or credential in the notice.
  if ((await env.NOTICE_LIMIT.limit({ key: kind })).success) {
    const db = drizzle(env.DB)
    const at = nowSeconds()
    const entry = { id: kind + ':' + Math.floor(at / 60), kind, at, status: 429 }
    await db.batch([
      db.insert(apiEvents).values(entry).onConflictDoNothing(),
      db.delete(apiEvents).where(lt(apiEvents.at, at - 604800)),
    ])
    console.warn({ event: 'api.throttled', kind })
  }
  deny(event)
}

export async function guardApi(event: H3Event, credential: boolean) {
  const env = requireCloudflareEnv(event)
  const key = clientKey(event)
  if (!(await env.API_LIMIT.limit({ key })).success) await limited(event, 'api-limit')
  if (!credential) return
  const db = drizzle(env.DB)
  const blocked = await db
    .select({ at: apiEvents.at })
    .from(apiEvents)
    .where(and(eq(apiEvents.id, 'block:' + key), gt(apiEvents.at, nowSeconds() - 60)))
    .get()
  if (blocked) deny(event)
}

export async function authFailure(event: H3Event) {
  const env = requireCloudflareEnv(event)
  const key = clientKey(event)
  if ((await env.AUTH_FAILURES.limit({ key })).success) return
  const at = nowSeconds()
  await drizzle(env.DB)
    .insert(apiEvents)
    .values({ id: 'block:' + key, at, kind: 'block', status: 429 })
    .onConflictDoUpdate({ target: apiEvents.id, set: { at } })
  await limited(event, 'auth-limit')
}

export async function guardPlugin(event: H3Event) {
  const env = requireCloudflareEnv(event)
  if (!(await env.CINDY_LIMIT.limit({ key: 'alink-cindy' })).success)
    await limited(event, 'plugin-limit')
}
