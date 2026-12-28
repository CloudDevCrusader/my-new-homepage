import type { H3Event } from 'h3'
import { createError, defineEventHandler, readBody, setResponseStatus } from 'h3'

import { commentRequestSchema } from '../../schemas/comment'
import { assertSameOrigin, readAuthSession } from '../utils/authSession'
import {
  isAllowedPostSlug,
  isTooFastSubmission,
  moderateCommentText,
} from '../utils/commentsModeration'
import {
  appendComment,
  enforceCommentPostRateLimit,
  getCommentsHashSecret,
  getRedisClient,
} from '../utils/commentsStore'

function isHttpError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'statusCode' in error
}

function configuredSiteUrl(event: H3Event): string | undefined {
  try {
    const config = useRuntimeConfig(event) as { siteUrl?: unknown }
    return typeof config.siteUrl === 'string' ? config.siteUrl : undefined
  }
  catch {
    return undefined
  }
}

export default defineEventHandler(async (event: H3Event) => {
  try {
    // 1. CSRF check happens before authentication or body parsing.
    assertSameOrigin(event, configuredSiteUrl(event))

    // 2. A verified Auth0 session is required for every real submission.
    const session = readAuthSession(event)
    if (!session)
      throw createError({ statusCode: 401, statusMessage: 'unauthorized' })

    // 3. Initialize Redis lazily; missing configuration is a clean 503.
    const redis = getRedisClient(event)
    if (!redis)
      throw createError({ statusCode: 503, statusMessage: 'Comments service not configured' })

    // 4. Validate the untrusted body with the shared Zod schema.
    let body: unknown
    try {
      body = await readBody(event)
    }
    catch {
      throw createError({ statusCode: 400, statusMessage: 'Invalid comment request' })
    }
    const parsed = commentRequestSchema.safeParse(body)
    if (!parsed.success)
      throw createError({ statusCode: 400, statusMessage: 'Invalid comment request' })

    // 5. The slug must be in the build-time allowlist before any key is built.
    if (!isAllowedPostSlug(event, parsed.data.postSlug))
      throw createError({ statusCode: 404, statusMessage: 'Post not found' })

    // 6. Non-empty honeypots receive a fake acceptance and never reach Redis.
    if (parsed.data.honeypot.trim().length > 0) {
      setResponseStatus(event, 202)
      return { ok: true, accepted: false, comment: null }
    }

    // 7. Authenticated dual rate limits run before the client-supplied timer.
    await enforceCommentPostRateLimit(
      event,
      redis,
      session.sub,
      getCommentsHashSecret(event),
    )

    // 8. Reject submissions that did not allow a human minimum fill time.
    if (isTooFastSubmission(parsed.data.startedAt)) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Submission too fast',
        data: { code: 'too_fast' },
      })
    }

    // 9. Auto-publish only after the pure moderation guardrails pass.
    const moderation = moderateCommentText(parsed.data.body)
    if (!moderation.ok) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Comment rejected',
        data: { code: moderation.code },
      })
    }

    // 10. Store trimmed plain text, deriving identity only from the session.
    const comment = await appendComment(redis, {
      postSlug: parsed.data.postSlug,
      displayName: session.name.trim(),
      ...(session.picture ? { picture: session.picture } : {}),
      body: parsed.data.body.trim(),
      authorSub: session.sub,
    })
    setResponseStatus(event, 201)
    return { ok: true, accepted: true, comment }
  }
  catch (error) {
    if (isHttpError(error))
      throw error

    console.error('[comments/post] Unexpected error creating comment')
    throw createError({ statusCode: 500, statusMessage: 'Failed to create comment' })
  }
})
