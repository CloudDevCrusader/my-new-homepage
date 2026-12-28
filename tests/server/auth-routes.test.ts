import type { H3Event } from 'h3'
import { mockEvent } from 'h3'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AuthSession, AuthStatePayload } from '../../server/utils/authSession'
import {
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  signCookieValue,
  verifyCookieValue,
} from '../../server/utils/authSession'
import callbackHandler from '../../server/auth/callback.get'
import loginHandler from '../../server/auth/login.get'
import logoutHandler from '../../server/auth/logout.post'
import meHandler from '../../server/auth/me.get'

const AUTH_CONFIG = {
  auth0Domain: 'tenant.auth0.com',
  auth0ClientId: 'client-id',
  auth0ClientSecret: 'client-secret',
  auth0SessionSecret: 'session-secret',
  siteUrl: 'https://site.example.com',
}

const ENV_KEYS = [
  'NUXT_PRIVATE_AUTH0_DOMAIN',
  'NUXT_PRIVATE_AUTH0_CLIENT_ID',
  'NUXT_PRIVATE_AUTH0_CLIENT_SECRET',
  'NUXT_PRIVATE_AUTH0_SESSION_SECRET',
  'NUXT_PUBLIC_SITE_URL',
] as const

const g = globalThis as Record<string, unknown>
const fetchMock = vi.fn()
let previousUseRuntimeConfig: unknown
let previousFetch: unknown
let previousEnv: Record<string, string | undefined>

function futureExp(): number {
  return Math.floor(Date.now() / 1000) + 3600
}

function makeEvent(
  url: string,
  options: { method?: string, headers?: Record<string, string>, body?: unknown } = {},
): H3Event {
  return mockEvent(url, {
    method: options.method ?? 'GET',
    headers: options.headers,
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  })
}

function setCookies(event: H3Event): string[] {
  const headers = event.res.headers as Headers & { getSetCookie: () => string[] }
  return headers.getSetCookie()
}

function cookieValue(event: H3Event, name: string): string | undefined {
  const cookie = setCookies(event).find(value => value.startsWith(`${name}=`))
  return cookie?.split(';', 1)[0]?.split('=').slice(1).join('=')
}

function stateToken(returnTo = '/en/posts'): { token: string, payload: AuthStatePayload } {
  const payload: AuthStatePayload = {
    state: 'expected-state',
    codeVerifier: 'test-verifier',
    returnTo,
    exp: futureExp(),
  }
  return { token: signCookieValue(payload, AUTH_CONFIG.auth0SessionSecret), payload }
}

function sessionToken(): string {
  return signCookieValue({
    sub: 'auth0|user',
    name: 'Ada Lovelace',
    picture: 'https://cdn.example.com/avatar.png',
    exp: futureExp(),
  } satisfies AuthSession, AUTH_CONFIG.auth0SessionSecret)
}

function redirectParts(result: unknown): { status: number, location: string } {
  const response = result as { status: number, headers: Headers }
  return { status: response.status, location: response.headers.get('location') ?? '' }
}

beforeEach(() => {
  vi.clearAllMocks()
  previousUseRuntimeConfig = g.useRuntimeConfig
  previousFetch = g.fetch
  previousEnv = Object.fromEntries(ENV_KEYS.map(key => [key, process.env[key]]))
  for (const key of ENV_KEYS)
    Reflect.deleteProperty(process.env, key)
  g.useRuntimeConfig = () => AUTH_CONFIG
  g.fetch = fetchMock
})

afterEach(() => {
  if (previousUseRuntimeConfig === undefined)
    Reflect.deleteProperty(g, 'useRuntimeConfig')
  else
    g.useRuntimeConfig = previousUseRuntimeConfig
  if (previousFetch === undefined)
    Reflect.deleteProperty(g, 'fetch')
  else
    g.fetch = previousFetch
  for (const key of ENV_KEYS) {
    const value = previousEnv[key]
    if (value === undefined)
      Reflect.deleteProperty(process.env, key)
    else
      process.env[key] = value
  }
  vi.restoreAllMocks()
})

describe('Phase 12 Auth0 routes', () => {
  it('returns 503 for login when Auth0 is unconfigured', async () => {
    g.useRuntimeConfig = () => ({})
    await expect(Promise.resolve().then(() => loginHandler(makeEvent('https://site.example.com/api/auth/login'))))
      .rejects.toMatchObject({ statusCode: 503 })
  })

  it('redirects login to Auth0 with S256 PKCE and an HttpOnly state cookie', async () => {
    const event = makeEvent('https://site.example.com/api/auth/login?returnTo=%2Fde%2Fposts%2Fslug%3Fx%3D1', {
      headers: { host: 'site.example.com' },
    })
    const result = redirectParts(await loginHandler(event))
    expect(result.status).toBe(302)
    const location = new URL(result.location)
    expect(location.hostname).toBe('tenant.auth0.com')
    expect(location.pathname).toBe('/authorize')
    expect(location.searchParams.get('response_type')).toBe('code')
    expect(location.searchParams.get('client_id')).toBe('client-id')
    expect(location.searchParams.get('redirect_uri')).toBe('https://site.example.com/api/auth/callback')
    expect(location.searchParams.get('code_challenge_method')).toBe('S256')
    expect(location.searchParams.get('code_challenge')).toBeTruthy()
    expect(location.searchParams.get('state')).toBeTruthy()
    const stateCookie = setCookies(event).find(value => value.startsWith(`${STATE_COOKIE_NAME}=`))
    expect(stateCookie).toContain('HttpOnly')
    expect(stateCookie).toContain('SameSite=Lax')
  })

  it('rejects bad callback state and redirects Auth0 denial safely', async () => {
    const badEvent = makeEvent('https://site.example.com/api/auth/callback?state=wrong&code=abc', {
      headers: { cookie: `${STATE_COOKIE_NAME}=not-a-valid-token` },
    })
    await expect(callbackHandler(badEvent)).rejects.toMatchObject({ statusCode: 400 })

    const { token } = stateToken('/en/posts')
    const deniedEvent = makeEvent('https://site.example.com/api/auth/callback?error=access_denied&state=expected-state', {
      headers: { cookie: `${STATE_COOKIE_NAME}=${token}` },
    })
    const denied = redirectParts(await callbackHandler(deniedEvent))
    expect(denied.status).toBe(302)
    expect(denied.location).toBe('/en/posts?authError=denied')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('exchanges the callback code, sets a safe session cookie, and redirects to returnTo', async () => {
    const { token } = stateToken('/de/posts/slug?x=1')
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ access_token: 'access-token' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        sub: 'auth0|user',
        name: 'Ada Lovelace',
        picture: 'https://cdn.example.com/avatar.png',
      }), { status: 200, headers: { 'content-type': 'application/json' } }))

    const event = makeEvent('https://site.example.com/api/auth/callback?state=expected-state&code=auth-code', {
      headers: { cookie: `${STATE_COOKIE_NAME}=${token}` },
    })
    const result = redirectParts(await callbackHandler(event))
    expect(result).toEqual({ status: 302, location: '/de/posts/slug?x=1' })
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe('https://tenant.auth0.com/oauth/token')
    expect(String(fetchMock.mock.calls[0]?.[1]?.body)).toContain('code_verifier=test-verifier')
    expect(String(fetchMock.mock.calls[1]?.[0])).toBe('https://tenant.auth0.com/userinfo')

    const rawSession = cookieValue(event, SESSION_COOKIE_NAME)
    expect(rawSession).toBeTruthy()
    const session = verifyCookieValue<AuthSession>(rawSession ?? '', AUTH_CONFIG.auth0SessionSecret)
    expect(session).toMatchObject({
      sub: 'auth0|user',
      name: 'Ada Lovelace',
      picture: 'https://cdn.example.com/avatar.png',
    })
    expect(setCookies(event).join('\n')).toContain('HttpOnly')
    expect(setCookies(event).some(value => value.startsWith(`${STATE_COOKIE_NAME}=`))).toBe(true)
  })

  it('returns an opaque 502 when the upstream token exchange fails', async () => {
    const { token } = stateToken()
    fetchMock.mockResolvedValueOnce(new Response('upstream detail', { status: 500 }))
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      const event = makeEvent('https://site.example.com/api/auth/callback?state=expected-state&code=auth-code', {
        headers: { cookie: `${STATE_COOKIE_NAME}=${token}` },
      })
      await expect(callbackHandler(event)).rejects.toMatchObject({ statusCode: 502 })
    }
    finally {
      errorSpy.mockRestore()
    }
  })

  it('checks logout Origin, clears cookies, and returns a safe Auth0 logout URL', async () => {
    const crossOrigin = makeEvent('https://site.example.com/api/auth/logout', {
      method: 'POST',
      headers: { host: 'site.example.com', origin: 'https://evil.com' },
      body: { returnTo: '/en/posts' },
    })
    await expect(logoutHandler(crossOrigin)).rejects.toMatchObject({ statusCode: 403 })

    const event = makeEvent('https://site.example.com/api/auth/logout', {
      method: 'POST',
      headers: { host: 'site.example.com', origin: 'https://site.example.com' },
      body: { returnTo: '/en/posts' },
    })
    const result = await logoutHandler(event) as { ok: boolean, logoutUrl: string }
    expect(result.ok).toBe(true)
    const logoutUrl = new URL(result.logoutUrl)
    expect(logoutUrl.hostname).toBe('tenant.auth0.com')
    expect(logoutUrl.pathname).toBe('/v2/logout')
    expect(logoutUrl.searchParams.get('returnTo')).toBe('https://site.example.com/en/posts')
    expect(setCookies(event).some(value => value.startsWith(`${SESSION_COOKIE_NAME}=`))).toBe(true)
    expect(setCookies(event).some(value => value.startsWith(`${STATE_COOKIE_NAME}=`))).toBe(true)
  })

  it('returns only public user fields from me and never exposes sub or exp', async () => {
    const anonymous = await meHandler(makeEvent('https://site.example.com/api/auth/me'))
    expect(anonymous).toEqual({ authenticated: false, user: null })

    const event = makeEvent('https://site.example.com/api/auth/me', {
      headers: { cookie: `${SESSION_COOKIE_NAME}=${sessionToken()}` },
    })
    const result = await meHandler(event) as { authenticated: boolean, user: { name: string, picture?: string } }
    expect(result).toEqual({
      authenticated: true,
      user: { name: 'Ada Lovelace', picture: 'https://cdn.example.com/avatar.png' },
    })
    expect(result.user).not.toHaveProperty('sub')
    expect(result.user).not.toHaveProperty('exp')
    expect(JSON.stringify(result)).not.toContain('auth0|user')
    expect(event.res.headers.get('Cache-Control')).toBe('no-store')
  })
})
