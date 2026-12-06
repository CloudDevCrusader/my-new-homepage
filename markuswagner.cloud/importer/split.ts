// Heading-based split of the root page (D-07, D-09): plain line scanning, no
// markdown parser, no structured fields. The preamble (intro + Contact) is never
// emitted here: profile.ts handles it with an allowlist (T-02-03).
import { slug } from './slug'

export type RootType = 'experience' | 'education' | 'skills' | 'certifications'

// Single mapping table: "<level>:<heading text lowercased>" -> type + title.
const MAP: Record<string, { type: RootType, title: string }> = {
  '1:my personal experience': { type: 'experience', title: 'Experience' },
  '1:education': { type: 'education', title: 'Education' },
  '1:certifications': { type: 'certifications', title: 'Certifications' },
  '2:resume': { type: 'skills', title: 'Skills' },
}

export interface Chunk { id: string, title: string, type: RootType, order: number, body: string }
export interface Split { chunks: Chunk[], skipped: string[] }

const HEADING = /^(#{1,2}) (.+?)\s*$/

export function splitRoot(text: string): Split {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  // Boundaries: every H1, plus any H2 that is a mapped heading (Resume).
  const bounds: Array<{ line: number, level: number, text: string }> = []
  let fence = false
  lines.forEach((l, i) => {
    if (/^```/.test(l)) fence = !fence
    const m = !fence && HEADING.exec(l)
    if (!m) return
    const level = m[1]!.length
    const t = m[2]!.trim()
    if (level === 1 || MAP[`${level}:${t.toLowerCase()}`]) bounds.push({ line: i, level, text: t })
  })
  const chunks: Chunk[] = []
  const skipped: string[] = []
  const seen = new Set<string>()
  bounds.forEach((b, idx) => {
    const end = idx + 1 < bounds.length ? bounds[idx + 1]!.line : lines.length
    const spec = MAP[`${b.level}:${b.text.toLowerCase()}`]
    if (!spec) {
      skipped.push(`${b.text} (unmapped heading, lines ${b.line + 1}-${end}${idx === 0 ? '; preamble handled by profile.ts' : ''})`)
      return
    }
    const id = slug(spec.title)
    const key = `${spec.type}/${id}`
    if (seen.has(key)) throw new Error(`Duplicate id ${key}`)
    seen.add(key)
    chunks.push({ id, title: spec.title, type: spec.type, order: chunks.length, body: lines.slice(b.line + 1, end).join('\n') })
  })
  return { chunks, skipped }
}
