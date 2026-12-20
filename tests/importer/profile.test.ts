import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import matter from 'gray-matter'
import { describe, expect, it } from 'vitest'
import { discoverRoot } from '../../importer/discover'
import { extractProfile, type ContactEntry } from '../../importer/profile'
import { runImport } from '../../importer/run'

const INPUT = path.resolve(__dirname, '../../../notion-export')
const ALLOWLIST = path.resolve(__dirname, '../../importer/contact-allowlist.json')
const allow = JSON.parse(fs.readFileSync(ALLOWLIST, 'utf8')) as ContactEntry[]
const rootText = fs.readFileSync(discoverRoot(INPUT).file, 'utf8')
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'prof-'))

describe('extractProfile (real export)', () => {
  it('emits exactly the allowlisted contact once each, in order', () => {
    const p = extractProfile(rootText, allow)
    expect(p.data.id).toBe('profile')
    expect(p.data.type).toBe('profile')
    expect((p.data.contact as ContactEntry[]).map(c => c.type)).toEqual(['email', 'linkedin'])
  })
  it('body has the intro and no raw contact block', () => {
    const { body } = extractProfile(rootText, allow)
    expect(body).toMatch(/^Hi, my name is Markus/)
    expect(body).toMatch(/Key Strengths/)
    expect(body).not.toMatch(/<aside|tel:|mailto:|actively seeking/)
  })
  it('dedupes a duplicated allowlist entry', () => {
    const p = extractProfile(rootText, [allow[1]!, allow[1]!])
    expect(p.data.contact).toHaveLength(1)
  })
  it('omits LinkedIn when not allowlisted', () => {
    const p = extractProfile(rootText, [allow[0]!])
    expect((p.data.contact as ContactEntry[]).map(c => c.type)).toEqual(['email'])
  })
  it('phone appears only when explicitly allowlisted', () => {
    const num = /tel:(\d+)/.exec(rootText)![1]!
    const phone: ContactEntry = { type: 'phone', label: 'Phone', value: num, href: `tel:${num}` }
    const p = extractProfile(rootText, [...allow, phone])
    expect((p.data.contact as ContactEntry[]).map(c => c.type)).toContain('phone')
  })
  it('throws when an allowlist entry is absent from the export', () => {
    const bad: ContactEntry = { type: 'email', label: 'X', value: 'nobody@example.invalid', href: 'mailto:nobody@example.invalid' }
    expect(() => extractProfile(rootText, [bad])).toThrow(/not found in export/)
  })
})

describe('runImport profile output', () => {
  it('writes profile.md with allowlisted contact and no phone', () => {
    const out = tmp()
    runImport({ input: INPUT, out })
    const text = fs.readFileSync(path.join(out, 'content/en/profile/profile.md'), 'utf8')
    const { data } = matter(text)
    expect(data.type).toBe('profile')
    expect(data.contact).toHaveLength(2)
    expect(text).not.toMatch(/tel:/)
  })
})
