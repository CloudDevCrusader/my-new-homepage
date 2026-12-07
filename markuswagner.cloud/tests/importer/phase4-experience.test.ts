// Phase 4 gap closure: SECT-03 / D-02.
// The timeline renders experience_<locale> ordered by `order`; this test pins the
// generated role records to the source date-heading order (newest first) and the
// structured frontmatter/body the timeline component depends on.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import matter from 'gray-matter'
import { describe, expect, it } from 'vitest'
import { discoverRoot } from '../../importer/discover'
import { runImport } from '../../importer/run'

const INPUT = path.resolve(__dirname, '../../../notion-export')

interface Role { file: string, data: Record<string, unknown>, body: string }

function sourceDates(): string[] {
  const text = matter(fs.readFileSync(discoverRoot(INPUT).file, 'utf8')).content
  return [...text.matchAll(/^## (\d{4}-\d{2})\s*[—–-]*\s*$/gm)].map(m => m[1]!)
}

function generatedRoles(out: string): Role[] {
  const dir = path.join(out, 'content/en/experience')
  return fs.readdirSync(dir).filter(f => f.endsWith('.md')).map((file) => {
    const { data, content } = matter(fs.readFileSync(path.join(dir, file), 'utf8'))
    return { file, data, body: content }
  })
}

describe('experience timeline data contract (SECT-03, D-02)', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'phase4-experience-'))
  const dates = sourceDates()
  const roles = (() => {
    runImport({ input: INPUT, out })
    return generatedRoles(out)
  })()
  const byOrder = [...roles].sort((a, b) => Number(a.data.order) - Number(b.data.order))

  it('has one role per date heading in the real export', () => {
    expect(dates.length).toBeGreaterThan(1)
    expect(roles).toHaveLength(dates.length)
  })

  it('orders roles exactly in source order (newest first, no gaps)', () => {
    expect(byOrder.map(r => r.data.from)).toEqual(dates)
    expect(byOrder.map(r => r.data.order)).toEqual(dates.map((_, i) => i))
  })

  it('keeps from dates descending for the default timeline order', () => {
    const froms = byOrder.map(r => String(r.data.from))
    expect([...froms].sort().reverse()).toEqual(froms)
  })

  it('provides the structured fields the timeline item renders', () => {
    for (const role of roles) {
      expect(String(role.data.from), role.file).toMatch(/^\d{4}-\d{2}$/)
      expect(String(role.data.to), role.file).toMatch(/^\d{4}-\d{2}$/)
      for (const key of ['company', 'position', 'logo'] as const) {
        expect(typeof role.data[key], `${role.file} ${key}`).toBe('string')
        expect(String(role.data[key]).trim(), `${role.file} ${key}`).not.toBe('')
      }
      expect(String(role.data.type), role.file).toBe('experience')
      expect(String(role.data.title), role.file).toBe(`${role.data.position} — ${role.data.company}`)
      expect(String(role.data.logo), role.file).toMatch(/^\/notion\/\S+$/)
      expect(fs.existsSync(path.join(out, 'public', String(role.data.logo))), role.file).toBe(true)
    }
  })

  it('keeps Core Business and task bodies as cleaned markdown', () => {
    for (const role of roles) expect(role.body, role.file).toContain('### Core Business')
    const all = roles.map(r => r.body).join('\n')
    expect(all).toMatch(/### (?:My )?Core Tasks:?/)
    expect(all).toContain('### My Tasks')
  })

  it('marks freelance and part-time roles with the modelled kind', () => {
    const kinds = new Set(roles.map(r => r.data.kind).filter(Boolean))
    expect(kinds).toEqual(new Set(['freelance', 'part-time']))
  })

  it('has no external hotlinked images in role bodies (D-07)', () => {
    for (const role of roles) {
      expect(role.body, role.file).not.toMatch(/src="https?:\/\/|!\[[^\]]*\]\(https?:\/\//)
    }
  })
})
