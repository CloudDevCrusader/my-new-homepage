import type { Redis } from '@upstash/redis'
import { mockEvent } from 'h3'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { StoredCommentRecord } from '../../schemas/comment'
import {
  appendComment,
  checkAtomicRateLimit,
  enforceCommentPostRateLimit,
  hashClientIp,
  listComments,
  listCommentsAfter,
  setRedisClientForTest,
  toPublicComment,
} from '../../server/utils/commentsStore'

const { redisConstructorMock } = vi.hoisted(() => ({ redisConstructorMock: vi.fn() }))

vi.mock('@upstash/redis', () => ({
  Redis: redisConstructorMock,
}))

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

function storedRecord(seq = 1): StoredCommentRecord {
  return {
    id: `comment-${seq}`,
    seq,
    postSlug: 'valid-slug',
    displayName: 'Ada',
    body: 'Hello <script>alert(1)</script>',
    createdAt: '2026-12-28T00:00:00.000Z',
    authorSub: 'auth0|user',
  }
}

function makeEvent(headers: Record<string, string> = {}) {
  return mockEvent('https://site.example.com/api/comments', { headers })
}

beforeEach(() => {
  vi.clearAllMocks()
  previousUseRuntimeConfig = g.useRuntimeConfig
  g.useRuntimeConfig = () => ({
    commentsIpHashSecret: 'test-secret',
    upstashRedisRestUrl: 'https://redis.example.com',
    upstashRedisRestToken: 'redis-token',
  })
})

afterEach(() => {
  setRedisClientForTest(null)
  vi.useRealTimers()
  if (previousUseRuntimeConfig === undefined)
    Reflect.deleteProperty(g, 'useRuntimeConfig')
  else
    g.useRuntimeConfig = previousUseRuntimeConfig
})

describe('Phase 12 Upstash comments store', () => {
  it('uses monotonic INCR scores, caps the ZSET at 200, and returns a public projection', async () => {
    const redis = makeRedis()
    redis.incr.mockResolvedValueOnce(1).mockResolvedValueOnce(2)
    redis.zadd.mockResolvedValue(1)
    redis.zremrangebyrank.mockResolvedValue(0)
    setRedisClientForTest(redis as unknown as Redis)

    const first = await appendComment(redis as unknown as Redis, {
      postSlug: 'valid-slug',
      displayName: 'Ada',
      body: '<script>alert(1)</script>',
      authorSub: 'auth0|user',
    })
    await appendComment(redis as unknown as Redis, {
      postSlug: 'valid-slug',
      displayName: 'Ada',
      body: 'Second',
      authorSub: 'auth0|user',
    })

    expect(redis.incr).toHaveBeenNthCalledWith(1, 'comments:v1:valid-slug:seq')
    expect(redis.incr).toHaveBeenNthCalledWith(2, 'comments:v1:valid-slug:seq')
    expect(redis.zadd.mock.calls[0]?.[1]).toMatchObject({ score: 1 })
    expect(redis.zadd.mock.calls[1]?.[1]).toMatchObject({ score: 2 })
    expect(redis.zremrangebyrank).toHaveBeenCalledWith('comments:v1:valid-slug', 0, -201)
    const stored = JSON.parse(String(redis.zadd.mock.calls[0]?.[1].member)) as StoredCommentRecord
    expect(stored.authorSub).toBe('auth0|user')
    expect(stored.body).toBe('<script>alert(1)</script>')
    expect(first.body).toBe('<script>alert(1)</script>')
    expect(first).not.toHaveProperty('authorSub')
  })

  it('orders string and auto-deserialized members and applies cursor bounds', async () => {
    const redis = makeRedis()
    redis.zrange
      .mockResolvedValueOnce([JSON.stringify(storedRecord(2)), storedRecord(1), '{bad json'])
      .mockResolvedValueOnce([storedRecord(5), JSON.stringify(storedRecord(4))])

    const all = await listComments(redis as unknown as Redis, 'valid-slug')
    expect(all.map(record => record.seq)).toEqual([1, 2])
    expect(redis.zrange).toHaveBeenNthCalledWith(1, 'comments:v1:valid-slug', -200, -1)

    const after = await listCommentsAfter(redis as unknown as Redis, 'valid-slug', 3)
    expect(after.map(record => record.seq)).toEqual([4, 5])
    expect(redis.zrange).toHaveBeenNthCalledWith(2, 'comments:v1:valid-slug', 4, '+inf', { byScore: true })
  })

  it('uses the atomic Lua limiter and returns Retry-After when the TTL is unavailable', async () => {
    const redis = makeRedis()
    redis.eval.mockResolvedValueOnce([11, -1])
    const result = await checkAtomicRateLimit(redis as unknown as Redis, 'rl:test', 10, 600)
    expect(redis.eval).toHaveBeenCalledWith(expect.stringContaining('redis.call(\'INCR\''), ['rl:test'], [600])
    expect(result).toEqual({ allowed: false, retryAfter: 600 })
  })

  it('independently triggers the per-user limit with 429 and Retry-After', async () => {
    const redis = makeRedis()
    redis.eval.mockResolvedValueOnce([3, 17])
    const event = makeEvent({ 'x-forwarded-for': '198.51.100.10' })
    await expect(enforceCommentPostRateLimit(event, redis as unknown as Redis, 'auth0|user', 'secret'))
      .rejects.toMatchObject({ statusCode: 429 })
    expect(event.res.headers.get('Retry-After')).toBe('17')
    const keys = redis.eval.mock.calls.map(call => String(call[1][0]))
    expect(keys.some(key => key.includes(':user:'))).toBe(true)
    expect(JSON.stringify(keys)).not.toContain('198.51.100.10')
  })

  it('independently triggers the per-IP limit without persisting the raw IP', async () => {
    const redis = makeRedis()
    redis.eval
      .mockResolvedValueOnce([1, 60])
      .mockResolvedValueOnce([1, 600])
      .mockResolvedValueOnce([1, 60])
      .mockResolvedValueOnce([11, 42])
    const ip = '198.51.100.10'
    const event = makeEvent({ 'x-forwarded-for': ip })
    await expect(enforceCommentPostRateLimit(event, redis as unknown as Redis, 'auth0|user', 'secret'))
      .rejects.toMatchObject({ statusCode: 429 })
    expect(event.res.headers.get('Retry-After')).toBe('42')
    const keys = redis.eval.mock.calls.map(call => String(call[1][0]))
    expect(keys.some(key => key.includes(':user:'))).toBe(true)
    expect(keys.some(key => key.includes(':ip:'))).toBe(true)
    expect(JSON.stringify(redis.eval.mock.calls)).not.toContain(ip)
  })

  it('rotates the daily IP hash and never includes the raw IP in the hash', () => {
    vi.useFakeTimers()
    const event = makeEvent({ 'x-vercel-forwarded-for': '198.51.100.10, 203.0.113.1' })
    vi.setSystemTime('2026-12-28T23:59:59.000Z')
    const first = hashClientIp(event, 'secret')
    vi.setSystemTime('2026-12-29T00:00:01.000Z')
    const second = hashClientIp(event, 'secret')
    expect(first).not.toBe(second)
    expect(first).not.toContain('198.51.100.10')
    expect(second).not.toContain('198.51.100.10')
  })

  it('strips authorSub and future internal fields from public comments', () => {
    const record = { ...storedRecord(), internalNote: 'do not expose' } as StoredCommentRecord
    const publicComment = toPublicComment(record)
    expect(publicComment).not.toHaveProperty('authorSub')
    expect(publicComment).not.toHaveProperty('internalNote')
    expect(publicComment).toEqual({
      id: record.id,
      seq: record.seq,
      postSlug: record.postSlug,
      displayName: record.displayName,
      body: record.body,
      createdAt: record.createdAt,
    })
  })
})
