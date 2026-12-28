import type { H3Event } from 'h3'
import { createError, defineEventHandler, getQuery, sendRedirect } from 'h3'
import {
  type AuthStatePayload,
  STATE_COOKIE_NAME,
  STATE_TTL_SECONDS,
  createPkcePair,
  getAuthConfig,
  sanitizeReturnTo,
  setAuthCookie,
  signCookieValue,
} from '../utils/authSession'

export default defineEventHandler((event: H3Event) => {
  const config = getAuthConfig(event)
  if (!config) {
    throw createError({ statusCode: 503, statusMessage: 'Auth service not configured' })
  }

  const query = getQuery(event)
  const returnTo = sanitizeReturnTo(query.returnTo)
  const { state, codeVerifier, codeChallenge } = createPkcePair()
  const statePayload: AuthStatePayload = {
    state,
    codeVerifier,
    returnTo,
    exp: Math.floor(Date.now() / 1000) + STATE_TTL_SECONDS,
  }

  setAuthCookie(
    event,
    STATE_COOKIE_NAME,
    signCookieValue(statePayload, config.auth0SessionSecret),
    STATE_TTL_SECONDS,
  )

  const authorizeUrl = new URL(`https://${config.auth0Domain}/authorize`)
  authorizeUrl.searchParams.set('response_type', 'code')
  authorizeUrl.searchParams.set('client_id', config.auth0ClientId)
  authorizeUrl.searchParams.set('redirect_uri', `${config.siteUrl}/api/auth/callback`)
  authorizeUrl.searchParams.set('scope', 'openid profile')
  authorizeUrl.searchParams.set('state', state)
  authorizeUrl.searchParams.set('code_challenge', codeChallenge)
  authorizeUrl.searchParams.set('code_challenge_method', 'S256')

  return sendRedirect(event, authorizeUrl.toString(), 302)
})
