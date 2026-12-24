// Guardrails for /api/assistant:
// - enforceRateLimit: per-IP sliding-window rate limiter (15 req / 10 min, burst 5 / 1 min)
// - trimAndValidateMessages: Zod-validated message/turn caps returning AI SDK v7 UIMessage shapes
import type { UIMessage } from 'ai'
import type { H3Event } from 'h3'
import { createError } from 'h3'
import { z } from 'zod'

import { createRateLimiter } from '../utils/rateLimit'

const WINDOW_MAX = 15
const WINDOW_MS = 10 * 60 * 1000
const BURST_MAX = 5
const BURST_MS = 60 * 1000

const MAX_MESSAGES = 12
const MAX_TOTAL_CHARS = 6000
const MAX_USER_CHARS = 500
const MAX_ASSISTANT_CHARS = 4000

const assistantRateLimiter = createRateLimiter({
  namespace: 'portfolio-assistant-v1',
  windowMax: WINDOW_MAX,
  windowMs: WINDOW_MS,
  burstMax: BURST_MAX,
  burstMs: BURST_MS,
})

export function enforceRateLimit(event: H3Event): void {
  assistantRateLimiter.enforce(event)
}

export type ValidatedAssistantMessage = Omit<UIMessage, 'id'>

const allowedRoleSchema = z.enum(['user', 'assistant'])

const uiTextPartSchema = z.object({
  type: z.literal('text'),
  text: z.string(),
})

const uiMessagePartSchema = z.looseObject({
  type: z.string(),
})

const uiMessageInputSchema = z.looseObject({
  role: allowedRoleSchema,
  parts: z.array(uiMessagePartSchema).min(1),
})

const legacyMessageInputSchema = z.looseObject({
  role: allowedRoleSchema,
  content: z.string(),
})

function extractRawText(message: unknown): string {
  if (!message || typeof message !== 'object')
    return ''

  const record = message as {
    parts?: unknown
    content?: unknown
  }

  if (Array.isArray(record.parts)) {
    let text = ''
    for (const part of record.parts) {
      if (part && typeof part === 'object' && (part as { type?: unknown }).type === 'text') {
        const value = (part as { text?: unknown }).text
        if (typeof value === 'string')
          text += value
      }
    }
    return text
  }

  return typeof record.content === 'string' ? record.content : ''
}

function hasDisallowedControlChars(text: string): boolean {
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i)
    if (code === 0x09 || code === 0x0A || code === 0x0D)
      continue
    if (code < 0x20 || code === 0x7F)
      return true
  }
  return false
}

function parseSingleMessage(message: unknown): { role: 'user' | 'assistant', text: string } {
  if (!message || typeof message !== 'object') {
    throw createError({ statusCode: 400, statusMessage: 'Invalid message payload' })
  }

  const rawRole = (message as { role?: unknown }).role
  if (!allowedRoleSchema.safeParse(rawRole).success) {
    throw createError({ statusCode: 400, statusMessage: 'Unsupported message role' })
  }

  if ('parts' in message && (message as { parts?: unknown }).parts !== undefined) {
    const parsedUi = uiMessageInputSchema.safeParse(message)
    if (!parsedUi.success) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid message parts' })
    }

    let text = ''
    for (const part of parsedUi.data.parts) {
      if (part.type === 'text') {
        const parsedText = uiTextPartSchema.safeParse(part)
        if (!parsedText.success) {
          throw createError({ statusCode: 400, statusMessage: 'Invalid text part in message' })
        }
        text += parsedText.data.text
      }
    }

    return { role: parsedUi.data.role, text }
  }

  const parsedLegacy = legacyMessageInputSchema.safeParse(message)
  if (!parsedLegacy.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid message content' })
  }

  return { role: parsedLegacy.data.role, text: parsedLegacy.data.content }
}

export function trimAndValidateMessages(messages: unknown[]): ValidatedAssistantMessage[] {
  // Check total cap first on raw input so it stays reachable even though per-turn
  // and message-count caps also bound the envelope.
  const rawTotal = messages.reduce<number>((sum, m) => sum + extractRawText(m).length, 0)
  if (rawTotal > MAX_TOTAL_CHARS) {
    throw createError({ statusCode: 400, statusMessage: 'Total conversation history exceeds 6000 characters' })
  }

  if (messages.length > MAX_MESSAGES) {
    throw createError({ statusCode: 400, statusMessage: 'Maximum 12 messages (6 turns) allowed' })
  }

  const normalized: ValidatedAssistantMessage[] = []

  for (const raw of messages) {
    const { role, text } = parseSingleMessage(raw)

    const limit = role === 'user' ? MAX_USER_CHARS : MAX_ASSISTANT_CHARS
    if (text.length > limit) {
      throw createError({
        statusCode: 400,
        statusMessage: role === 'user'
          ? 'Message exceeds 500 character limit'
          : 'Assistant message exceeds 4000 character limit',
      })
    }

    if (hasDisallowedControlChars(text)) {
      throw createError({ statusCode: 400, statusMessage: 'Message contains invalid control characters' })
    }

    normalized.push({
      role,
      parts: [{ type: 'text', text }],
    })
  }

  return normalized
}
