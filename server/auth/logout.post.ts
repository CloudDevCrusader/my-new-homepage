import type { H3Event } from 'h3'
import { defineEventHandler, readBody } from 'h3'
import {
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  assertSameOrigin,
  clearAuthCookie,
  getAuthConfig,
  sanitizeReturnTo,
} from '../utils/authSession'

export default defineEventHandler(async (event: H3Event) => {
  const config = getAuthConfig(event)
  assertSameOrigin(event, config?.siteUrl)

  let body: unknown
  try {
    body = await readBody(event)
  }
  catch {
    body = undefined
  }

  clearAuthCookie(event, SESSION_COOKIE_NAME)
  clearAuthCookie(event, STATE_COOKIE_NAME)

  if (!config)
    return { ok: true, logoutUrl: null }

  const requestedReturnTo = typeof body === 'object' && body !== null
    ? (body as { returnTo?: unknown }).returnTo
    : undefined
  const returnTo = sanitizeReturnTo(requestedReturnTo, '/')
  const logoutReturnTo = `${config.siteUrl}${returnTo}`
  const logoutUrl = `https://${config.auth0Domain}/v2/logout?client_id=${encodeURIComponent(config.auth0ClientId)}&returnTo=${encodeURIComponent(logoutReturnTo)}`

  return { ok: true, logoutUrl }
})
