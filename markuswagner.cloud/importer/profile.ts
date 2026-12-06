// Profile page extraction (D-01..D-04). Contact data comes ONLY from the committed
// allowlist; the export's Contact block is scanned just to verify presence.
export interface ContactEntry { type: 'email' | 'linkedin' | 'phone', label: string, value: string, href: string }
export interface ProfilePage { type: 'profile', data: Record<string, unknown>, body: string }

const normHref = (h: string) => h.trim().toLowerCase().replace(/\/+$/, '')

function section(lines: string[], start: RegExp, stop: RegExp): string[] {
  const from = lines.findIndex(l => start.test(l))
  if (from < 0) return []
  const out: string[] = []
  for (let i = from + 1; i < lines.length && !stop.test(lines[i]!); i++) out.push(lines[i]!)
  return out
}

export function extractProfile(rootText: string, allowlist: ContactEntry[]): ProfilePage {
  const lines = rootText.replace(/\r\n?/g, '\n').split('\n')
  const intro = section(lines, /^### Short Introduction\s*$/, /^#{1,3} /)
    .filter(l => l.startsWith('>')).map(l => l.replace(/^>\s?/, '').trimEnd())
  while (intro.length && !intro[intro.length - 1]!.trim()) intro.pop()
  if (!intro.length) throw new Error('Profile: Short Introduction blockquote not found')

  const contactText = section(lines, /^### Contact\s*$/, /^\*\*Key Strengths\*\*|^#{1,2} /).join('\n').toLowerCase()
  const seen = new Set<string>()
  const contact: ContactEntry[] = []
  for (const e of allowlist) {
    const key = normHref(e.href)
    if (!contactText.includes(normHref(e.href)) && !contactText.includes(normHref(e.value))) {
      throw new Error(`Profile: allowlisted contact "${e.label}" (${e.type}) not found in export`)
    }
    if (seen.has(key)) continue
    seen.add(key)
    contact.push({ type: e.type, label: e.label, value: e.value, href: e.href })
  }

  // D-04: Key Strengths bullets only (never the job-search note or aside blocks).
  const strengths = section(lines, /^\*\*Key Strengths\*\*\s*$/, /^#{1,3} /)
    .filter(l => /^- /.test(l)).map(l => l.trimEnd())
  const body = [intro.join('\n'), strengths.length ? `**Key Strengths**\n\n${strengths.join('\n')}` : ''].filter(Boolean).join('\n\n')
  return { type: 'profile', data: { id: 'profile', title: 'Profile', type: 'profile', order: 0, contact }, body }
}
