// Split the single Notion experience page into one chunk per role (D-02).
// Plain line scanning, no markdown parser (same style as split.ts).
import { slug } from './slug'

export interface RoleChunk {
  id: string
  title: string
  type: 'experience'
  order: number
  data: Record<string, unknown>
  body: string
}

// Role boundary: an H2 that is a year-month date, e.g. `## 2025-07—`.
const DATE_H2 = /^##\s+(\d{4}-\d{2})\s*[—–-]*\s*$/
const H2 = /^##\s+(.+?)\s*$/
const IMG = /^\s*!\[[^\]]*\]\(([^)\s]+)\)\s*$/
const RULE = /^\s*---+\s*$/
const KIND = /\s*\((freelance|part[ -]?time)\)\s*$/i

function parseCompany(line: string): { company: string, kind?: string, url?: string } {
  let s = line.trim()
  let kind: string | undefined
  const k = KIND.exec(s)
  if (k) {
    kind = k[1]!.toLowerCase().startsWith('free') ? 'freelance' : 'part-time'
    s = s.slice(0, k.index).trim()
  }
  const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(s)
  if (link) return { company: link[1]!.trim(), kind, url: link[2] }
  return { company: s, kind }
}

export function splitExperience(text: string): RoleChunk[] {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const starts: number[] = []
  let fence = false
  lines.forEach((l, i) => {
    if (/^```/.test(l)) fence = !fence
    if (!fence && DATE_H2.test(l)) starts.push(i)
  })
  if (!starts.length) return []
  const preamble = lines.slice(0, starts[0]).join('\n').trim()
  const leadingBanners = new Map<number, string>()
  if (preamble) leadingBanners.set(0, preamble)

  // In Notion, each role's banner image sits immediately above its `## YYYY-MM` heading.
  // Claim any trailing standalone image line right before the next role heading so each
  // role owns its own banner rather than inheriting the next company's photo.
  const ends = starts.map((_, idx) => (idx + 1 < starts.length ? starts[idx + 1]! : lines.length))
  for (let idx = 0; idx + 1 < starts.length; idx++) {
    let tail = ends[idx]! - 1
    while (tail > starts[idx]! && !lines[tail]!.trim()) tail--
    if (tail > starts[idx]! && IMG.test(lines[tail]!)) {
      leadingBanners.set(idx + 1, lines[tail]!.trim())
      ends[idx] = tail
    }
  }

  const chunks: RoleChunk[] = []
  const seen = new Set<string>()
  starts.forEach((start, idx) => {
    const end = ends[idx]!
    const block = lines.slice(start, end)
    const from = DATE_H2.exec(block[0]!)![1]!
    const used = new Set<number>([0])
    let i = 1
    // end date: first non-empty line
    while (i < block.length && !block[i]!.trim()) i++
    const to = (block[i] ?? '').trim()
    used.add(i)
    i++
    // first rule, then logo image
    while (i < block.length && !block[i]!.trim()) i++
    if (i < block.length && RULE.test(block[i]!)) {
      used.add(i)
      i++
    }
    while (i < block.length && !block[i]!.trim()) i++
    let logo: string | undefined
    const li = IMG.exec(block[i] ?? '')
    if (li) {
      logo = li[1]
      used.add(i)
      i++
    }
    // position H2 (first H2 after the date) and company line
    let p = i
    while (p < block.length && !H2.exec(block[p]!)) p++
    if (p >= block.length) throw new Error(`Experience role ${from}: no position heading`)
    const position = H2.exec(block[p]!)![1]!.trim()
    used.add(p)
    let c = p + 1
    while (c < block.length && !block[c]!.trim()) c++
    const comp = parseCompany(block[c] ?? '')
    if (!comp.company) throw new Error(`Experience role ${from}: no company line`)
    used.add(c)
    let r = c + 1
    while (r < block.length && !block[r]!.trim()) r++
    if (r < block.length && RULE.test(block[r]!)) used.add(r)
    const rest = block.filter((_, n) => !used.has(n))
    // description bullets (between logo and position) stay first, then Core Business / Tasks.
    let body = rest.join('\n').replace(/\n{3,}/g, '\n\n').trim()
    const banner = leadingBanners.get(idx)
    if (banner) body = body ? `${banner}\n\n${body}` : banner
    const id = slug(`${comp.company} ${from}`)
    if (seen.has(id)) throw new Error(`Duplicate experience id ${id}`)
    seen.add(id)
    const data: Record<string, unknown> = {
      id,
      title: `${position} — ${comp.company}`,
      type: 'experience',
      order: idx,
      from,
      to,
      company: comp.company,
      position,
    }
    if (logo) data.logo = logo
    if (comp.kind) data.kind = comp.kind
    if (comp.url) data.url = comp.url
    chunks.push({ id, title: data.title as string, type: 'experience', order: idx, data, body })
  })
  return chunks
}
