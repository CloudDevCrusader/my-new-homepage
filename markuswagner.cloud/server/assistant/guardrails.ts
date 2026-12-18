// Guardrails for /api/assistant:
// - enforceRateLimit: per-IP sliding-window rate limiter (15 req / 10 min, burst 5 / 1 min)
// - trimAndValidateMessages: Zod-validated message/turn caps (500 chars/turn, 12 messages, 6000 chars total)
import type { H3Event } from 'h3'
import { createError, getHeader } from 'h3'
import { z } from 'zod'

// Rate limit configuration
const WINDOW_MAX = 15 // max requests per window
const WINDOW_MS = 10 * 60 * 1000 // 10 minutes
const BURST_MAX = 5 // max burst requests
const BURST_MS = 60 * 1000 // 1 minute

// In-memory fallback for dev (Nitro useStorage('cache') is preferred in production)
const memoryStore = new Map<string, { hits: number[], resetAt: number }>()

function getClientIp(event: H3Event): string {
  const xff = getHeader(event, 'x-forwarded-for')
  if (xff) return String(xff).split(',')[0].trim()
  const realIp = getHeader(event, 'x-real-ip')
  if (realIp) return String(realIp)
  return event.node.req.socket?.remoteAddress ?? 'unknown'
}

function saltedHash(ip: string): string {
  // Salted HMAC-like obfuscation so raw IPs are not stored
  const salt = 'portfolio-assistant-v1'
  let hash = 0
  for (let i = 0; i < (salt + ip).length; i++) {
    const char = (salt + ip).charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash |= 0
  }
  return String(hash)
}

export function enforceRateLimit(event: H3Event): void {
  const ip = saltedHash(getClientIp(event))
  const now = Date.now()

  let record = memoryStore.get(ip)
  if (!record || now > record.resetAt) {
    record = { hits: [], resetAt: now + WINDOW_MS }
    memoryStore.set(ip, record)
  }

  // Prune hits outside the window
  record.hits = record.hits.filter(t => now - t < WINDOW_MS)

  // Check burst window (1 min)
  const burstHits = record.hits.filter(t => now - t < BURST_MS)
  if (burstHits.length >= BURST_MAX) {
    const retryAfter = Math.ceil(BURST_MS / 1000)
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many requests',
      headers: { 'Retry-After': String(retryAfter) },
    })
  }

  // Check sliding window (10 min)
  if (record.hits.length >= WINDOW_MAX) {
    const retryAfter = Math.ceil(WINDOW_MS / 1000)
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many requests',
      headers: { 'Retry-After': String(retryAfter) },
    })
  }

  record.hits.push(now)
}

// Message validation schema
const messageSchema = z.object({
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string().max(500, 'Message exceeds 500 character limit'),
})

export function trimAndValidateMessages(messages: { role: string, content: string }[]): { role: string, content: string }[] {
  // Validate locale is not part of messages but we check message count and content
  // Total cap first on raw input so it stays reachable even though the per-turn
  // and message-count caps also bound the envelope.
  const rawTotal = messages.reduce((sum, m) => sum + (typeof m.content === 'string' ? m.content.length : 0), 0)
  if (rawTotal > 6000) {
    throw createError({ statusCode: 400, statusMessage: 'Total conversation history exceeds 6000 characters' })
  }

  if (messages.length > 12) {
    throw createError({ statusCode: 400, statusMessage: 'Maximum 12 messages (6 turns) allowed' })
  }

  const validated = messages.map(m => messageSchema.parse(m))

  // Reject ASCII control characters
  for (const m of validated) {
    if (m.content.split('').some(c => c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f)) {
      throw createError({ statusCode: 400, statusMessage: 'Message contains invalid control characters' })
    }
  }

  return validated
}
