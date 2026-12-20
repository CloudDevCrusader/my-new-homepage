// Server-side citation allowlist filtering for /api/assistant.
//
// The model is instructed to cite only <allowed_routes>, but streamed output is
// untrusted: any link that survives into the browser must either resolve to a
// known portfolio route or be downgraded to plain text. Filtering on the stream
// (not after buffering) keeps the response streaming while guaranteeing the
// invariant before the first byte reaches a client.
import { KNOWN_ROUTE_PATHS } from './corpus.generated'

const LINK_PATTERN = /(!?\[)([^\]]*)(\]\(\s*)([^)\s]+)(\s*(?:"[^"]*")?\s*\))/g

/** True when `url` points at a portfolio route allowlisted for `locale`. */
export function isAllowedCitationPath(url: string, allowed: Set<string>): boolean {
  if (!url) return false
  let path: string
  try {
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url) || url.startsWith('//')) {
      const parsed = new URL(url, 'https://markuswagner.cloud')
      // Only same-host absolute URLs count; a foreign host with a portfolio path is not a citation.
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
  /** Feed the next text delta for a UI message part id; returns only new output. */
  push(id: string, delta: string): string
}

/**
 * Incremental filter for UI-stream text deltas. Re-filtering the accumulated
 * text per delta is cheap (answers are <= 700 tokens) and lets us emit only the
 * new suffix, so markdown links split across deltas are still filtered whole.
 */
export function createCitationFilter(allowed: Set<string>): CitationFilter {
  const seen = new Map<string, string>()
  const emitted = new Map<string, string>()

  return {
    push(id, delta) {
      const prior = seen.get(id) ?? ''
      const next = `${prior}${delta}`
      seen.set(id, next)

      const clean = filterCitations(next, allowed)
      const out = emitted.get(id) ?? ''
      if (clean.length <= out.length) return ''

      const suffix = clean.slice(out.length)
      emitted.set(id, clean)
      return suffix
    },
  }
}

/** Allowlist for the active locale (en/de). */
export function allowedRoutesFor(locale: 'en' | 'de'): Set<string> {
  return KNOWN_ROUTE_PATHS[locale]
}
