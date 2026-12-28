import { createHash, createHmac, randomUUID } from 'node:crypto'
import { Redis } from '@upstash/redis'
import type { H3Event } from 'h3'
import { createError, getHeader, setResponseHeader } from 'h3'

import type { CommentRecord, StoredCommentRecord } from '../../schemas/comment'

export const MAX_COMMENTS_PER_POST = 200

export const RATE_LIMIT_LUA = `
local current = redis.call('INCR', KEYS[1])
if current == 1 then
  redis.call('EXPIRE', KEYS[1], ARGV[1])
end
local ttl = redis.call('TTL', KEYS[1])
return { current, ttl }
`

export interface RateLimitResult {
  allowed: boolean
  retryAfter: number
}

export interface AppendCommentInput {
  postSlug: string
  displayName: string
  picture?: string
  body: string
  authorSub: string
}

type RuntimeConfigRecord = Record<string, unknown>

let cachedRedis: Redis | null = null
let cachedRedisUrl = ''
let cachedRedisToken = ''
let testRedisClient: Redis | null | undefined

function readRuntimeConfig(event?: H3Event): RuntimeConfigRecord {
  if (!event)
    return {}
  try {
    return useRuntimeConfig(event) as RuntimeConfigRecord
  }
  catch {
    // Isolated utility tests do not necessarily have Nuxt's auto-imports.
    return {}
  }
}

function readString(
  config: RuntimeConfigRecord,
  key: string,
  environmentKeys: string[],
): string {
  const configured = config[key]
  if (typeof configured === 'string' && configured.trim())
    return configured.trim()

  for (const environmentKey of environmentKeys) {
    const value = process.env[environmentKey]
    if (typeof value === 'string' && value.trim())
      return value.trim()
  }
  return ''
}

function readRedisCredentials(event?: H3Event): { url: string, token: string } {
  const config = readRuntimeConfig(event)
  return {
    url: readString(config, 'upstashRedisRestUrl', [
      'UPSTASH_REDIS_REST_URL',
      'KV_REST_API_URL',
    ]),
    token: readString(config, 'upstashRedisRestToken', [
      'UPSTASH_REDIS_REST_TOKEN',
      'KV_REST_API_TOKEN',
    ]),
  }
}

/**
 * Test seam for mocked Redis clients. Passing null explicitly represents an
 * unconfigured client; module reset or a fresh test module restores normal
 * lazy initialization.
 */
export function setRedisClientForTest(client: Redis | null): void {
  testRedisClient = client
  cachedRedis = null
  cachedRedisUrl = ''
  cachedRedisToken = ''
}

export function getRedisClient(event: H3Event): Redis | null {
  if (testRedisClient !== undefined)
    return testRedisClient

  const { url, token } = readRedisCredentials(event)
  if (!url || !token)
    return null

  if (!cachedRedis || cachedRedisUrl !== url || cachedRedisToken !== token) {
    // Construct only after credentials are present; never at module import time.
    cachedRedis = new Redis({ url, token })
    cachedRedisUrl = url
    cachedRedisToken = token
  }
  return cachedRedis
}

export function getCommentsHashSecret(event?: H3Event): string {
  const config = readRuntimeConfig(event)
  const configured = readString(config, 'commentsIpHashSecret', [
    'COMMENTS_IP_HASH_SECRET',
  ])
  if (configured)
    return configured

  // The Redis token is a server-only secret and provides a stable fallback
  // when the owner has not configured a dedicated hash secret.
  const { token } = readRedisCredentials(event)
  return createHash('sha256').update(token).digest('hex')
}

function firstForwardedIp(value: string | undefined): string | null {
  if (!value)
    return null
  const first = value.split(',')[0]?.trim()
  return first || null
}

function getClientIp(event: H3Event): string {
  // Keep the same precedence as server/utils/rateLimit.ts. Raw IPs are used
  // only as HMAC input and are never included in Redis keys or log messages.
  const vercelForwarded = firstForwardedIp(getHeader(event, 'x-vercel-forwarded-for'))
  if (vercelForwarded)
    return vercelForwarded

  const realIp = getHeader(event, 'x-real-ip')?.trim()
  if (realIp)
    return realIp

  const forwarded = firstForwardedIp(getHeader(event, 'x-forwarded-for'))
  if (forwarded)
    return forwarded

  const nodeSocket = (event as { node?: { req?: { socket?: { remoteAddress?: string } } } }).node?.req?.socket
  return nodeSocket?.remoteAddress ?? 'unknown'
}

export function hashClientIp(event: H3Event, secret = ''): string {
  const effectiveSecret = secret.trim() || getCommentsHashSecret(event)
  const utcDay = new Date().toISOString().slice(0, 10)
  return createHmac('sha256', `${effectiveSecret}:${utcDay}`)
    .update(getClientIp(event))
    .digest('hex')
    .slice(0, 32)
}

export function hashUserSub(sub: string, secret = '', event?: H3Event): string {
  const effectiveSecret = secret.trim() || getCommentsHashSecret(event)
  return createHmac('sha256', effectiveSecret).update(sub).digest('hex').slice(0, 32)
}

export async function checkAtomicRateLimit(
  redis: Redis,
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const result: unknown = await redis.eval(RATE_LIMIT_LUA, [key], [windowSeconds])
  const values = Array.isArray(result) ? result : []
  if (values.length < 2)
    throw new Error('Invalid atomic rate-limit response')

  const current = Number(values[0])
  const ttl = Number(values[1])
  if (!Number.isFinite(current) || !Number.isFinite(ttl))
    throw new Error('Invalid atomic rate-limit response')

  const allowed = current <= limit
  return {
    allowed,
    retryAfter: allowed ? 0 : Math.max(1, ttl > 0 ? ttl : windowSeconds),
  }
}

function enforceRateLimitResult(event: H3Event, result: RateLimitResult): void {
  if (result.allowed)
    return

  setResponseHeader(event, 'Retry-After', String(result.retryAfter))
  throw createError({
    statusCode: 429,
    statusMessage: 'Too Many Requests',
    data: { code: 'rate_limited', retryAfter: result.retryAfter },
  })
}

export async function enforceCommentPostRateLimit(
  event: H3Event,
  redis: Redis,
  userSub: string,
  secret = '',
): Promise<void> {
  const effectiveSecret = secret.trim() || getCommentsHashSecret(event)
  const userHash = hashUserSub(userSub, effectiveSecret)
  const ipHash = hashClientIp(event, effectiveSecret)
  const checks: Array<[string, number, number]> = [
    [`rl:comments:v1:post:user:burst:${userHash}`, 2, 60],
    [`rl:comments:v1:post:user:window:${userHash}`, 10, 600],
    [`rl:comments:v1:post:ip:burst:${ipHash}`, 2, 60],
    [`rl:comments:v1:post:ip:window:${ipHash}`, 10, 600],
  ]

  for (const [key, limit, windowSeconds] of checks) {
    const result = await checkAtomicRateLimit(redis, key, limit, windowSeconds)
    enforceRateLimitResult(event, result)
  }
}

export async function enforceCommentSseRateLimit(
  event: H3Event,
  redis: Redis,
  secret = '',
): Promise<void> {
  const ipHash = hashClientIp(event, secret)
  const result = await checkAtomicRateLimit(
    redis,
    `rl:comments:v1:sse:ip:${ipHash}`,
    12,
    60,
  )
  enforceRateLimitResult(event, result)
}

function commentsKey(slug: string): string {
  return `comments:v1:${slug}`
}

function sequenceKey(slug: string): string {
  return `comments:v1:${slug}:seq`
}

function parseStoredComment(member: unknown): StoredCommentRecord | null {
  let value = member
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value) as unknown
    }
    catch {
      return null
    }
  }

  if (typeof value !== 'object' || value === null || Array.isArray(value))
    return null

  const record = value as Record<string, unknown>
  const id = record.id
  const seq = record.seq
  const postSlug = record.postSlug
  const displayName = record.displayName
  const picture = record.picture
  const body = record.body
  const createdAt = record.createdAt
  const authorSub = record.authorSub

  if (
    typeof id !== 'string'
    || typeof seq !== 'number'
    || !Number.isFinite(seq)
    || typeof postSlug !== 'string'
    || typeof displayName !== 'string'
    || typeof body !== 'string'
    || typeof createdAt !== 'string'
    || typeof authorSub !== 'string'
  ) {
    return null
  }

  return {
    id,
    seq,
    postSlug,
    displayName,
    ...(typeof picture === 'string' ? { picture } : {}),
    body,
    createdAt,
    authorSub,
  }
}

function parseMembers(members: unknown): StoredCommentRecord[] {
  if (!Array.isArray(members))
    return []
  return members
    .map(parseStoredComment)
    .filter((record): record is StoredCommentRecord => record !== null)
    .sort((left, right) => left.seq - right.seq)
}

export function toPublicComment(record: StoredCommentRecord): CommentRecord {
  // Construct the public shape explicitly rather than spreading the stored
  // object, so authorSub and any future internal fields cannot leak accidentally.
  return {
    id: record.id,
    seq: record.seq,
    postSlug: record.postSlug,
    displayName: record.displayName,
    ...(record.picture !== undefined ? { picture: record.picture } : {}),
    body: record.body,
    createdAt: record.createdAt,
  }
}

export async function listComments(redis: Redis, slug: string): Promise<StoredCommentRecord[]> {
  // Negative rank bounds select the latest 200 while Redis returns them in
  // ascending score order. The write cap normally makes this the full set.
  const members: unknown = await redis.zrange(
    commentsKey(slug),
    -MAX_COMMENTS_PER_POST,
    -1,
  )
  return parseMembers(members)
}

export async function listCommentsAfter(
  redis: Redis,
  slug: string,
  afterSeq: number,
): Promise<StoredCommentRecord[]> {
  // Sequence scores are integers, so afterSeq + 1 is equivalent to an
  // exclusive `(afterSeq` score bound and works with both h3 test runtimes.
  const members: unknown = await redis.zrange(
    commentsKey(slug),
    afterSeq + 1,
    '+inf',
    { byScore: true },
  )
  return parseMembers(members)
}

export async function appendComment(
  redis: Redis,
  input: AppendCommentInput,
): Promise<CommentRecord> {
  const seq = await redis.incr(sequenceKey(input.postSlug))
  const record: StoredCommentRecord = {
    id: randomUUID(),
    seq,
    postSlug: input.postSlug,
    displayName: input.displayName,
    ...(input.picture !== undefined ? { picture: input.picture } : {}),
    body: input.body,
    createdAt: new Date().toISOString(),
    authorSub: input.authorSub,
  }

  await redis.zadd(commentsKey(input.postSlug), {
    score: seq,
    member: JSON.stringify(record),
  })
  await redis.zremrangebyrank(
    commentsKey(input.postSlug),
    0,
    -(MAX_COMMENTS_PER_POST + 1),
  )
  return toPublicComment(record)
}
