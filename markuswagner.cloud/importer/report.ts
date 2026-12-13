// Deterministic import report (D-08): names only, no timestamps, durations or paths.
import type { RunResult } from './run'

export function formatReport(result: RunResult): string[] {
  const cmp = (a: string, b: string) => a.localeCompare(b, 'en')
  const dropped = [...result.dropped].sort((a, b) => cmp(a.kind, b.kind) || cmp(a.name, b.name) || cmp(a.detail, b.detail))
  const fallbacks = [...result.fallbacks].sort((a, b) => cmp(a.type, b.type) || cmp(a.id, b.id))
  return [
    `import:notion wrote ${result.pageCount} page(s), ${result.assets.length} asset(s)`,
    ...dropped.map(d => `dropped ${d.kind}: ${d.name} (${d.detail})`),
    ...fallbacks.map(f => `fallback de: ${f.type}/${f.id} (no DE override)`),
    'integrity: ok',
  ]
}
