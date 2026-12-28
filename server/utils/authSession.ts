import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'
import { createError, deleteCookie, getCookie, getHeader, setCookie } from 'h3'

export const SESSION_COOKIE_NAME = 'mw_auth_session'
export const STATE_COOKIE_NAME = 'mw_auth_state'
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60
export const STATE_TTL_SECONDS = 10 * 60

export interface AuthSession {
  sub: string
  name: string
  picture?: string
  exp: number
}

export interface AuthStatePayload {
  state: string
  codeVerifier: string
  returnTo: string
  exp: number
}

export interface PublicAuthUser {
  name: string
  picture?: string
}

export interface AuthConfig {
  auth0Domain: string
  auth0ClientId: string
  auth0ClientSecret: string
  auth0SessionSecret: string
  siteUrl: string
}

type RuntimeConfigRecord = Record<string, unknown>

function readRuntimeConfig(event: H3Event): RuntimeConfigRecord {
  try {
    return useRuntimeConfig(event) as RuntimeConfigRecord
  }
  catch {
    // Tests and isolated server utilities may not have Nuxt's auto-import installed.
    return {}
  }
}

function readString(
  config: RuntimeConfigRecord,
  key: string,
  environmentKey: string,
): string {
  const configured = config[key]
  if (typeof configured === 'string' && configured.trim())
    return configured.trim()

  const environmentValue = process.env[environmentKey]
  return typeof environmentValue === 'string' ? environmentValue.trim() : ''
}

function normalizeAuth0Domain(raw: string): string | null {
  let value = raw.trim().toLowerCase()
  if (value.startsWith('https://'))
    value = value.slice('https://'.length)
  else if (value.includes('://'))
    return null

  value = value.replace(/\/+$/, '')
  if (!value || value.length > 253 || /[\s\\/@?#]/.test(value))
    return null

  const labels = value.split('.')
  if (labels.length < 2)
    return null

  const labelPattern = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/
  if (!labels.every(label => labelPattern.test(label)))
    return null

  return value
}

function normalizeSiteUrl(raw: string): string | null {
  if (!raw)
    return null

  try {
    const url = new URL(raw)
    if (
      (url.protocol !== 'https:' && url.protocol !== 'http:')
      || url.username
      || url.password
      || url.search
      || url.hash
    ) {
      return null
    }
    return url.toString().replace(/\/$/, '')
  }
  catch {
    return null
  }
}

function siteUrlForRequest(event: H3Event, explicit?: string): string {
  if (explicit?.trim())
    return explicit.trim()

  const config = readRuntimeConfig(event)
  return readString(config, 'siteUrl', 'NUXT_PUBLIC_SITE_URL')
}

export function getAuthConfig(event: H3Event): AuthConfig | null {
  const config = readRuntimeConfig(event)
  const auth0Domain = normalizeAuth0Domain(readString(config, 'auth0Domain', 'NUXT_PRIVATE_AUTH0_DOMAIN'))
  const auth0ClientId = readString(config, 'auth0ClientId', 'NUXT_PRIVATE_AUTH0_CLIENT_ID')
  const auth0ClientSecret = readString(config, 'auth0ClientSecret', 'NUXT_PRIVATE_AUTH0_CLIENT_SECRET')
  const auth0SessionSecret = readString(config, 'auth0SessionSecret', 'NUXT_PRIVATE_AUTH0_SESSION_SECRET')
  const siteUrl = normalizeSiteUrl(siteUrlForRequest(event))

  if (!auth0Domain || !auth0ClientId || !auth0ClientSecret || !auth0SessionSecret || !siteUrl)
    return null

  return {
    auth0Domain,
    auth0ClientId,
    auth0ClientSecret,
    auth0SessionSecret,
    siteUrl,
  }
}

function hasControlCharacters(value: string): boolean {
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index)
    if (code < 0x20 || code === 0x7F)
      return true
  }
  return false
}

function sanitizeReturnToValue(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw || raw.length > 512)
    return null
  if (
    !raw.startsWith('/')
    || raw.startsWith('//')
    || raw.includes('\\')
    || hasControlCharacters(raw)
    || raw.includes('://')
  ) {
    return null
  }

  // A return target is a path and query only. Fragments are not needed for
  // authentication and are removed rather than allowed to hide malformed input.
  const fragmentIndex = raw.indexOf('#')
  const base = fragmentIndex >= 0 ? raw.slice(0, fragmentIndex) : raw
  if (!base.startsWith('/') || base.startsWith('//'))
    return null

  const queryIndex = base.indexOf('?')
  const path = queryIndex >= 0 ? base.slice(0, queryIndex) : base
  if (
    path.length > 1
    && (/^%2f/i.test(path.slice(1)) || /%5c/i.test(path))
  ) {
    return null
  }

  return base || '/'
}

export function sanitizeReturnTo(raw: unknown, fallback = '/en/posts'): string {
  const safeFallback = sanitizeReturnToValue(fallback) ?? '/en/posts'
  return sanitizeReturnToValue(raw) ?? safeFallback
}

export function sanitizeAvatarUrl(raw: unknown): string | undefined {
  if (
    typeof raw !== 'string'
    || !raw
    || raw.length > 1024
    || raw.trim() !== raw
    || hasControlCharacters(raw)
  ) {
    return undefined
  }

  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password)
      return undefined
    return url.toString()
  }
  catch {
    return undefined
  }
}

export function createPkcePair(): {
  codeVerifier: string
  codeChallenge: string
  state: string
} {
  const codeVerifier = randomBytes(32).toString('base64url')
  const codeChallenge = createHash('sha256').update(codeVerifier).digest('base64url')
  const state = randomBytes(24).toString('base64url')
  return { codeVerifier, codeChallenge, state }
}

export function signCookieValue(payload: unknown, secret: string): string {
  if (!secret)
    throw new Error('Auth cookie secret is required')

  const json = JSON.stringify(payload)
  if (json === undefined)
    throw new Error('Auth cookie payload must be JSON-serializable')

  const encodedPayload = Buffer.from(json).toString('base64url')
  const signature = createHmac('sha256', secret).update(encodedPayload).digest('base64url')
  return `${encodedPayload}.${signature}`
}

export function verifyCookieValue<T>(token: string, secret: string): T | null {
  if (typeof token !== 'string' || !secret)
    return null

  const parts = token.split('.')
  if (parts.length !== 2 || !parts[0] || !parts[1])
    return null

  const [encodedPayload, encodedSignature] = parts
  const expectedSignature = createHmac('sha256', secret).update(encodedPayload).digest()
  const actualSignature = Buffer.from(encodedSignature, 'base64url')
  if (
    actualSignature.length !== expectedSignature.length
    || !timingSafeEqual(actualSignature, expectedSignature)
  ) {
    return null
  }

  try {
    const payload: unknown = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'))
    if (typeof payload !== 'object' || payload === null || Array.isArray(payload))
      return null

    const exp = (payload as { exp?: unknown }).exp
    if (
      typeof exp !== 'number'
      || !Number.isFinite(exp)
      || exp <= Math.floor(Date.now() / 1000)
    ) {
      return null
    }

    return payload as T
  }
  catch {
    return null
  }
}

function requestHost(event: H3Event): string {
  const forwarded = getHeader(event, 'x-forwarded-host')?.split(',')[0]?.trim()
  const host = getHeader(event, 'host')?.trim()
  return (forwarded || host || '').toLowerCase()
}

function localHostname(host: string): string {
  if (host.startsWith('[')) {
    const closingBracket = host.indexOf(']')
    return closingBracket >= 0 ? host.slice(1, closingBracket) : host
  }
  return host.replace(/:\d+$/, '')
}

function isLocalHost(host: string): boolean {
  const hostname = localHostname(host)
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1'
}

export function isSecureRequest(event: H3Event): boolean {
  if (process.env.NODE_ENV === 'production')
    return true

  const forwardedProto = getHeader(event, 'x-forwarded-proto')?.trim().toLowerCase()
  if (forwardedProto?.startsWith('https'))
    return true

  const siteUrl = siteUrlForRequest(event)
  if (!siteUrl.toLowerCase().startsWith('https://'))
    return false

  try {
    const siteHost = new URL(siteUrl).hostname.toLowerCase()
    const host = requestHost(event) || siteHost
    return !isLocalHost(host)
  }
  catch {
    return false
  }
}

function authCookieOptions(event: H3Event) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: isSecureRequest(event),
    path: '/',
  }
}

export function setAuthCookie(
  event: H3Event,
  name: string,
  value: string,
  maxAgeSeconds: number,
): void {
  setCookie(event, name, value, {
    ...authCookieOptions(event),
    maxAge: maxAgeSeconds,
  })
}

export function clearAuthCookie(event: H3Event, name: string): void {
  deleteCookie(event, name, authCookieOptions(event))
}

export function readAuthSession(event: H3Event): AuthSession | null {
  const config = getAuthConfig(event)
  if (!config)
    return null

  const token = getCookie(event, SESSION_COOKIE_NAME)
  if (!token)
    return null

  const session = verifyCookieValue<AuthSession>(token, config.auth0SessionSecret)
  if (
    !session
    || typeof session.sub !== 'string'
    || !session.sub.trim()
    || typeof session.name !== 'string'
    || !session.name.trim()
    || typeof session.exp !== 'number'
    || !Number.isFinite(session.exp)
  ) {
    return null
  }

  const picture = session.picture === undefined ? undefined : sanitizeAvatarUrl(session.picture)
  return {
    sub: session.sub,
    name: session.name,
    exp: session.exp,
    ...(picture ? { picture } : {}),
  }
}

function forbiddenOrigin(): never {
  throw createError({ statusCode: 403, statusMessage: 'Forbidden origin' })
}

function originUrl(raw: string): URL | null {
  try {
    const url = new URL(raw)
    if (
      (url.protocol !== 'https:' && url.protocol !== 'http:')
      || url.username
      || url.password
    ) {
      return null
    }
    return url
  }
  catch {
    return null
  }
}

export function assertSameOrigin(event: H3Event, allowedSiteUrl?: string): void {
  const allowedHosts = new Set<string>()
  const addHost = (value: string | undefined): void => {
    const normalized = value?.trim().toLowerCase()
    if (normalized)
      allowedHosts.add(normalized)
  }

  addHost(getHeader(event, 'host'))
  addHost(getHeader(event, 'x-forwarded-host')?.split(',')[0])

  const configuredSiteUrl = siteUrlForRequest(event, allowedSiteUrl)
  if (configuredSiteUrl) {
    const siteUrl = originUrl(configuredSiteUrl)
    if (siteUrl)
      addHost(siteUrl.host)
  }

  if (process.env.NODE_ENV !== 'production') {
    allowedHosts.add('localhost')
    allowedHosts.add('127.0.0.1')
    const host = requestHost(event)
    if (isLocalHost(host)) {
      allowedHosts.add(host)
      allowedHosts.add(localHostname(host))
    }
  }

  const origin = getHeader(event, 'origin')?.trim()
  if (origin) {
    const parsedOrigin = originUrl(origin)
    if (!parsedOrigin || !allowedHosts.has(parsedOrigin.host.toLowerCase()))
      forbiddenOrigin()
    return
  }

  const fetchSite = getHeader(event, 'sec-fetch-site')?.trim().toLowerCase()
  if (fetchSite) {
    if (fetchSite === 'same-origin')
      return
    forbiddenOrigin()
  }

  const referer = getHeader(event, 'referer')?.trim()
  if (referer) {
    const parsedReferer = originUrl(referer)
    if (parsedReferer && allowedHosts.has(parsedReferer.host.toLowerCase()))
      return
  }

  forbiddenOrigin()
}
