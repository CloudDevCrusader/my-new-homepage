import type { Redis } from '@upstash/redis'
import type { H3Event } from 'h3'
import { mockEvent } from 'h3'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { StoredCommentRecord } from '../../schemas/comment'
import type { AuthSession } from '../../server/utils/authSession'
import { SESSION_COOKIE_NAME, signCookieValue } from '../../server/utils/authSession'
import { setRedisClientForTest } from '../../server/utils/commentsStore'
import getHandler from '../../server/comments/index.get'
import postHandler from '../../server/comments/index.post'
import streamHandler, {
  HEARTBEAT_INTERVAL_MS,
  POLL_INTERVAL_MS,
  STREAM_DURATION_MS,
} from '../../server/comments/stream.get'

interface MockStreamBundle {
  push: ReturnType<typeof vi.fn>
  onClosed: ReturnType<typeof vi.fn>
  close: ReturnType<typeof vi.fn>
  send: ReturnType<typeof vi.fn>
  triggerClosed: () => void
}

let activeStream: MockStreamBundle | null = null
const createEventStreamMock = vi.fn()

vi.mock('@upstash/redis', () => ({
  Redis: vi.fn(),
}))

vi.mock('h3', async (importOriginal) => {
  const actual = await importOriginal<typeof import('h3')>()
  return {
    ...actual,
    createEventStream: (...args: unknown[]) => createEventStreamMock(...args),
  }
})

const RUNTIME_CONFIG = {
  siteUrl: 'https://site.example.com',
  auth0Domain: 'tenant.auth0.com',
  auth0ClientId: 'client-id',
  auth0ClientSecret: 'client-secret',
  auth0SessionSecret: 'session-secret',
  commentsIpHashSecret: 'ip-hash-secret',
  upstashRedisRestUrl: 'https://redis.example.com',
  upstashRedisRestToken: 'redis-token',
  postSlugs: ['valid-slug'],
}

const g = globalThis as Record<string, unknown>
let previousUseRuntimeConfig: unknown

function makeRedis() {
  return {
    incr: vi.fn(),
    zadd: vi.fn(),
    zremrangebyrank: vi.fn(),
    zrange: vi.fn(),
    eval: vi.fn(),
  }
}

function makeStreamBundle(): MockStreamBundle {
  const closedListeners: Array<() => void> = []
  const bundle: MockStreamBundle = {
    push: vi.fn().mockResolvedValue(undefined),
    onClosed: vi.fn((cb: () => void) => {
      closedListeners.push(cb)
    }),
    close: vi.fn().mockResolvedValue(undefined),
    send: vi.fn(() => 'sse-stream-response'),
    triggerClosed() {
      for (const cb of closedListeners)
        cb()
    },
  }
  activeStream = bundle
  return bundle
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

function makeSessionCookie(overrides: Partial<AuthSession> = {}): string {
  const session: AuthSession = {
    sub: 'auth0|user-123',
    name: 'Ada Lovelace',
    picture: 'https://cdn.example.com/ada.png',
    exp: Math.floor(Date.now() / 1000) + 3600,
    ...overrides,
  }
  return `${SESSION_COOKIE_NAME}=${signCookieValue(session, RUNTIME_CONFIG.auth0SessionSecret)}`
}

function storedRecord(seq = 1, overrides: Partial<StoredCommentRecord> = {}): StoredCommentRecord {
  return {
    id: `comment-${seq}`,
    seq,
    postSlug: 'valid-slug',
    displayName: 'Ada Lovelace',
    picture: 'https://cdn.example.com/ada.png',
    body: 'Hello world',
    createdAt: '2026-12-28T00:00:00.000Z',
    authorSub: 'auth0|secret-sub',
    ...overrides,
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  activeStream = null
  previousUseRuntimeConfig = g.useRuntimeConfig
  g.useRuntimeConfig = () => RUNTIME_CONFIG
  createEventStreamMock.mockImplementation(() => makeStreamBundle())
})

afterEach(() => {
  setRedisClientForTest(null)
  vi.useRealTimers()
  if (previousUseRuntimeConfig === undefined)
    Reflect.deleteProperty(g, 'useRuntimeConfig')
  else
    g.useRuntimeConfig = previousUseRuntimeConfig
  vi.restoreAllMocks()
})

describe('GET /api/comments', () => {
  it('allows public reads without auth, sets no-store, and strips authorSub', async () => {
    const redis = makeRedis()
    redis.zrange.mockResolvedValueOnce([JSON.stringify(storedRecord(1)), storedRecord(2)])
    setRedisClientForTest(redis as unknown as Redis)

    const event = makeEvent('https://site.example.com/api/comments?post=valid-slug')
    const res = await getHandler(event) as { comments: Array<Record<string, unknown>>, latestSeq: number }

    expect(event.res.headers.get('Cache-Control')).toBe('no-store')
    expect(res.latestSeq).toBe(2)
    expect(res.comments).toHaveLength(2)
    expect(res.comments[0]).not.toHaveProperty('authorSub')
    expect(JSON.stringify(res)).not.toContain('auth0|secret-sub')
  })

  it('rejects unknown slugs with 404, invalid cursors with 400, and unconfigured Redis with 503', async () => {
    const redis = makeRedis()
    setRedisClientForTest(redis as unknown as Redis)

    await expect(getHandler(makeEvent('https://site.example.com/api/comments?post=unknown')))
      .rejects.toMatchObject({ statusCode: 404 })

    await expect(getHandler(makeEvent('https://site.example.com/api/comments?post=valid-slug&after=abc')))
      .rejects.toMatchObject({ statusCode: 400 })

    setRedisClientForTest(null)
    await expect(getHandler(makeEvent('https://site.example.com/api/comments?post=valid-slug')))
      .rejects.toMatchObject({ statusCode: 503 })
  })

  it('supports delta queries and preserves latestSeq when no newer comments exist', async () => {
    const redis = makeRedis()
    redis.zrange
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([storedRecord(7)])
    setRedisClientForTest(redis as unknown as Redis)

    const event = makeEvent('https://site.example.com/api/comments?post=valid-slug&after=7')
    const res = await getHandler(event) as { comments: unknown[], latestSeq: number }

    expect(res).toEqual({ comments: [], latestSeq: 7 })
    expect(redis.zrange).toHaveBeenNthCalledWith(1, 'comments:v1:valid-slug', 8, '+inf', { byScore: true })
    expect(redis.zrange).toHaveBeenNthCalledWith(2, 'comments:v1:valid-slug', -200, -1)
  })

  it('returns an opaque 500 on unexpected Redis errors', async () => {
    const redis = makeRedis()
    redis.zrange.mockRejectedValueOnce(new Error('secret redis connection detail'))
    setRedisClientForTest(redis as unknown as Redis)
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      await expect(getHandler(makeEvent('https://site.example.com/api/comments?post=valid-slug')))
        .rejects.toMatchObject({ statusCode: 500, statusMessage: 'Failed to load comments' })
    }
    finally {
      errorSpy.mockRestore()
    }
  })
})

describe('POST /api/comments', () => {
  function validBody(overrides: Record<string, unknown> = {}) {
    return {
      postSlug: 'valid-slug',
      body: 'A thoughtful comment',
      honeypot: '',
      startedAt: Date.now() - 5000,
      ...overrides,
    }
  }

  function postHeaders(overrides: Record<string, string> = {}) {
    return {
      'host': 'site.example.com',
      'origin': 'https://site.example.com',
      'content-type': 'application/json',
      'cookie': makeSessionCookie(),
      ...overrides,
    }
  }

  it('rejects cross-origin CSRF requests with 403 and unauthenticated requests with 401', async () => {
    const redis = makeRedis()
    setRedisClientForTest(redis as unknown as Redis)

    const crossOrigin = makeEvent('https://site.example.com/api/comments', {
      method: 'POST',
      headers: postHeaders({ origin: 'https://evil.example.com' }),
      body: validBody(),
    })
    await expect(postHandler(crossOrigin)).rejects.toMatchObject({ statusCode: 403 })

    const unauth = makeEvent('https://site.example.com/api/comments', {
      method: 'POST',
      headers: {
        'host': 'site.example.com',
        'origin': 'https://site.example.com',
        'content-type': 'application/json',
      },
      body: validBody(),
    })
    await expect(postHandler(unauth)).rejects.toMatchObject({ statusCode: 401 })
    expect(redis.zadd).not.toHaveBeenCalled()
  })

  it('validates body schema, post slug allowlist, and unconfigured Redis', async () => {
    setRedisClientForTest(null)
    const unconfigured = makeEvent('https://site.example.com/api/comments', {
      method: 'POST',
      headers: postHeaders(),
      body: validBody(),
    })
    await expect(postHandler(unconfigured)).rejects.toMatchObject({ statusCode: 503 })

    const redis = makeRedis()
    setRedisClientForTest(redis as unknown as Redis)
    const invalidBody = makeEvent('https://site.example.com/api/comments', {
      method: 'POST',
      headers: postHeaders(),
      body: validBody({ body: '' }),
    })
    await expect(postHandler(invalidBody)).rejects.toMatchObject({ statusCode: 400 })

    const unknownSlug = makeEvent('https://site.example.com/api/comments', {
      method: 'POST',
      headers: postHeaders(),
      body: validBody({ postSlug: 'not-a-real-post' }),
    })
    await expect(postHandler(unknownSlug)).rejects.toMatchObject({ statusCode: 404 })
  })

  it('silently drops non-empty honeypot submissions with 202 and zero Redis writes', async () => {
    const redis = makeRedis()
    setRedisClientForTest(redis as unknown as Redis)

    const event = makeEvent('https://site.example.com/api/comments', {
      method: 'POST',
      headers: postHeaders(),
      body: validBody({ honeypot: 'https://spam.example.com' }),
    })
    const res = await postHandler(event)

    expect(event.res.status).toBe(202)
    expect(res).toEqual({ ok: true, accepted: false, comment: null })
    expect(redis.eval).not.toHaveBeenCalled()
    expect(redis.incr).not.toHaveBeenCalled()
    expect(redis.zadd).not.toHaveBeenCalled()
  })

  it('enforces dual rate limits with 429 and Retry-After', async () => {
    const redis = makeRedis()
    redis.eval.mockResolvedValueOnce([3, 29])
    setRedisClientForTest(redis as unknown as Redis)

    const event = makeEvent('https://site.example.com/api/comments', {
      method: 'POST',
      headers: postHeaders(),
      body: validBody(),
    })
    await expect(postHandler(event)).rejects.toMatchObject({ statusCode: 429 })
    expect(event.res.headers.get('Retry-After')).toBe('29')
    expect(redis.zadd).not.toHaveBeenCalled()
  })

  it('rejects too-fast submissions and moderation violations with structured error codes', async () => {
    const redis = makeRedis()
    redis.eval.mockResolvedValue([1, 60])
    setRedisClientForTest(redis as unknown as Redis)

    const tooFast = makeEvent('https://site.example.com/api/comments', {
      method: 'POST',
      headers: postHeaders(),
      body: validBody({ startedAt: Date.now() - 200 }),
    })
    await expect(postHandler(tooFast)).rejects.toMatchObject({
      statusCode: 400,
      data: { code: 'too_fast' },
    })

    const profanity = makeEvent('https://site.example.com/api/comments', {
      method: 'POST',
      headers: postHeaders(),
      body: validBody({ body: 'What a shit idea' }),
    })
    await expect(postHandler(profanity)).rejects.toMatchObject({
      statusCode: 400,
      data: { code: 'moderation_profanity' },
    })

    const links = makeEvent('https://site.example.com/api/comments', {
      method: 'POST',
      headers: postHeaders(),
      body: validBody({ body: 'https://a.example https://b.example https://c.example' }),
    })
    await expect(postHandler(links)).rejects.toMatchObject({
      statusCode: 400,
      data: { code: 'moderation_links' },
    })

    const scheme = makeEvent('https://site.example.com/api/comments', {
      method: 'POST',
      headers: postHeaders(),
      body: validBody({ body: 'Click javascript:alert(1)' }),
    })
    await expect(postHandler(scheme)).rejects.toMatchObject({
      statusCode: 400,
      data: { code: 'moderation_scheme' },
    })
  })

  it('auto-publishes raw unescaped text with 201, trusts Auth0 session identity, and strips authorSub', async () => {
    const redis = makeRedis()
    redis.eval.mockResolvedValue([1, 60])
    redis.incr.mockResolvedValueOnce(11)
    redis.zadd.mockResolvedValueOnce(1)
    redis.zremrangebyrank.mockResolvedValueOnce(0)
    setRedisClientForTest(redis as unknown as Redis)

    const event = makeEvent('https://site.example.com/api/comments', {
      method: 'POST',
      headers: postHeaders(),
      body: {
        ...validBody({ body: '  <script>alert(1)</script>  ' }),
        displayName: 'Spoofed Name',
        authorSub: 'auth0|attacker',
      },
    })
    const res = await postHandler(event) as {
      ok: boolean
      accepted: boolean
      comment: Record<string, unknown>
    }

    expect(event.res.status).toBe(201)
    expect(res.ok).toBe(true)
    expect(res.accepted).toBe(true)
    expect(res.comment.seq).toBe(11)
    expect(res.comment.displayName).toBe('Ada Lovelace')
    expect(res.comment.picture).toBe('https://cdn.example.com/ada.png')
    expect(res.comment.body).toBe('<script>alert(1)</script>')
    expect(res.comment).not.toHaveProperty('authorSub')

    const stored = JSON.parse(String(redis.zadd.mock.calls[0]?.[1].member)) as StoredCommentRecord
    expect(stored.displayName).toBe('Ada Lovelace')
    expect(stored.authorSub).toBe('auth0|user-123')
    expect(stored.body).toBe('<script>alert(1)</script>')
  })

  it('returns an opaque 500 on unexpected Redis errors during POST', async () => {
    const redis = makeRedis()
    redis.eval.mockResolvedValue([1, 60])
    redis.incr.mockRejectedValueOnce(new Error('redis secret failure'))
    setRedisClientForTest(redis as unknown as Redis)
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      const event = makeEvent('https://site.example.com/api/comments', {
        method: 'POST',
        headers: postHeaders(),
        body: validBody(),
      })
      await expect(postHandler(event)).rejects.toMatchObject({
        statusCode: 500,
        statusMessage: 'Failed to create comment',
      })
    }
    finally {
      errorSpy.mockRestore()
    }
  })
})

describe('GET /api/comments/stream (SSE)', () => {
  it('returns 404 on unknown slug, 503 when unconfigured, and 429 on SSE rate limit', async () => {
    const redis = makeRedis()
    setRedisClientForTest(redis as unknown as Redis)

    await expect(streamHandler(makeEvent('https://site.example.com/api/comments/stream?post=unknown')))
      .rejects.toMatchObject({ statusCode: 404 })

    setRedisClientForTest(null)
    await expect(streamHandler(makeEvent('https://site.example.com/api/comments/stream?post=valid-slug')))
      .rejects.toMatchObject({ statusCode: 503 })

    redis.eval.mockResolvedValueOnce([13, 30])
    setRedisClientForTest(redis as unknown as Redis)
    const limited = makeEvent('https://site.example.com/api/comments/stream?post=valid-slug')
    await expect(streamHandler(limited)).rejects.toMatchObject({ statusCode: 429 })
    expect(limited.res.headers.get('Retry-After')).toBe('30')
  })

  it('pushes initial ping, prioritizes Last-Event-ID, streams public comments, sends heartbeat, and closes at lifetime', async () => {
    vi.useFakeTimers()
    const redis = makeRedis()
    redis.eval.mockResolvedValueOnce([1, 60])
    redis.zrange
      .mockResolvedValueOnce([storedRecord(6, { body: 'Live update' })])
      .mockResolvedValue([])
    setRedisClientForTest(redis as unknown as Redis)

    const event = makeEvent('https://site.example.com/api/comments/stream?post=valid-slug&after=2', {
      headers: { 'last-event-id': '5' },
    })
    const result = await streamHandler(event)

    expect(result).toBe('sse-stream-response')
    expect(createEventStreamMock).toHaveBeenCalledWith(event)
    expect(activeStream).not.toBeNull()
    expect(activeStream!.push).toHaveBeenNthCalledWith(1, { event: 'ping', data: '', retry: 5000 })

    // Advance to first poll (8s)
    await vi.advanceTimersByTimeAsync(POLL_INTERVAL_MS)
    expect(redis.zrange).toHaveBeenNthCalledWith(1, 'comments:v1:valid-slug', 6, '+inf', { byScore: true })
    expect(activeStream!.push).toHaveBeenCalledWith({
      id: '6',
      event: 'comment',
      data: expect.stringContaining('"body":"Live update"'),
    })
    const pushedCommentPayload = activeStream!.push.mock.calls.find(call => call[0]?.event === 'comment')?.[0]?.data as string
    expect(pushedCommentPayload).not.toContain('authorSub')
    expect(pushedCommentPayload).not.toContain('auth0|secret-sub')

    // Advance to heartbeat (20s total)
    await vi.advanceTimersByTimeAsync(HEARTBEAT_INTERVAL_MS - POLL_INTERVAL_MS)
    expect(activeStream!.push).toHaveBeenCalledWith({ event: 'ping', data: '' })

    // Advance to lifetime end (50s total)
    await vi.advanceTimersByTimeAsync(STREAM_DURATION_MS - HEARTBEAT_INTERVAL_MS)
    expect(activeStream!.close).toHaveBeenCalledTimes(1)

    // Ensure read-only stream never invokes write methods
    expect(redis.incr).not.toHaveBeenCalled()
    expect(redis.zadd).not.toHaveBeenCalled()
    expect(redis.zremrangebyrank).not.toHaveBeenCalled()
  })

  it('cleans up poll and heartbeat timers immediately when client closes the stream', async () => {
    vi.useFakeTimers()
    const redis = makeRedis()
    redis.eval.mockResolvedValueOnce([1, 60])
    redis.zrange.mockResolvedValue([])
    setRedisClientForTest(redis as unknown as Redis)

    const event = makeEvent('https://site.example.com/api/comments/stream?post=valid-slug')
    await streamHandler(event)

    expect(activeStream!.onClosed).toHaveBeenCalledTimes(1)
    activeStream!.push.mockClear()

    activeStream!.triggerClosed()
    await vi.advanceTimersByTimeAsync(STREAM_DURATION_MS + POLL_INTERVAL_MS)

    expect(redis.zrange).not.toHaveBeenCalled()
    expect(activeStream!.push).not.toHaveBeenCalled()
    expect(activeStream!.close).not.toHaveBeenCalled()
  })
})
