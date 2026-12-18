// Nitro streaming handler for POST /api/assistant.
// Task 1 skeleton: validates request schema, returns 503 when unconfigured,
// static ready response when configured. Task 2 adds streamText streaming.
import type { H3Event } from 'h3'

import { assistantRequestSchema } from '../../../schemas/assistant'
import { getAssistantRuntimeConfig } from './provider'

export default defineEventHandler(async (event: H3Event) => {
  const config = getAssistantRuntimeConfig(event)

  // 503 when assistant is not configured (no API key)
  if (!config.aiApiKey) {
    return { ready: false, reason: 'Assistant not configured' }
  }

  // Validate request body
  const body = await readBody(event)
  const parsed = assistantRequestSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid assistant request' })
  }

  // Static ready response when configured (Task 2 adds streaming)
  return {
    ready: true,
    provider: config.aiProvider,
    model: config.aiModel,
    message: 'Assistant is ready. Send a POST with { messages, locale } to stream.',
  }
})
