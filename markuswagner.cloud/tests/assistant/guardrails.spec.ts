import type { H3Event } from 'h3'
import { describe, expect, it, vi } from 'vitest'

import {
  enforceRateLimit,
  trimAndValidateMessages,
} from '../../server/assistant/guardrails'
import { assistantRequestSchema } from '../../schemas/assistant'

function eventFor(ip: string): H3Event {
  const headers = new Headers({ 'x-forwarded-for': ip })
  const socket = { remoteAddress: ip }
  return {
    node: { req: { headers, socket } },
    // h3 2.x reads event.req.headers as a web-standard Headers object.
    req: { headers, socket },
  } as unknown as H3Event
}

function expect429(fn: () => void) {
  try {
    fn()
    throw new Error('expected 429')
  }
  catch (err: unknown) {
    const e = err as { statusCode?: number, headers?: Record<string, string>, cause?: { headers?: Record<string, string> } }
    expect(e.statusCode).toBe(429)
    // h3 wraps the original error; headers live on the cause.
    const headers = (e.headers ?? e.cause?.headers) as unknown
    const retryAfter = headers instanceof Headers
      ? headers.get('Retry-After')
      : (headers as Record<string, string> | undefined)?.['Retry-After']
    expect(retryAfter).toBeDefined()
  }
}

describe('enforceRateLimit', () => {
  it('allows the 5-request burst, then returns 429 with Retry-After', () => {
    const event = eventFor('203.0.113.10')

    for (let i = 0; i < 5; i++) expect(() => enforceRateLimit(event)).not.toThrow()
    expect429(() => enforceRateLimit(event))
  })

  it('allows 15 requests across the sliding window, then 429s on the window', () => {
    vi.useFakeTimers()
    const start = Date.now()
    vi.setSystemTime(start)
    const event = eventFor('203.0.113.11')

    try {
      let t = start
      for (let i = 0; i < 15; i++) {
        // Clear the 1-minute burst window between bursts (61s steps, total
        // well inside the 10-minute sliding window).
        if (i === 5 || i === 10) {
          t += 61_000
          vi.setSystemTime(t)
        }
        expect(() => enforceRateLimit(event)).not.toThrow()
      }
      vi.setSystemTime(t + 61_000)
      expect429(() => enforceRateLimit(event))
    }
    finally {
      vi.useRealTimers()
    }
  })

  it('does not leak rate limits between clients', () => {
    const a = eventFor('203.0.113.12')
    const b = eventFor('203.0.113.13')

    for (let i = 0; i < 5; i++) enforceRateLimit(a)
    expect(() => enforceRateLimit(b)).not.toThrow()
  })
})

describe('trimAndValidateMessages', () => {
  const valid = [
    { role: 'user', content: 'Which roles have you had?' },
    { role: 'assistant', content: 'Several.' },
  ]

  it('accepts a valid bounded conversation', () => {
    expect(trimAndValidateMessages(valid)).toEqual(valid)
  })

  it('rejects more than 12 messages', () => {
    const tooMany = Array.from({ length: 13 }, (_, i) => ({
      role: i % 2 === 0 ? 'user' : 'assistant',
      content: 'x',
    }))
    expect(() => trimAndValidateMessages(tooMany)).toThrowError(/Maximum 12 messages/)
  })

  it('rejects a turn over 500 characters', () => {
    expect(() => trimAndValidateMessages([{ role: 'user', content: 'a'.repeat(501) }]))
      .toThrowError(/500 character limit/)
  })

  it('rejects history over 6000 characters', () => {
    const long = Array.from({ length: 7 }, () => ({ role: 'user' as const, content: 'a'.repeat(900) }))
    expect(() => trimAndValidateMessages(long)).toThrowError(/6000 characters/)
  })

  it('rejects ASCII control characters', () => {
    expect(() => trimAndValidateMessages([{ role: 'user', content: 'hello\u0000world' }]))
      .toThrowError(/control characters/)
  })

  it('rejects unsupported roles', () => {
    expect(() => trimAndValidateMessages([{ role: 'tool', content: 'x' }])
      .toThrow())
  })
})

describe('assistantRequestSchema', () => {
  it('rejects unsupported locales', () => {
    expect(assistantRequestSchema.safeParse({
      messages: [{ role: 'user', content: 'hi' }],
      locale: 'fr',
    }).success).toBe(false)
  })

  it('accepts a bounded request with the default locale', () => {
    const parsed = assistantRequestSchema.safeParse({
      messages: [{ role: 'user', content: 'hi' }],
    })
    expect(parsed.success).toBe(true)
  })
})
