import { createHash } from 'node:crypto'
import { mockEvent } from 'h3'
import { describe, expect, it } from 'vitest'
import {
  assertSameOrigin,
  createPkcePair,
  sanitizeAvatarUrl,
  sanitizeReturnTo,
  signCookieValue,
  verifyCookieValue,
} from '../../server/utils/authSession'

const SECRET = 'session-test-secret'

function makeEvent(headers: Record<string, string> = {}) {
  return mockEvent('https://site.example.com/api/auth/test', { headers })
}

describe('Phase 12 Auth0 session utilities', () => {
  it('creates a CSPRNG verifier/state pair with an S256 challenge', () => {
    const pair = createPkcePair()
    expect(pair.codeVerifier.length).toBeGreaterThan(20)
    expect(pair.state.length).toBeGreaterThan(20)
    expect(pair.codeChallenge).toBe(createHash('sha256').update(pair.codeVerifier).digest('base64url'))
    expect(pair.codeChallenge).not.toBe(pair.codeVerifier)
  })

  it('signs and verifies valid cookies and rejects tampering, expiry, and wrong secrets', () => {
    const payload = { sub: 'auth0|user', name: 'Ada', exp: Math.floor(Date.now() / 1000) + 60 }
    const token = signCookieValue(payload, SECRET)
    expect(verifyCookieValue(token, SECRET)).toEqual(payload)

    const [encodedPayload, signature] = token.split('.')
    const changedPayload = Buffer.from(JSON.stringify({ ...payload, name: 'Mallory' })).toString('base64url')
    expect(verifyCookieValue(`${changedPayload}.${signature}`, SECRET)).toBeNull()
    const changedSignature = `${encodedPayload}.${signature.startsWith('a') ? 'b' : 'a'}${signature.slice(1)}`
    expect(verifyCookieValue(changedSignature, SECRET)).toBeNull()
    expect(verifyCookieValue(token, 'wrong-secret')).toBeNull()

    const expired = signCookieValue({ ...payload, exp: Math.floor(Date.now() / 1000) - 1 }, SECRET)
    expect(verifyCookieValue(expired, SECRET)).toBeNull()
  })

  it('allows only safe relative return paths', () => {
    expect(sanitizeReturnTo('/en/posts')).toBe('/en/posts')
    expect(sanitizeReturnTo('/de/posts/slug?x=1')).toBe('/de/posts/slug?x=1')
    for (const candidate of [
      '//evil.com',
      'https://evil.com',
      '/\\evil',
      '/safe\r\nLocation: https://evil.com',
      '/safe#fragment',
    ]) {
      expect(sanitizeReturnTo(candidate), candidate).toBe(candidate === '/safe#fragment' ? '/safe' : '/en/posts')
    }
  })

  it('allows only HTTPS avatar URLs without credentials', () => {
    expect(sanitizeAvatarUrl('https://cdn.example.com/avatar.png')).toBe('https://cdn.example.com/avatar.png')
    for (const candidate of [
      'http://cdn.example.com/avatar.png',
      'javascript:alert(1)',
      'data:image/png;base64,abc',
      'https://user:pass@cdn.example.com/avatar.png',
    ]) {
      expect(sanitizeAvatarUrl(candidate), candidate).toBeUndefined()
    }
  })

  it('accepts same-origin requests and throws 403 for cross-origin requests', () => {
    expect(() => assertSameOrigin(makeEvent({
      host: 'site.example.com',
      origin: 'https://site.example.com',
    }))).not.toThrow()
    expect(() => assertSameOrigin(makeEvent({
      host: 'site.example.com',
      origin: 'https://evil.com',
    }))).toThrowError(expect.objectContaining({ statusCode: 403 }))
  })
})
