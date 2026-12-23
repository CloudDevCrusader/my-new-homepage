export type ErrorSource = 'vue' | 'app' | 'chunk' | 'router' | 'rejection'

export interface ClassifiedError {
  kind: 'ignore' | 'recoverable' | 'fatal'
  isChunkError: boolean
  key: string
  message: string
}

const MAX_MESSAGE_LENGTH = 180

// Vue Router NavigationFailureType bitmask values (duplicated from vue-router
// so this helper stays pure and testable without importing runtime router code).
const NAV_FAILURE_CANCELLED = 8
const NAV_FAILURE_DUPLICATED = 16

const CHUNK_ERROR_PATTERNS = [
  /ChunkLoadError/i,
  /Failed to fetch dynamically imported module/i,
  /Importing a module script failed/i,
  /error loading dynamically imported module/i,
  /Loading(?: CSS)? chunk [\w-]+ failed/i,
  /Unable to preload CSS for/i,
]

interface ErrorLike {
  name?: unknown
  message?: unknown
  statusMessage?: unknown
  statusCode?: unknown
  status?: unknown
  fatal?: unknown
  __nuxt_error?: unknown
  type?: unknown
  to?: unknown
  from?: unknown
}

function asRecord(err: unknown): ErrorLike | null {
  return err !== null && typeof err === 'object' ? (err as ErrorLike) : null
}

function sanitizeMessage(raw: string): string {
  const firstLine = raw.split(/\r?\n/, 1)[0]?.trim() ?? ''
  if (!firstLine)
    return ''
  if (firstLine.length <= MAX_MESSAGE_LENGTH)
    return firstLine
  return `${firstLine.slice(0, MAX_MESSAGE_LENGTH - 1).trimEnd()}…`
}

function extractRawText(err: unknown): string {
  if (typeof err === 'string')
    return err
  if (err instanceof Error)
    return err.message
  const record = asRecord(err)
  if (!record)
    return ''
  if (typeof record.message === 'string' && record.message.trim())
    return record.message
  if (typeof record.statusMessage === 'string' && record.statusMessage.trim())
    return record.statusMessage
  return ''
}

function extractStatusCode(err: unknown): number | null {
  const record = asRecord(err)
  if (!record)
    return null
  if (typeof record.statusCode === 'number')
    return record.statusCode
  if (typeof record.status === 'number')
    return record.status
  return null
}

export function isChunkLoadError(err: unknown): boolean {
  if (!err)
    return false
  const record = asRecord(err)
  const name = err instanceof Error
    ? err.name
    : (typeof record?.name === 'string' ? record.name : '')
  const text = `${name} ${extractRawText(err)}`.trim()
  if (!text)
    return false
  return CHUNK_ERROR_PATTERNS.some(pattern => pattern.test(text))
}

export function isIgnorableRouterError(err: unknown): boolean {
  const record = asRecord(err)
  if (!record || typeof record.type !== 'number')
    return false
  if (!('to' in record) || !('from' in record))
    return false
  return Boolean(record.type & (NAV_FAILURE_CANCELLED | NAV_FAILURE_DUPLICATED))
}

export function classifyClientError(err: unknown, source: ErrorSource): ClassifiedError {
  const statusCode = extractStatusCode(err)
  const record = asRecord(err)
  const message = sanitizeMessage(extractRawText(err))

  if (source === 'router' && isIgnorableRouterError(err)) {
    return { kind: 'ignore', isChunkError: false, key: 'ignore:router-nav', message: '' }
  }

  const isNuxtPageNotFound = statusCode === 404 && (
    source === 'app'
    || source === 'router'
    || (source === 'vue' && Boolean(record?.__nuxt_error))
  )
  if (isNuxtPageNotFound) {
    return { kind: 'ignore', isChunkError: false, key: 'ignore:404', message }
  }

  const chunkError = source === 'chunk' || isChunkLoadError(err)
  if (chunkError) {
    return {
      kind: 'fatal',
      isChunkError: true,
      key: `chunk:${message || 'load-failed'}`,
      message,
    }
  }

  const isFatal = source === 'app'
    || record?.fatal === true
    || (statusCode !== null && statusCode >= 500)

  const kind = isFatal ? 'fatal' : 'recoverable'
  return {
    kind,
    isChunkError: false,
    key: `${kind}:${message || (statusCode !== null ? `status-${statusCode}` : 'unknown')}`,
    message,
  }
}

export function createErrorDeduplicator(windowMs = 2000) {
  const seen = new Map<string, number>()

  return {
    shouldReport(key: string, now = Date.now()): boolean {
      const prev = seen.get(key)
      if (prev !== undefined && now - prev < windowMs) {
        return false
      }
      seen.set(key, now)
      if (seen.size > 50) {
        for (const [entryKey, timestamp] of seen) {
          if (now - timestamp >= windowMs) {
            seen.delete(entryKey)
          }
        }
      }
      return true
    },
    reset(): void {
      seen.clear()
    },
  }
}
