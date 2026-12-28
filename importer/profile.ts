// Profile page extraction (D-01..D-04). Contact data comes ONLY from the committed
// allowlist; the export's Contact block is scanned just to verify presence.
import path from 'node:path'
import { registerAsset, type AssetCtx } from './assets'
import { slug } from './slug'
import { parseAudioEmbed, type AudioEmbed } from '../app/utils/audioEmbeds'

export interface ContactEntry { type: 'email' | 'linkedin' | 'phone', label: string, value: string, href: string }
export interface ClientEntry { id: string, name: string, logo: string }
export interface ProfilePage { type: 'profile', data: Record<string, unknown>, body: string }

const CLIENT_LABELS: Record<string, string> = {
  'ritter-sport': 'Ritter Sport',
  'zermatt': 'Zermatt',
  'daimler': 'Daimler',
  'porsche': 'Porsche',
  'landeshauptstadt_stuttgart_logo': 'Landeshauptstadt Stuttgart',
  'landeshauptstadt-stuttgart-logo': 'Landeshauptstadt Stuttgart',
  'kornwestheim': 'Stadt Kornwestheim',
  'kaercher': 'Kärcher',
  'dnb': 'Deutsche Nationalbibliothek',
}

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

function clientDisplayName(rawBase: string, id: string): string {
  const mapped = CLIENT_LABELS[rawBase.toLowerCase()] ?? CLIENT_LABELS[id]
  if (mapped) return mapped
  return rawBase
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, ch => ch.toUpperCase())
}

/**
 * Extract Key Client logos and fail-closed My Sound audio embeds from the root Notion page.
 * Throws deterministically when logos are missing/unresolved or any My Sound URL fails the allowlist.
 */
export function extractClientsAndSound(
  rootText: string,
  exportDir: string,
  ctx: AssetCtx,
): { clients: ClientEntry[], audioEmbeds: AudioEmbed[] } {
  const lines = rootText.replace(/\r\n?/g, '\n').split('\n')

  // Key Clients logo extraction (CLNT-01, D-01).
  const clientText = section(lines, /^# Key Clients: Our Success Stories\s*$/, /^# /).join('\n')
  const clients: ClientEntry[] = []
  for (const match of clientText.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) {
    const ref = match[1]!
    const logo = registerAsset(ref, exportDir, ctx)
    const rawBase = decodeURIComponent(path.posix.basename(logo)).replace(/\.[^.]+$/, '')
    const id = slug(rawBase)
    clients.push({
      id,
      name: clientDisplayName(rawBase, id),
      logo,
    })
  }
  if (!clients.length) {
    throw new Error('Profile: no Key Client logos found under "# Key Clients: Our Success Stories"')
  }

  // My Sound fail-closed embed extraction (SOUND-01, D-03).
  // Stops at horizontal rules or headings so `## Life Progress` (indify.co) is never scanned.
  const soundText = section(lines, /^### My Sound\b/, /^---$|^#{1,3} /).join('\n')
  const seenCandidates = new Set<string>()
  const candidates: string[] = []
  const addCandidate = (raw: string) => {
    const trimmed = raw.trim()
    if (!trimmed || seenCandidates.has(trimmed)) return
    seenCandidates.add(trimmed)
    candidates.push(trimmed)
  }

  // 1) Extract markdown link targets first and blank them out before scanning bare URLs.
  const withoutLinks = soundText.replace(/\[[^\]]*\]\(([^)\s]+)\)/g, (_m, target: string) => {
    addCandidate(target)
    return ' '
  })

  // 2) Scan remaining text for bare scheme URLs, dangerous-scheme payloads, and protocol-relative URLs.
  for (const match of withoutLinks.matchAll(/[a-z][a-z0-9+.-]*:\/\/[^\s)\]]+/gi)) {
    addCandidate(match[0])
  }
  for (const match of withoutLinks.matchAll(/(?:javascript|data|vbscript):[^\s)\]]+/gi)) {
    addCandidate(match[0])
  }
  for (const match of withoutLinks.matchAll(/(?:^|[\s(])(\/\/[^\s)\]]+)/g)) {
    addCandidate(match[1]!)
  }

  const audioEmbeds: AudioEmbed[] = []
  const seenEmbedIds = new Set<string>()
  for (const candidate of candidates) {
    const parsed = parseAudioEmbed(candidate)
    if (!parsed) {
      throw new Error(`Profile: disallowed or invalid audio embed URL in My Sound: "${candidate}"`)
    }
    if (seenEmbedIds.has(parsed.id)) continue
    seenEmbedIds.add(parsed.id)
    audioEmbeds.push(parsed)
  }
  if (!audioEmbeds.length) {
    throw new Error('Profile: no valid audio embeds found under "### My Sound"')
  }

  return { clients, audioEmbeds }
}
