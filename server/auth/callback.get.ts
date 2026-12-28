import { timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'
import {
  createError,
  defineEventHandler,
  getCookie,
  getQuery,
  sendRedirect,
} from 'h3'
import {
  type AuthSession,
  type AuthStatePayload,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  STATE_COOKIE_NAME,
  clearAuthCookie,
  getAuthConfig,
  sanitizeAvatarUrl,
  sanitizeReturnTo,
  setAuthCookie,
  signCookieValue,
  verifyCookieValue,
} from '../utils/authSession'

function badRequest(statusMessage: string): never {
  throw createError({ statusCode: 400, statusMessage })
}

function upstreamFailure(statusMessage: string, status?: number): never {
  if (status === undefined)
    console.error(`[auth/callback] ${statusMessage}`)
  else
    console.error(`[auth/callback] ${statusMessage}`, status)
  throw createError({ statusCode: 502, statusMessage })
}

async function readJsonObject(response: Response): Promise<Record<string, unknown> | null> {
  try {
    const value: unknown = await response.json()
    return typeof value === 'object' && value !== null && !Array.isArray(value)
      ? value as Record<string, unknown>
      : null
  }
  catch {
    return null
  }
}

function validStatePayload(payload: AuthStatePayload | null): payload is AuthStatePayload {
  return Boolean(
    payload
    && typeof payload.state === 'string'
    && payload.state
    && typeof payload.codeVerifier === 'string'
    && payload.codeVerifier
    && typeof payload.returnTo === 'string'
    && payload.returnTo
    && typeof payload.exp === 'number'
    && Number.isFinite(payload.exp),
  )
}

function authErrorTarget(returnTo: string): string {
  const safeReturnTo = sanitizeReturnTo(returnTo)
  return `${safeReturnTo}${safeReturnTo.includes('?') ? '&' : '?'}authError=denied`
}

function displayName(userinfo: Record<string, unknown>): string {
  const candidates: unknown[] = [userinfo.name, userinfo.nickname, userinfo.preferred_username]
  const rawName = candidates.find(
    (value): value is string => typeof value === 'string' && value.trim().length > 0,
  ) ?? 'Member'

  let cleaned = ''
  for (let index = 0; index < rawName.length; index++) {
    const code = rawName.charCodeAt(index)
    if (code >= 0x20 && code !== 0x7F)
      cleaned += rawName[index]
  }
  return cleaned.trim().slice(0, 60) || 'Member'
}

export default defineEventHandler(async (event: H3Event) => {
  const config = getAuthConfig(event)
  if (!config) {
    throw createError({ statusCode: 503, statusMessage: 'Auth service not configured' })
  }

  const stateToken = getCookie(event, STATE_COOKIE_NAME)
  // The state cookie is single-use, including when Auth0 returns an error.
  clearAuthCookie(event, STATE_COOKIE_NAME)
  const query = getQuery(event)

  if (query.error !== undefined) {
    let returnTo = '/en/posts'
    if (stateToken) {
      const errorState = verifyCookieValue<AuthStatePayload>(stateToken, config.auth0SessionSecret)
      if (validStatePayload(errorState))
        returnTo = sanitizeReturnTo(errorState.returnTo)
    }
    return sendRedirect(event, authErrorTarget(returnTo), 302)
  }

  if (!stateToken)
    badRequest('Invalid auth state')

  const statePayload = verifyCookieValue<AuthStatePayload>(stateToken, config.auth0SessionSecret)
  if (!validStatePayload(statePayload))
    badRequest('Invalid auth state')

  const receivedState = typeof query.state === 'string' ? query.state : ''
  const receivedStateBuffer = Buffer.from(receivedState)
  const expectedStateBuffer = Buffer.from(statePayload.state)
  if (
    receivedStateBuffer.length !== expectedStateBuffer.length
    || !timingSafeEqual(receivedStateBuffer, expectedStateBuffer)
  ) {
    badRequest('Invalid auth state')
  }

  const code = typeof query.code === 'string' ? query.code : ''
  if (!code)
    badRequest('Invalid authorization code')

  const redirectUri = `${config.siteUrl}/api/auth/callback`
  let tokenResponse: Response
  try {
    tokenResponse = await fetch(`https://${config.auth0Domain}/oauth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: config.auth0ClientId,
        client_secret: config.auth0ClientSecret,
        code,
        code_verifier: statePayload.codeVerifier,
        redirect_uri: redirectUri,
      }).toString(),
    })
  }
  catch {
    upstreamFailure('Auth0 token exchange failed')
  }

  if (!tokenResponse.ok)
    upstreamFailure('Auth0 token exchange failed', tokenResponse.status)

  const tokenData = await readJsonObject(tokenResponse)
  const accessToken = tokenData?.access_token
  if (typeof accessToken !== 'string' || !accessToken)
    upstreamFailure('Auth0 token exchange failed', tokenResponse.status)

  let userinfoResponse: Response
  try {
    userinfoResponse = await fetch(`https://${config.auth0Domain}/userinfo`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
    })
  }
  catch {
    upstreamFailure('Auth0 userinfo request failed')
  }

  if (!userinfoResponse.ok)
    upstreamFailure('Auth0 userinfo request failed', userinfoResponse.status)

  const userinfo = await readJsonObject(userinfoResponse)
  if (typeof userinfo?.sub !== 'string' || !userinfo.sub.trim())
    upstreamFailure('Auth0 userinfo request failed', userinfoResponse.status)

  const picture = sanitizeAvatarUrl(userinfo.picture)
  const session: AuthSession = {
    sub: userinfo.sub,
    name: displayName(userinfo),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    ...(picture ? { picture } : {}),
  }

  setAuthCookie(
    event,
    SESSION_COOKIE_NAME,
    signCookieValue(session, config.auth0SessionSecret),
    SESSION_TTL_SECONDS,
  )

  return sendRedirect(event, sanitizeReturnTo(statePayload.returnTo), 302)
})
