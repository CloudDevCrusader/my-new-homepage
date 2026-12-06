// Merge CSV columns and page `Key: value` header lines into project frontmatter (D-05, D-06).

export function normTitle(s: string): string {
  return s.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase()
}

/** CSV/header key -> frontmatter key, in fixed output order. */
export const FIELD_MAP: Array<[string, string]> = [
  ['Date', 'date'],
  ['Milestone', 'milestone'],
  ['My Participation', 'participation'],
  ['Project Description', 'description'],
  ['Tags', 'tags'],
  ['Technologies', 'technologies'],
  ['URL', 'url'],
  ['Link', 'link'],
  ['Images', 'images'],
]
const LIST_KEYS = new Set(['tags', 'technologies', 'images'])

function toValue(key: string, raw: string): string | string[] | undefined {
  const v = raw.trim()
  if (!v) return undefined
  if (LIST_KEYS.has(key)) {
    const list = v.split(',').map(s => s.trim()).filter(Boolean)
    return list.length ? list : undefined
  }
  return v
}

/** Apply a row (keyed by CSV/header names) on top of data; CSV wins, empties never overwrite. */
export function mergeProject(
  data: Record<string, unknown>,
  row: Record<string, string>,
): Record<string, unknown> {
  const trimmed: Record<string, string> = {}
  for (const [k, v] of Object.entries(row)) trimmed[k.trim()] = v
  const out: Record<string, unknown> = { ...data }
  const fields: Record<string, unknown> = {}
  for (const [src, key] of FIELD_MAP) {
    const val = toValue(key, trimmed[src] ?? '')
    if (val !== undefined) fields[key] = val
  }
  // Fixed key order: existing keys first, then mapped keys in mapping order.
  const mapped = new Set(FIELD_MAP.map(([, k]) => k))
  const result: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(out)) if (!(mapped.has(k) && k in fields)) result[k] = v
  for (const [, key] of FIELD_MAP) if (key in fields) result[key] = fields[key]
  return result
}

const HEADER_KEYS = new Set(FIELD_MAP.map(([k]) => k))

/** Parse contiguous known `Key: value` lines at the top of the body. */
export function parseHeaderLines(body: string): { fields: Record<string, string>, rest: string } {
  const lines = body.split('\n')
  let i = 0
  while (i < lines.length && lines[i]!.trim() === '') i++
  const fields: Record<string, string> = {}
  const kept: string[] = []
  let end = i
  while (end < lines.length) {
    const line = lines[end]!
    const m = /^([A-Za-z ]+?):\s*(.*)$/.exec(line)
    if (m && HEADER_KEYS.has(m[1]!)) {
      fields[m[1]!] = m[2]!
      end++
    }
    else if (line.trim() === '' && end + 1 < lines.length && /^([A-Za-z ]+?):/.test(lines[end + 1]!)) {
      // blank line between header lines; unknown key lines stay in body
      const nm = /^([A-Za-z ]+?):/.exec(lines[end + 1]!)!
      if (HEADER_KEYS.has(nm[1]!)) end++
      else break
    }
    else if (m && !HEADER_KEYS.has(m[1]!)) {
      // unknown key line (e.g. "Funny Moment:") stays in body untouched
      kept.push(line)
      end++
    }
    else break
  }
  if (Object.keys(fields).length === 0) return { fields, rest: body }
  const rest = [...kept, ...lines.slice(end)].join('\n').replace(/^\n+/, '')
  return { fields, rest }
}
