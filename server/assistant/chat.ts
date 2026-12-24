// Nitro streaming handler for POST /api/assistant.
// Validates input, enforces rate limits, streams grounded answers with
// citation allowlist filtering, and degrades cleanly when unconfigured.
import { streamText, convertToModelMessages, createUIMessageStreamResponse, type UIMessageChunk } from 'ai'
import { createError, defineEventHandler, readBody } from 'h3'
import type { H3Event } from 'h3'

import { assistantRequestSchema } from '../../schemas/assistant'
import { evaluateFlag } from '../utils/flags'
import { createAssistantModel, getAssistantRuntimeConfig } from './provider'
import { buildSystemPrompt } from './prompt'
import { enforceRateLimit, trimAndValidateMessages } from './guardrails'
import { allowedRoutesFor, createCitationFilter } from './citations'

// Filters citation links out of the UI stream before they reach the browser.
// Links outside KNOWN_ROUTE_PATHS[locale] are downgraded to their label; the
// model is instructed to cite only allowed routes, so legitimate output is
// untouched.
function filterCitationStream(
  source: ReadableStream<UIMessageChunk>,
  allowed: Set<string>,
): ReadableStream<UIMessageChunk> {
  const filter = createCitationFilter(allowed)

  return new ReadableStream<UIMessageChunk>({
    async start(controller) {
      const reader = source.getReader()
      try {
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break

          if (value.type === 'text-delta') {
            const delta = filter.push(value.id, value.delta)
            if (delta) controller.enqueue({ ...value, delta })
          }
          else if (value.type === 'text-end') {
            const tail = filter.flush(value.id)
            if (tail) controller.enqueue({ type: 'text-delta', id: value.id, delta: tail })
            controller.enqueue(value)
          }
          else {
            controller.enqueue(value)
          }
        }
        for (const { id, delta } of filter.flushAll()) {
          controller.enqueue({ type: 'text-delta', id, delta })
        }
        controller.close()
      }
      catch (error) {
        controller.error(error)
      }
      finally {
        reader.releaseLock()
      }
    },
  })
}

export default defineEventHandler(async (event: H3Event) => {
  // 1. Rate limiting (per-IP sliding window)
  enforceRateLimit(event)

  // 2. Feature flag gate (fail closed to false when unreachable)
  const flagEnabled = await evaluateFlag('assistant-beta', false)
  if (!flagEnabled) {
    throw createError({ statusCode: 404, statusMessage: 'Assistant is disabled' })
  }

  // 3. Check if assistant is configured
  const config = getAssistantRuntimeConfig(event)
  if (!config.aiApiKey) {
    throw createError({ statusCode: 503, statusMessage: 'Assistant not configured' })
  }

  // 4. Validate request body
  let body: unknown
  try {
    body = await readBody(event)
  }
  catch {
    throw createError({ statusCode: 400, statusMessage: 'Invalid assistant request' })
  }
  const parsed = assistantRequestSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid assistant request' })
  }

  const { messages, locale } = parsed.data

  // 4. Trim and validate message history
  const boundedMessages = trimAndValidateMessages(messages)

  // 5. Convert to model messages (async in AI SDK v6+)
  const modelMessages = await convertToModelMessages(boundedMessages)

  // 6. Stream grounded answer
  const result = streamText({
    model: createAssistantModel(config),
    system: buildSystemPrompt(locale),
    messages: modelMessages,
    temperature: 0.2,
    maxOutputTokens: 700,
    maxRetries: 2,
    abortSignal: AbortSignal.timeout(15_000),
    providerOptions: config.aiProvider === 'google'
      ? { google: { thinkingConfig: { thinkingBudget: 0 } } }
      : undefined,
  })

  // 7. Stream grounded answer with citation allowlist filtering applied
  // server-side before the first byte reaches the client.
  const stream = filterCitationStream(result.toUIMessageStream(), allowedRoutesFor(locale))
  return createUIMessageStreamResponse({ stream })
})
