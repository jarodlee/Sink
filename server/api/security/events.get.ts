import { desc, gt, inArray, and } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import { defineHandler } from 'nitro'
import { createError, setResponseHeader } from 'nitro/h3'

import { apiEvents } from '../../database/schema'
import { nowSeconds } from '../../utils/api-guard'
import { requireCloudflareEnv } from '../../utils/bindings'
import { isAdmin } from '../../utils/ownership'

export default defineHandler(async (event) => {
  if (!isAdmin(event)) throw createError({ status: 403, statusText: 'Forbidden' })
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const db = drizzle(requireCloudflareEnv(event).DB)
  const recent = gt(apiEvents.at, nowSeconds() - 604800)
  const [limit, events] = await db.batch([
    db
      .select({ at: apiEvents.at })
      .from(apiEvents)
      .where(and(recent, inArray(apiEvents.kind, ['auth-limit', 'plugin-limit', 'api-limit'])))
      .orderBy(desc(apiEvents.at))
      .limit(1),
    db
      .select({ at: apiEvents.at, kind: apiEvents.kind, status: apiEvents.status })
      .from(apiEvents)
      .where(and(recent, inArray(apiEvents.kind, ['create', 'query'])))
      .orderBy(desc(apiEvents.at))
      .limit(50),
  ])
  return { lastLimit: limit[0]?.at ?? null, events }
})
