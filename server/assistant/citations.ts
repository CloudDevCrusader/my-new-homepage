// Server-side citation allowlist filtering for /api/assistant.
//
// The model is instructed to cite only <allowed_routes>, but streamed output is
// untrusted: any link that survives into the browser must either resolve to a
// known portfolio route or be downgraded to plain text. Filtering on the stream
// with a trailing hold-back buffer keeps responses streaming while guaranteeing
// disallowed URLs never leak across chunk boundaries.
import { KNOWN_ROUTE_PATHS } from './corpus.generated'

const LINK_PATTERN = /(!?\[)([^\]]*)(\]\(\s*)([^)\s]+)(\s*(?:"[^"]*")?\s*\))/g
const TRUNCATED_LINK_TAIL = /^(!?\[)([^\]]*)\]\([^)]*$/

/** True when `url` points at a portfolio route allowlisted for `locale`. */
export function isAllowedCitationPath(url: string, allowed: Set<string>): boolean {
  if (!url) return false
  let path: string
  try {
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url) || url.startsWith('//')) {
      const parsed = new URL(url, 'https://markuswagner.cloud')
      // Only http(s) same-host absolute URLs count; foreign hosts and non-HTTP schemes are rejected.
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false
      if (parsed.hostname !== 'markuswagner.cloud') return false
      path = parsed.pathname
    }
    else {
      path = url.split(/[?#]/, 1)[0] ?? url
    }
  }
  catch {
    return false
  }
  return allowed.has(path)
}

/**
 * Replace markdown links whose target is not allowlisted with their label
 * (images are dropped entirely). Allowlisted links pass through untouched.
 */
export function filterCitations(
  text: string,
  allowed: Set<string>,
  onBlocked?: (url: string) => void,
): string {
  return text.replace(LINK_PATTERN, (match, _prefix: string, label: string, _open: string, url: string) => {
    // Images are not citations: drop them rather than rendering an arbitrary asset URL.
    if (match.startsWith('!')) {
      onBlocked?.(url)
      return ''
    }
    if (isAllowedCitationPath(url, allowed)) return match
    onBlocked?.(url)
    return label
  })
}

export interface CitationFilter {
  /** Feed the next text delta for a UI message part id; returns only safe, filtered output. */
  push(id: string, delta: string): string
  /** Flush any remaining buffered tail for a part id when that text part ends. */
  flush(id: string): string
  /** Flush all remaining buffered part tails when the stream closes. */
  flushAll(): Array<{ id: string, delta: string }>
}

/**
 * Split `buf` into a safe prefix that cannot contain an incomplete markdown
 * link/image and a pending suffix that might complete on a future chunk.
 */
function scanSafePrefix(buf: string, allowed: Set<string>): { emit: string, pending: string } {
  let out = ''
  let i = 0

  while (i < buf.length) {
    const ch = buf[i]

    // Hold a lone trailing '!' in case the next delta starts with '['.
    if (ch === '!' && i === buf.length - 1) {
      return { emit: out, pending: '!' }
    }

    const isImageStart = ch === '!' && buf[i + 1] === '['
    const isLinkStart = ch === '['

    if (!isImageStart && !isLinkStart) {
      out += ch
      i += 1
      continue
    }

    const openBracket = isImageStart ? i + 1 : i
    const closeBracket = buf.indexOf(']', openBracket + 1)

    // Unclosed '[': hold back unless a newline rules out a single-line link label.
    if (closeBracket === -1) {
      const nl = buf.indexOf('\n', openBracket + 1)
      if (nl === -1) {
        return { emit: out, pending: buf.slice(i) }
      }
      out += buf.slice(i, nl + 1)
      i = nl + 1
      continue
    }

    // Closed ']' at exact end of buffer: hold back in case next chunk starts with '('.
    if (closeBracket === buf.length - 1) {
      return { emit: out, pending: buf.slice(i) }
    }

    // Not followed by '(': not a markdown link; emit up through ']' and continue.
    if (buf[closeBracket + 1] !== '(') {
      out += buf.slice(i, closeBracket + 1)
      i = closeBracket + 1
      continue
    }

    const closeParen = buf.indexOf(')', closeBracket + 2)
    if (closeParen === -1) {
      const nl = buf.indexOf('\n', closeBracket + 2)
      if (nl === -1) {
        return { emit: out, pending: buf.slice(i) }
      }
      // Broken link containing a newline: downgrade instead of leaking raw URL.
      const label = buf.slice(openBracket + 1, closeBracket)
      out += isImageStart ? '' : label
      i = nl
      continue
    }

    const candidate = buf.slice(i, closeParen + 1)
    out += filterCitations(candidate, allowed)
    i = closeParen + 1
  }

  return { emit: out, pending: '' }
}

function flushPendingText(pending: string, allowed: Set<string>): string {
  if (!pending) return ''
  // Downgrade truncated unclosed links/images at EOF so raw URLs never leak.
  const truncated = TRUNCATED_LINK_TAIL.exec(pending)
  if (truncated) {
    const prefix = truncated[1] ?? ''
    const label = truncated[2] ?? ''
    return prefix.startsWith('!') ? '' : label
  }
  return filterCitations(pending, allowed)
}

/**
 * Stateful incremental citation filter for UI-stream text deltas.
 * Holds back only incomplete markdown link/image candidates so disallowed URLs
 * split across deltas are never leaked and subsequent output is never corrupted.
 */
export function createCitationFilter(allowed: Set<string>): CitationFilter {
  const pendingByPart = new Map<string, string>()

  return {
    push(id, delta) {
      if (!delta) return ''
      const combined = `${pendingByPart.get(id) ?? ''}${delta}`
      const { emit, pending } = scanSafePrefix(combined, allowed)
      if (pending)
        pendingByPart.set(id, pending)
      else
        pendingByPart.delete(id)
      return emit
    },

    flush(id) {
      const pending = pendingByPart.get(id)
      pendingByPart.delete(id)
      return pending ? flushPendingText(pending, allowed) : ''
    },

    flushAll() {
      const flushed: Array<{ id: string, delta: string }> = []
      for (const [id, pending] of pendingByPart) {
        const delta = flushPendingText(pending, allowed)
        if (delta)
          flushed.push({ id, delta })
      }
      pendingByPart.clear()
      return flushed
    },
  }
}

/** Allowlist for the active locale (en/de). */
export function allowedRoutesFor(locale: 'en' | 'de'): Set<string> {
  return KNOWN_ROUTE_PATHS[locale]
}
