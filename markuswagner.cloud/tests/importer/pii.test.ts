import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { runImport } from '../../importer/run'
import type { ContactEntry } from '../../importer/profile'

const INPUT = path.resolve(__dirname, '../../../notion-export')
const allowlist = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../importer/contact-allowlist.json'), 'utf8')) as ContactEntry[]

// '@2x.png'-style asset filenames are not emails (Phase 2 exclusion kept).
const EMAIL = /[\w.+-]+@[a-z][\w-]*\.(?!(?:png|jpe?g|webp|gif|svg)\b)[a-z]{2,}/gi
const TEXT_PATTERNS = [
  EMAIL,
  /mailto:\S*/gi,
  /tel:\S*/gi,
]
// Digit patterns run with https URLs removed: image-CDN ids like photo-1519452575417 are not phones.
const DIGIT_PATTERNS = [
  /\+49[\d ()./-]*/g,
  /\b0049[\d ()./-]*/g,
  /\b\d{10,}\b/g,
  /\b\d{3,5}[ /-]\d{5,}\b/g,
  /\(\+?\d{2}\)\s*-?\s*\d{3}/g,
]

/** Returns every email/phone/tel:/mailto: match that is not an allowlisted value or href (D-03). */
export function scanPii(text: string, allow: ContactEntry[]): string[] {
  const allowed = allow.flatMap(e => [e.value, e.href]).sort((a, b) => b.length - a.length)
  let rest = text
  for (const a of allowed) rest = rest.split(a).join(' ')
  const noUrls = rest.replace(/https?:\/\/[^\s)\]]+/g, ' ')
  return [
    ...TEXT_PATTERNS.flatMap(p => [...rest.matchAll(p)].map(m => m[0])),
    ...DIGIT_PATTERNS.flatMap(p => [...noUrls.matchAll(p)].map(m => m[0])),
  ]
}

function walk(d: string): string[] {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]).sort()
}

describe('PII scanner (D-03)', () => {
  it('flags a tel: link', () => {
    expect(scanPii('[call](tel:004915257665249)', allowlist).length).toBeGreaterThan(0)
  })
  it('flags a bare phone number and a foreign email', () => {
    expect(scanPii('Call +49 152 5766 5249', allowlist).length).toBeGreaterThan(0)
    expect(scanPii('x@example.com', allowlist).length).toBeGreaterThan(0)
  })
  it('passes the allowlisted mailto and LinkedIn URL', () => {
    const mail = allowlist.find(e => e.type === 'email')!
    const li = allowlist.find(e => e.type === 'linkedin')!
    expect(scanPii(`[Email](${mail.href}) ${mail.value} ${li.href}`, allowlist)).toEqual([])
  })
  it('does not flag @2x.png filenames', () => {
    expect(scanPii('![](mediverbund-logo@2x.png)', allowlist)).toEqual([])
  })
})

describe('generated output', () => {
  it('has no non-allowlisted contact data in any markdown file', () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'pii-'))
    runImport({ input: INPUT, out })
    const files = walk(path.join(out, 'content')).filter(f => f.endsWith('.md'))
    expect(files.length).toBeGreaterThan(3)
    for (const f of files) expect(scanPii(fs.readFileSync(f, 'utf8'), allowlist), path.relative(out, f)).toEqual([])
  })
  it('committed allowlist has no phone entry (enabling it is an explicit owner decision)', () => {
    expect(allowlist.some(e => e.type === 'phone')).toBe(false)
  })
})
