import type { H3Event } from 'h3'
import { createError, defineEventHandler, getQuery, setResponseHeader } from 'h3'

import { isAllowedPostSlug } from '../utils/commentsModeration'
import {
  getRedisClient,
  listComments,
  listCommentsAfter,
  toPublicComment,
} from '../utils/commentsStore'

function isHttpError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'statusCode' in error
}

function parseAfter(value: unknown): number | null {
  if (value === undefined)
    return null

  const raw = String(value)
  if (!/^\d+$/.test(raw))
    throw createError({ statusCode: 400, statusMessage: 'Invalid comment cursor' })

  const parsed = Number(raw)
  if (!Number.isSafeInteger(parsed))
    throw createError({ statusCode: 400, statusMessage: 'Invalid comment cursor' })
  return parsed
}

export default defineEventHandler(async (event: H3Event) => {
  try {
    setResponseHeader(event, 'Cache-Control', 'no-store')

    const query = getQuery(event)
    const slug = String(query.post ?? '')
    if (!isAllowedPostSlug(event, slug))
      throw createError({ statusCode: 404, statusMessage: 'Post not found' })

    const redis = getRedisClient(event)
    if (!redis)
      throw createError({ statusCode: 503, statusMessage: 'Comments service not configured' })

    const after = parseAfter(query.after)
    const comments = after === null
      ? await listComments(redis, slug)
      : await listCommentsAfter(redis, slug, after)

    let latestSeq = comments[comments.length - 1]?.seq ?? 0
    if (after !== null && comments.length === 0) {
      // An empty delta must not reset the client's cursor to zero. Read the
      // current capped list only in this case to recover the latest sequence.
      const latest = await listComments(redis, slug)
      latestSeq = latest[latest.length - 1]?.seq ?? 0
    }

    return {
      comments: comments.map(comment => toPublicComment(comment)),
      latestSeq,
    }
  }
  catch (error) {
    if (isHttpError(error))
      throw error

    console.error('[comments/get] Unexpected error listing comments')
    throw createError({ statusCode: 500, statusMessage: 'Failed to load comments' })
  }
})
