import { eq, lt } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import { defineHandler } from 'nitro'
import { createError, setResponseHeader, setResponseStatus } from 'nitro/h3'
import { z } from 'zod'

import { CreateLinkSchema, SlugSchema } from '#shared/schemas/link'

import { apiEvents } from '../database/schema'
import { assertLinkStoreReady } from '../services/link-store/migration'
import { nowSeconds } from '../utils/api-guard'
import { requireCloudflareEnv } from '../utils/bindings'
import { saveNewLink } from '../utils/link-processing'
import { getAuthoritativeLink, normalizeSlug } from '../utils/link-store'
import { parseValidated } from '../utils/validation'

const slug = SlugSchema.min(1).max(80)
const commandSchema = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('query'), slug }),
  z.strictObject({
    action: z.literal('create'),
    slug,
    url: z
      .string()
      .max(16384)
      .refine((s) => {
        if (!URL.canParse(s)) return false
        const u = new URL(s)
        return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password
      }),
    expiration: z.number().int().positive().optional(),
  }),
])

export default defineHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const request = event.context.cindyRequest
  if (!request || event.context.authMethod !== 'cindy')
    throw createError({ status: 403, statusText: 'Forbidden' })
  const command = parseValidated(commandSchema, request.command)
  await assertLinkStoreReady(event)
  const db = drizzle(requireCloudflareEnv(event).DB)
  const at = nowSeconds()
  const [inserted] = await db.batch([
    db
      .insert(apiEvents)
      .values({ id: request.id, kind: command.action, at, status: 0 })
      .onConflictDoNothing()
      .returning({ id: apiEvents.id }),
    db.delete(apiEvents).where(lt(apiEvents.at, at - 604800)),
  ])
  if (!inserted.length) throw createError({ status: 409, statusText: 'Already processed' })
  let status = 500
  try {
    const slug = normalizeSlug(event, command.slug)
    const shortLink = 'https://lxj.ai/' + slug
    if (command.action === 'query') {
      const existing = await getAuthoritativeLink(event, slug)
      if (!existing || existing.ownerEmail !== event.context.userEmail)
        throw createError({ status: 404, statusText: 'Not Found' })
      status = 200
      const { url, expiration } = existing.link
      return { shortLink, slug, url, expiration }
    }
    const link = parseValidated(CreateLinkSchema, {
      url: command.url,
      slug,
      expiration: command.expiration,
    })
    await saveNewLink(event, link)
    status = 201
    setResponseStatus(event, status)
    return { shortLink, slug, expiration: link.expiration }
  } catch (e) {
    if (e && typeof e === 'object' && 'status' in e && typeof e.status === 'number')
      status = e.status
    throw e
  } finally {
    await db
      .update(apiEvents)
      .set({ status })
      .where(eq(apiEvents.id, request.id))
      .catch(() => console.warn({ event: 'api.audit-update-failed' }))
  }
})
