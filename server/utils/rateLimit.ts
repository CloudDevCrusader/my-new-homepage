// Shared per-IP sliding-window rate limiter for Nitro endpoints.
// Uses HMAC-SHA256 IP obfuscation, true sliding-window pruning with bounded
// memory eviction, and `setResponseHeader` so `Retry-After` works identically
// under both Nitro's h3@1.15.x and Vitest's h3@2.x.
import { createHmac } from 'node:crypto'
import type { H3Event } from 'h3'
import { createError, getHeader, setResponseHeader } from 'h3'

export interface RateLimiterOptions {
  namespace: string
  windowMax: number
  windowMs: number
  burstMax: number
  burstMs: number
  maxEntries?: number
}

export interface RateLimiter {
  enforce(event: H3Event): void
  reset(): void
}

function firstForwardedIp(value: string | undefined): string | null {
  if (!value)
    return null
  const first = value.split(',')[0]?.trim()
  return first || null
}

function getClientIp(event: H3Event): string {
  const vercelForwarded = firstForwardedIp(getHeader(event, 'x-vercel-forwarded-for'))
  if (vercelForwarded)
    return vercelForwarded

  const realIp = getHeader(event, 'x-real-ip')?.trim()
  if (realIp)
    return realIp

  const xff = firstForwardedIp(getHeader(event, 'x-forwarded-for'))
  if (xff)
    return xff

  const nodeSocket = (event as { node?: { req?: { socket?: { remoteAddress?: string } } } }).node?.req?.socket
  return nodeSocket?.remoteAddress ?? 'unknown'
}

function hashIp(namespace: string, ip: string): string {
  return createHmac('sha256', namespace).update(ip).digest('hex').slice(0, 32)
}

export function createRateLimiter(options: RateLimiterOptions): RateLimiter {
  const {
    namespace,
    windowMax,
    windowMs,
    burstMax,
    burstMs,
    maxEntries = 1000,
  } = options

  // Per-isolate in-memory sliding-window store.
  const store = new Map<string, number[]>()

  function sweepExpired(now: number): void {
    for (const [key, hits] of store) {
      const active = hits.filter(t => now - t < windowMs)
      if (active.length === 0) {
        store.delete(key)
      }
      else if (active.length !== hits.length) {
        store.set(key, active)
      }
    }
  }

  return {
    enforce(event: H3Event): void {
      const key = hashIp(namespace, getClientIp(event))
      const now = Date.now()

      if (store.size > maxEntries) {
        sweepExpired(now)
      }

      const existing = store.get(key) ?? []
      const hits = existing.filter(t => now - t < windowMs)

      const burstHits = hits.filter(t => now - t < burstMs)
      if (burstHits.length >= burstMax) {
        if (hits.length === 0)
          store.delete(key)
        else
          store.set(key, hits)

        const oldestBurst = burstHits[0] ?? now
        const retryAfter = Math.max(1, Math.ceil((oldestBurst + burstMs - now) / 1000))
        setResponseHeader(event, 'Retry-After', String(retryAfter))
        throw createError({
          statusCode: 429,
          statusMessage: 'Too many requests',
        })
      }

      if (hits.length >= windowMax) {
        store.set(key, hits)

        const oldestHit = hits[0] ?? now
        const retryAfter = Math.max(1, Math.ceil((oldestHit + windowMs - now) / 1000))
        setResponseHeader(event, 'Retry-After', String(retryAfter))
        throw createError({
          statusCode: 429,
          statusMessage: 'Too many requests',
        })
      }

      hits.push(now)
      store.set(key, hits)
    },

    reset(): void {
      store.clear()
    },
  }
}
