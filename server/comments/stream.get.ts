import type { H3Event } from 'h3'
import {
  createError,
  createEventStream,
  defineEventHandler,
  getHeader,
  getQuery,
} from 'h3'

import { isAllowedPostSlug } from '../utils/commentsModeration'
import {
  enforceCommentSseRateLimit,
  getCommentsHashSecret,
  getRedisClient,
  listCommentsAfter,
  toPublicComment,
} from '../utils/commentsStore'

export const POLL_INTERVAL_MS = 8_000
export const HEARTBEAT_INTERVAL_MS = 20_000
export const STREAM_DURATION_MS = 50_000

function isHttpError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'statusCode' in error
}

function initialCursor(event: H3Event, after: unknown): number {
  const raw = getHeader(event, 'last-event-id') ?? String(after ?? '0')
  if (!/^\d+$/.test(raw))
    return 0

  const parsed = Number(raw)
  return Number.isSafeInteger(parsed) ? parsed : 0
}

export default defineEventHandler(async (event: H3Event) => {
  try {
    const query = getQuery(event)
    const slug = String(query.post ?? '')
    if (!isAllowedPostSlug(event, slug))
      throw createError({ statusCode: 404, statusMessage: 'Post not found' })

    const redis = getRedisClient(event)
    if (!redis)
      throw createError({ statusCode: 503, statusMessage: 'Comments service not configured' })

    // Rate-limit opens before creating the long-lived stream.
    await enforceCommentSseRateLimit(event, redis, getCommentsHashSecret(event))

    let lastSeq = initialCursor(event, query.after)
    const eventStream = createEventStream(event)
    let closed = false
    let polling = false
    let pollTimer: ReturnType<typeof setInterval> | null = null
    let heartbeatTimer: ReturnType<typeof setInterval> | null = null
    let lifetimeTimer: ReturnType<typeof setTimeout> | null = null

    const cleanup = (): void => {
      if (closed)
        return
      closed = true
      if (pollTimer)
        clearInterval(pollTimer)
      if (heartbeatTimer)
        clearInterval(heartbeatTimer)
      if (lifetimeTimer)
        clearTimeout(lifetimeTimer)
      pollTimer = null
      heartbeatTimer = null
      lifetimeTimer = null
    }

    eventStream.onClosed(cleanup)

    // This object form and send() are shared by h3@1.15.11 and h3@2.x.
    await eventStream.push({ event: 'ping', data: '', retry: 5000 })

    const poll = async (): Promise<void> => {
      if (closed || polling)
        return
      polling = true
      try {
        const fresh = await listCommentsAfter(redis, slug, lastSeq)
        for (const comment of fresh) {
          if (closed)
            return
          lastSeq = Math.max(lastSeq, comment.seq)
          await eventStream.push({
            id: String(comment.seq),
            event: 'comment',
            data: JSON.stringify(toPublicComment(comment)),
          })
        }
      }
      catch {
        // A transient Redis or disconnect error is recovered by the bounded
        // stream lifetime and the browser's Last-Event-ID reconnect.
      }
      finally {
        polling = false
      }
    }

    pollTimer = setInterval(() => {
      void poll()
    }, POLL_INTERVAL_MS)

    heartbeatTimer = setInterval(() => {
      if (closed)
        return
      void eventStream.push({ event: 'ping', data: '' }).catch(() => {
        cleanup()
      })
    }, HEARTBEAT_INTERVAL_MS)

    lifetimeTimer = setTimeout(async () => {
      cleanup()
      try {
        await eventStream.close()
      }
      catch {
        // The client may already have closed the stream.
      }
    }, STREAM_DURATION_MS)

    return eventStream.send()
  }
  catch (error) {
    if (isHttpError(error))
      throw error

    console.error('[comments/stream] Unexpected error opening stream')
    throw createError({ statusCode: 500, statusMessage: 'Failed to open comment stream' })
  }
})
