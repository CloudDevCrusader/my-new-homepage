// Phase 4 gap closure: SECT-01, SECT-02, SECT-06, D-08.
// Asserts the imported records the home intro, skills, About education and
// certification sections render, plus the empty-DE precondition for EN fallback.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import matter from 'gray-matter'
import { describe, expect, it } from 'vitest'
import { CONTENT_TYPES } from '../../schemas/content-frontmatter'
import { runImport } from '../../importer/run'
import type { ContactEntry } from '../../importer/profile'

const INPUT = path.resolve(__dirname, '../../../notion-export')
const REPO = path.resolve(__dirname, '../..')

function page(out: string, type: string, id: string) {
  const { data, content } = matter(fs.readFileSync(path.join(out, 'content/en', type, `${id}.md`), 'utf8'))
  return { data, body: content }
}

describe('imported section records (SECT-01, SECT-02, SECT-06)', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'phase4-sections-'))
  runImport({ input: INPUT, out })

  describe('home intro + contact (SECT-01)', () => {
    const { data, body } = page(out, 'profile', 'profile')

    it('publishes only the allowlisted email and LinkedIn contact types', () => {
      const contacts = data.contact as ContactEntry[]
      expect(contacts.map(c => c.type)).toEqual(['email', 'linkedin'])
      expect(contacts.some(c => c.type === 'phone')).toBe(false)
      expect(contacts.every(c => c.href.startsWith('mailto:') || c.href.startsWith('https://'))).toBe(true)
    })

    it('carries the real intro and key strengths, not Canvas hero copy', () => {
      // Strip the generated-file marker the importer prepends to every body.
      const text = body.replace(/^<!-- GENERATED[^>]*-->\s*/, '')
      expect(text).toMatch(/^Hi, my name is Markus/)
      expect(text).toContain('Key Strengths')
      expect(text).not.toMatch(/Hugo|hero_title|lorem ipsum/i)
    })
  })

  describe('skills (SECT-02)', () => {
    const { data, body } = page(out, 'skills', 'skills')

    it('renders a non-empty titled skills body', () => {
      expect(data.title).toBe('Skills')
      expect(body.length).toBeGreaterThan(200)
      expect(body).toContain('**Development Skills**')
    })

    it('keeps skill content free of external hotlinked images (D-07)', () => {
      expect(body).not.toMatch(/src="https?:\/\/|!\[[^\]]*\]\(https?:\/\//)
    })
  })

  describe('certifications (SECT-06)', () => {
    const { data, body } = page(out, 'certifications', 'certifications')

    it('lists certification images from the local /notion/ pipeline', () => {
      expect(data.title).toBe('Certifications')
      const refs = [...body.matchAll(/\/notion\/[^\s)"'<>,]+/g)].map(m => m[0])
      expect(refs.length).toBeGreaterThan(0)
      for (const ref of refs) expect(fs.existsSync(path.join(out, 'public', ref)), ref).toBe(true)
    })
  })

  describe('education (SECT-06 / D-02)', () => {
    const { data, body } = page(out, 'education', 'education')

    it('remains its own type with dated entries', () => {
      expect(data.type).toBe('education')
      expect(data.title).toBe('Education')
      expect(body).toMatch(/^## \d{4}—/m)
      expect(body).toMatch(/ITS-Stuttgart|Realschule Remseck|Silcherschule/)
      expect(body).toMatch(/2012—2015|2004—2012|2000—2004/)
    })
  })
})

describe('DE fallback precondition (D-08)', () => {
  it('contains only explicit DE overrides; all other collections fall back to EN', () => {
    for (const type of CONTENT_TYPES) {
      const dir = path.join(REPO, 'content/de', type)
      const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.md')) : []
      const expected
        = type === 'profile' ? ['profile.md'] : type === 'education' ? ['education.md'] : []
      expect(files, `content/de/${type}`).toEqual(expected)
    }
  })

  it('provides EN data for every imported collection the UI queries', () => {
    for (const type of CONTENT_TYPES) {
      const dir = path.join(REPO, 'content/en', type)
      expect(fs.existsSync(dir), `content/en/${type}`).toBe(true)
      expect(fs.readdirSync(dir).filter(f => f.endsWith('.md')).length, type).toBeGreaterThan(0)
    }
  })
})
