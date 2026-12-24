import type { H3Event } from 'h3'
import { describe, expect, it, vi } from 'vitest'

import {
  enforceRateLimit,
  trimAndValidateMessages,
} from '../../server/assistant/guardrails'
import { assistantRequestSchema } from '../../schemas/assistant'

interface MockEventBundle {
  event: H3Event
  responseHeaders: Headers
}

function createMockEvent(ip: string): MockEventBundle {
  const reqHeaders = new Headers({ 'x-forwarded-for': ip })
  const responseHeaders = new Headers()
  const socket = { remoteAddress: ip }
  const event = {
    node: {
      req: { headers: { 'x-forwarded-for': ip }, socket },
      res: {
        setHeader(name: string, value: string | string[]) {
          responseHeaders.set(name, Array.isArray(value) ? value.join(', ') : value)
        },
        getHeader(name: string) {
          return responseHeaders.get(name) ?? undefined
        },
      },
    },
    // h3 2.x reads event.req.headers and writes event.res.headers as Web Headers.
    req: { headers: reqHeaders, socket },
    res: { headers: responseHeaders },
  } as unknown as H3Event
  return { event, responseHeaders }
}

function expect429(bundle: MockEventBundle, fn: () => void): number {
  try {
    fn()
    throw new Error('expected 429')
  }
  catch (err: unknown) {
    const e = err as { statusCode?: number }
    expect(e.statusCode).toBe(429)
    const retryAfterRaw = bundle.responseHeaders.get('Retry-After')
    expect(retryAfterRaw).toBeDefined()
    const retryAfter = Number(retryAfterRaw)
    expect(retryAfter).toBeGreaterThanOrEqual(1)
    return retryAfter
  }
}

describe('enforceRateLimit', () => {
  it('allows the 5-request burst, then returns 429 with Retry-After', () => {
    const bundle = createMockEvent('203.0.113.10')

    for (let i = 0; i < 5; i++) expect(() => enforceRateLimit(bundle.event)).not.toThrow()
    const retryAfter = expect429(bundle, () => enforceRateLimit(bundle.event))
    expect(retryAfter).toBeLessThanOrEqual(60)
  })

  it('allows 15 requests across the sliding window, then 429s on the window', () => {
    vi.useFakeTimers()
    const start = Date.now()
    vi.setSystemTime(start)
    const bundle = createMockEvent('203.0.113.11')

    try {
      let t = start
      for (let i = 0; i < 15; i++) {
        // Clear the 1-minute burst window between bursts (61s steps, total
        // well inside the 10-minute sliding window).
        if (i === 5 || i === 10) {
          t += 61_000
          vi.setSystemTime(t)
        }
        expect(() => enforceRateLimit(bundle.event)).not.toThrow()
      }
      vi.setSystemTime(t + 61_000)
      const retryAfter = expect429(bundle, () => enforceRateLimit(bundle.event))
      // Oldest hit was at `start` (183s ago), so remaining window is ~417s (< 600s).
      expect(retryAfter).toBeLessThan(600)
    }
    finally {
      vi.useRealTimers()
    }
  })

  it('prevents fixed-window boundary burst doubling across sliding-window edge', () => {
    vi.useFakeTimers()
    const start = Date.now()
    vi.setSystemTime(start)
    const bundle = createMockEvent('203.0.113.14')

    try {
      // 1 request at t=0, then 14 requests spaced across t=6m..9m50s (within 10m).
      enforceRateLimit(bundle.event)
      vi.setSystemTime(start + 6 * 60_000)
      for (let i = 0; i < 5; i++) enforceRateLimit(bundle.event)
      vi.setSystemTime(start + 7 * 60_000 + 5_000)
      for (let i = 0; i < 5; i++) enforceRateLimit(bundle.event)
      vi.setSystemTime(start + 8 * 60_000 + 10_000)
      for (let i = 0; i < 4; i++) enforceRateLimit(bundle.event)

      // At t=10m01s, only the t=0 hit expired (14 hits remain), so 1 more is allowed
      // and the next MUST 429 instead of resetting all 14 recent hits.
      vi.setSystemTime(start + 10 * 60_000 + 1_000)
      expect(() => enforceRateLimit(bundle.event)).not.toThrow()
      expect429(bundle, () => enforceRateLimit(bundle.event))
    }
    finally {
      vi.useRealTimers()
    }
  })

  it('does not leak rate limits between clients', () => {
    const a = createMockEvent('203.0.113.12')
    const b = createMockEvent('203.0.113.13')

    for (let i = 0; i < 5; i++) enforceRateLimit(a.event)
    expect(() => enforceRateLimit(b.event)).not.toThrow()
  })
})

describe('trimAndValidateMessages', () => {
  const validLegacy = [
    { role: 'user', content: 'Which roles have you had?' },
    { role: 'assistant', content: 'Several.' },
  ]

  it('normalizes legacy content messages into AI SDK v7 UIMessage parts', () => {
    expect(trimAndValidateMessages(validLegacy)).toEqual([
      { role: 'user', parts: [{ type: 'text', text: 'Which roles have you had?' }] },
      { role: 'assistant', parts: [{ type: 'text', text: 'Several.' }] },
    ])
  })

  it('accepts native AI SDK v7 UIMessage parts payloads including step-start metadata', () => {
    const uiMessages = [
      {
        id: 'm1',
        role: 'user',
        parts: [{ type: 'text', text: 'Line 1\nLine 2\tindented' }],
      },
      {
        id: 'm2',
        role: 'assistant',
        parts: [
          { type: 'step-start' },
          { type: 'text', text: 'Assistant reply with\r\nmultiple lines and > 500 chars: ' + 'x'.repeat(800) },
        ],
      },
    ]

    const normalized = trimAndValidateMessages(uiMessages)
    expect(normalized).toHaveLength(2)
    expect(normalized[0]).toEqual({
      role: 'user',
      parts: [{ type: 'text', text: 'Line 1\nLine 2\tindented' }],
    })
    expect(normalized[1]?.role).toBe('assistant')
    expect((normalized[1]?.parts[0] as { text: string }).text.length).toBeGreaterThan(800)
  })

  it('rejects more than 12 messages', () => {
    const tooMany = Array.from({ length: 13 }, (_, i) => ({
      role: i % 2 === 0 ? 'user' : 'assistant',
      content: 'x',
    }))
    expect(() => trimAndValidateMessages(tooMany)).toThrowError(/Maximum 12 messages/)
  })

  it('rejects a user turn over 500 characters with HTTP 400 error', () => {
    try {
      trimAndValidateMessages([{ role: 'user', content: 'a'.repeat(501) }])
      throw new Error('expected 400')
    }
    catch (err: unknown) {
      expect(err).toMatchObject({
        statusCode: 400,
        statusMessage: 'Message exceeds 500 character limit',
      })
    }
  })

  it('rejects an assistant turn over 4000 characters with HTTP 400 error', () => {
    try {
      trimAndValidateMessages([{ role: 'assistant', parts: [{ type: 'text', text: 'a'.repeat(4001) }] }])
      throw new Error('expected 400')
    }
    catch (err: unknown) {
      expect(err).toMatchObject({
        statusCode: 400,
        statusMessage: 'Assistant message exceeds 4000 character limit',
      })
    }
  })

  it('rejects history over 6000 characters', () => {
    const long = Array.from({ length: 7 }, () => ({ role: 'assistant' as const, content: 'a'.repeat(900) }))
    expect(() => trimAndValidateMessages(long)).toThrowError(/6000 characters/)
  })

  it('rejects disallowed ASCII control characters while permitting newlines and tabs', () => {
    expect(() => trimAndValidateMessages([{ role: 'user', content: 'hello\u0000world' }]))
      .toThrowError(/control characters/)
    expect(() => trimAndValidateMessages([{ role: 'user', content: 'hello\n\r\tworld' }]))
      .not.toThrow()
  })

  it('rejects system and tool roles with HTTP 400 error', () => {
    for (const role of ['system', 'tool']) {
      try {
        trimAndValidateMessages([{ role, content: 'x' }])
        throw new Error(`expected 400 for role ${role}`)
      }
      catch (err: unknown) {
        expect(err).toMatchObject({
          statusCode: 400,
          statusMessage: 'Unsupported message role',
        })
      }
    }
  })

  it('rejects malformed message shapes with HTTP 400 instead of raw ZodError', () => {
    try {
      trimAndValidateMessages([{ role: 'user', parts: [{ type: 'text', text: 123 }] }])
      throw new Error('expected 400')
    }
    catch (err: unknown) {
      expect(err).toMatchObject({
        statusCode: 400,
      })
    }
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
