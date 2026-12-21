import { timingSafeEqual } from 'node:crypto'

import { defineMiddleware } from 'nitro'
import { createError, getHeader, getRequestURL, setResponseHeader } from 'nitro/h3'

import { getRuntimeConfig } from '../config/runtime'
import { authFailure, guardApi } from '../utils/api-guard'
import { authenticateCindy } from '../utils/cindy-auth'
import {
  isCloudflareAccessRequestAllowed,
  mapCloudflareAccessIdentity,
  verifyCloudflareAccess,
} from '../utils/cloudflare-access'
import { isAdmin } from '../utils/ownership'

const ADMIN_ONLY_ROUTES = /^\/api\/(?:backup|link\/migration\/run|link\/owner|link\/owners)\/?$/

export default defineMiddleware(async (event) => {
  const pathname = event.url.pathname
  if (!pathname.startsWith('/api/')) return

  const plugin = pathname === '/api/cindy' && event.req.method === 'POST'
  const token = getHeader(event, 'Authorization')?.replace(/^Bearer\s+/, '')
  const credential = !!token && token !== 'Bearer'
  await guardApi(event, plugin || credential)
  if (plugin) return authenticateCindy(event)

  // Public read-only runtime configuration endpoint for the SPA frontend.
  if ((event.req.method === 'GET' || event.req.method === 'HEAD') && pathname === '/api/config')
    return

  if (await verifySiteToken(token, getRuntimeConfig(event).siteToken)) {
    event.context.authMethod = 'site-token'
    event.context.userID = 'root'
    event.context.userEmail = `root@${getRequestURL(event).hostname}`
    return
  }

  const accessIdentity = await verifyCloudflareAccess(event)
  if (accessIdentity) {
    if (isCloudflareAccessRequestAllowed(event)) {
      Object.assign(
        event.context,
        mapCloudflareAccessIdentity(accessIdentity, getRequestURL(event).hostname),
      )
      if (ADMIN_ONLY_ROUTES.test(pathname) && !isAdmin(event)) {
        throw createError({
          status: 403,
          statusText: 'Forbidden',
        })
      }
      return
    }

    throw createError({
      status: 403,
      statusText: 'Forbidden',
    })
  }

  if (credential) await authFailure(event)
  setResponseHeader(event, 'WWW-Authenticate', 'Bearer')

  if (token && token.length < 8) {
    throw createError({
      status: 401,
      statusText: 'Token is too short',
      headers: { 'WWW-Authenticate': 'Bearer' },
    })
  }

  throw createError({
    status: 401,
    statusText: 'Unauthorized',
    headers: { 'WWW-Authenticate': 'Bearer' },
  })
})

async function verifySiteToken(provided: string | undefined, expected: string): Promise<boolean> {
  if (!provided || !expected) return false

  const encoder = new TextEncoder()
  const [providedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(provided || '')),
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
  ])
  return timingSafeEqual(new Uint8Array(providedHash), new Uint8Array(expectedHash))
}
