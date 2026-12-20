import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import matter from 'gray-matter'
import { describe, expect, it } from 'vitest'
import { frontmatterSchema } from '../../schemas/content-frontmatter'
import { discoverRoot } from '../../importer/discover'
import { resolveAsset, slug } from '../../importer/slug'
import { runImport } from '../../importer/run'
import { clean } from '../../importer/clean'
import { splitRoot } from '../../importer/split'
import { GENERATED_MARKER } from '../../importer/write'
import allowlist from '../../importer/contact-allowlist.json'

const INPUT = path.resolve(__dirname, '../../../notion-export')
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'imp-'))

describe('discovery and slugs (real export)', () => {
  it('finds root page and asset folder by NFC glob', () => {
    const r = discoverRoot(INPUT)
    expect(r.file.endsWith('.md')).toBe(true)
    expect(fs.statSync(r.assetDir).isDirectory()).toBe(true)
  })
  it('slug strips id, apostrophe, accents', () => {
    expect(slug('Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d')).toBe('markus-wagners-portfolio')
    expect(slug('Vögele Shoes KPI Dashboard')).toBe('vogele-shoes-kpi-dashboard')
  })
  it('resolves URL-decoded assets and throws on missing / traversal', () => {
    const r = discoverRoot(INPUT)
    const p = resolveAsset('Markus%20Wagner%E2%80%99s%20Portfolio/aws-business-accredited%201.png', r.exportDir, r.exportDir)
    expect(fs.existsSync(p)).toBe(true)
    expect(() => resolveAsset('Markus%20Wagner%E2%80%99s%20Portfolio/nope.png', r.exportDir, r.exportDir)).toThrow()
    expect(() => resolveAsset('../../etc/passwd', r.exportDir, r.exportDir)).toThrow()
  })
})

describe('end to end', () => {
  it('writes an experience page with marker and copies assets', () => {
    const out = tmp()
    const res = runImport({ input: INPUT, out })
    const exp = res.files.find(f => f.includes(`${path.sep}experience${path.sep}`))!
    const { data, content } = matter(fs.readFileSync(exp, 'utf8'))
    expect(frontmatterSchema.safeParse(data).success).toBe(true)
    expect(content.trimStart().startsWith(GENERATED_MARKER)).toBe(true)
    expect(res.assets.length).toBeGreaterThan(0)
    for (const a of res.assets) expect(fs.existsSync(path.join(out, 'public/notion', a))).toBe(true)
  })
  it('splits experience into role files with required frontmatter and resolvable logos', () => {
    const out = tmp()
    const res = runImport({ input: INPUT, out })
    const roles = res.files.filter(f => f.includes(`${path.sep}experience${path.sep}`))
    const dates = (rootText().match(/^## \d{4}-\d{2}\s*[—–-]*\s*$/gm) ?? []).length
    expect(roles.length).toBe(dates)
    expect(roles.some(f => f.endsWith(`${path.sep}experience.md`))).toBe(false)
    for (const f of roles) {
      const { data, content } = matter(fs.readFileSync(f, 'utf8'))
      for (const k of ['from', 'to', 'company', 'position', 'logo']) expect(data[k], `${f} ${k}`).toBeTruthy()
      expect(fs.existsSync(path.join(out, 'public', data.logo as string))).toBe(true)
      expect(content).toContain('### Core Business')
    }
  })
  it('leaves no external images in generated content', () => {
    const out = tmp()
    const res = runImport({ input: INPUT, out })
    for (const f of res.files) expect(fs.readFileSync(f, 'utf8')).not.toMatch(/src="https?:\/\/|!\[[^\]]*\]\(https?:\/\//)
  })
})

const rootText = () => matter(fs.readFileSync(discoverRoot(INPUT).file, 'utf8')).content

describe('split + clean + projects', () => {
  it('splits by heading and skips the contact preamble', () => {
    const { chunks, skipped } = splitRoot(rootText())
    expect(chunks.map(c => c.type)).toEqual(['skills', 'certifications', 'experience', 'education'])
    expect(skipped[0]).toMatch(/preamble/)
    expect(chunks.map(c => c.body).join('\n')).not.toMatch(/mailto:|tel:|### Contact/)
  })
  it('emits education as its own page (distinct heading exists)', () => {
    expect(splitRoot(rootText()).chunks.some(c => c.type === 'education')).toBe(true)
  })
  it('clean normalises CRLF / trailing spaces / link ids only', () => {
    expect(clean('a  \r\n[x](Some%20Page%20c8bab2befcb843d18e0b0cf4f8d4879d.md)\n\n')).toBe('a\n[x](Some%20Page.md)\n')
    expect(clean('[r](https://a.b/c%20c8bab2befcb843d18e0b0cf4f8d4879d)')).toContain('c8bab2')
  })
  it('clean strips unchecked Notion project checklist, bare external image links, and labels raw URLs', () => {
    const raw = [
      '### Project Checklist:',
      '',
      '- [ ] I\'ve described the project\'s challenge & my approach',
      '- [ ] My writing speaks directly to the role that I\'m applying for',
      '- [ ] I\'ve clearly demonstrated the value I could bring to the company',
      '',
      '[https://images.unsplash.com/photo-123](https://images.unsplash.com/photo-123)',
      '[https://goo.gl/maps/abc123](https://goo.gl/maps/abc123)',
      '[https://docs.google.com/document/d/abc/edit](https://docs.google.com/document/d/abc/edit)',
    ].join('\n')
    const out = clean(raw)
    expect(out).not.toContain('Project Checklist')
    expect(out).not.toContain('images.unsplash.com')
    expect(out).toContain('[View on Google Maps](https://goo.gl/maps/abc123)')
    expect(out).toContain('[Open Google Document](https://docs.google.com/document/d/abc/edit)')
  })
  it('imports project pages, skips placeholder', () => {
    const out = tmp()
    const res = runImport({ input: INPUT, out })
    const projects = res.files.filter(f => f.includes(`${path.sep}project${path.sep}`))
    expect(projects.length).toBeGreaterThan(0)
    expect(res.skipped.some(s => /Project Title/.test(s))).toBe(true)
    expect(projects.every(f => !/project-title\.md$/.test(f))).toBe(true)
  })
  it('is stable across two runs', () => {
    const a = tmp()
    const b = tmp()
    const ra = runImport({ input: INPUT, out: a })
    const rb = runImport({ input: INPUT, out: b })
    expect(ra.files.map(f => path.relative(a, f))).toEqual(rb.files.map(f => path.relative(b, f)))
  })
})

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]).sort()
}

describe('idempotency, offline, schema, PII', () => {
  const a = tmp()
  const b = tmp()
  runImport({ input: INPUT, out: a })
  runImport({ input: INPUT, out: b })
  it('two runs give identical trees and bytes', () => {
    const fa = walk(a)
    const fb = walk(b)
    expect(fa.map(f => path.relative(a, f))).toEqual(fb.map(f => path.relative(b, f)))
    fa.forEach((f, i) => expect(fs.readFileSync(f).equals(fs.readFileSync(fb[i]!))).toBe(true))
  })
  it('importer sources use no network APIs', () => {
    const dir = path.resolve(__dirname, '../../importer')
    for (const f of fs.readdirSync(dir, { withFileTypes: true }).filter(entry => entry.isFile()).map(entry => entry.name)) {
      const code = fs.readFileSync(path.join(dir, f), 'utf8').split('\n')
        .filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n')
      expect(code, f).not.toMatch(/\bfetch\(|node:https?['"]|from ['"]https?['"]/)
    }
  })
  const md = () => walk(path.join(a, 'content')).filter(f => f.endsWith('.md'))
  it('every generated file is schema-valid and marked', () => {
    expect(md().length).toBeGreaterThan(3)
    for (const f of md()) {
      const { data, content } = matter(fs.readFileSync(f, 'utf8'))
      expect(frontmatterSchema.safeParse(data).success, f).toBe(true)
      expect(content.trimStart().startsWith(GENERATED_MARKER), f).toBe(true)
    }
  })
  it('contains no email or phone data', () => {
    for (const f of md()) {
      // Only the owner-committed allowlist values (email, LinkedIn) may appear (D-02/D-03).
      let t = fs.readFileSync(f, 'utf8')
      for (const e of allowlist) t = t.split(e.href).join(' ').split(e.value).join(' ')
      expect(t, f).not.toMatch(/[\w.+-]+@[a-z][\w-]*\.(?!(?:png|jpe?g|webp|gif|svg)\b)[a-z]{2,}/i) // '@2x.png' filenames are not emails
      expect(t, f).not.toMatch(/mailto:|tel:|\+49|\b0049\d/)
      expect(t, f).not.toMatch(/\(\+?\d{2}\)\s*-?\s*\d{3}/)
    }
  })
})
