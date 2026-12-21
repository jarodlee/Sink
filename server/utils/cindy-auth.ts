import { Buffer } from 'node:buffer'
import { createPublicKey, verify } from 'node:crypto'

import type { H3Event } from 'nitro/h3'
import { createError, getHeader, readBody } from 'nitro/h3'
import { z } from 'zod'

import { authFailure, guardPlugin, nowSeconds } from './api-guard'
import { requireCloudflareEnv } from './bindings'

const envelope = z.strictObject({
  message: z.string().max(28000),
  signature: z.string().regex(/^[A-Za-z0-9_-]{86}$/),
})
const claims = z.strictObject({
  aud: z.literal('alink-cindy-v1'),
  at: z.number().int(),
  id: z.uuid(),
  command: z.record(z.string(), z.unknown()),
})

function decode(input: unknown, publicKey: string) {
  const parsed = envelope.safeParse(input)
  if (!parsed.success) return null
  const { message, signature } = parsed.data
  try {
    const key = createPublicKey({
      key: Buffer.from(publicKey, 'base64'),
      format: 'der',
      type: 'spki',
    })
    if (
      key.asymmetricKeyType !== 'ed25519' ||
      !verify(null, Buffer.from(message), key, Buffer.from(signature, 'base64url'))
    )
      return null
    const value = claims.safeParse(JSON.parse(message))
    if (value.success && Math.abs(nowSeconds() - value.data.at) <= 60) return value.data
  } catch {
    return null
  }
  return null
}

export async function authenticateCindy(event: H3Event) {
  const env = requireCloudflareEnv(event)
  const length = Number(getHeader(event, 'content-length'))
  if (!Number.isSafeInteger(length) || length <= 0 || length > 65536)
    throw createError({ status: 413, statusText: 'Invalid request size' })
  if (!env.SINK_CINDY_PUBLIC_KEY)
    throw createError({ status: 503, statusText: 'Plugin not paired' })
  const request = decode(await readBody(event), env.SINK_CINDY_PUBLIC_KEY)
  if (!request) {
    await authFailure(event)
    throw createError({ status: 401, statusText: 'Unauthorized' })
  }
  await guardPlugin(event)
  event.context.authMethod = 'cindy'
  event.context.userID = 'cindy'
  event.context.userEmail = 'cindy@alink.invalid'
  event.context.cindyRequest = request
}
