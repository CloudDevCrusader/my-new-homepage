import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import matter from 'gray-matter'
import { describe, expect, it } from 'vitest'
import { formatReport } from '../../importer/report'
import { runImport } from '../../importer/run'

const INPUT = path.resolve(__dirname, '../../../notion-export')

function tmpCopy(): { input: string, out: string } {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'integrity-'))
  const input = path.join(base, 'export')
  fs.cpSync(INPUT, input, { recursive: true })
  return { input, out: path.join(base, 'out') }
}

function firstProject(input: string): string {
  const dir = fs.readdirSync(input).find(e => e.normalize('NFC').endsWith('Portfolio') && fs.statSync(path.join(input, e)).isDirectory())!
  const cp = path.join(input, dir, 'Company Projects')
  const f = fs.readdirSync(cp).sort().find(e => e.endsWith('.md'))!
  return path.join(cp, f)
}

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])
}

describe('Images header and /notion/ URL existence (D-07)', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'integrity-img-'))
  runImport({ input: INPUT, out })
  it('Brother Truck Showcase images are sanitised /notion/ URLs and copied', () => {
    const { data } = matter(fs.readFileSync(path.join(out, 'content/en/project/brother-truck-showcase.md'), 'utf8'))
    expect(data.images).toHaveLength(2)
    for (const u of data.images as string[]) {
      expect(u).toMatch(/^\/notion\/[^\s]+$/)
      expect(fs.existsSync(path.join(out, 'public', u))).toBe(true)
    }
  })
  it('missing Images ref throws', () => {
    const t = tmpCopy()
    const f = firstProject(t.input)
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/^(# .+\n)/m, '$1\nImages: nope/missing.jpg\n'))
    expect(() => runImport(t)).toThrow(/unresolved Images ref nope\/missing\.jpg/)
  })
  it('every /notion/ URL in generated markdown exists under public/notion', () => {
    const files = walk(path.join(out, 'content/en')).filter(f => f.endsWith('.md'))
    let count = 0
    for (const f of files) {
      for (const m of fs.readFileSync(f, 'utf8').matchAll(/\/notion\/[^\s)"'<>,]+/g)) {
        count++
        expect(fs.existsSync(path.join(out, 'public', m[0])), `${f}: ${m[0]}`).toBe(true)
      }
    }
    expect(count).toBeGreaterThan(0)
  })
})

describe('integrity (D-07)', () => {
  it('broken internal link throws naming page and ref', () => {
    const { input, out } = tmpCopy()
    const f = firstProject(input)
    fs.appendFileSync(f, '\n\n[bad](Nope%20Page%200123456789abcdef0123456789abcdef.md)\n')
    expect(() => runImport({ input, out })).toThrow(/unresolved internal link Nope%20Page/)
  })
  it('broken image throws', () => {
    const { input, out } = tmpCopy()
    fs.appendFileSync(firstProject(input), '\n\n![x](missing/img.png)\n')
    expect(() => runImport({ input, out })).toThrow(/missing\/img\.png/)
  })
  it('external, mailto, tel, anchor links are not checked', () => {
    const { input, out } = tmpCopy()
    fs.appendFileSync(firstProject(input), '\n\n[a](https://example.com) [b](mailto:x@y.z) [c](tel:1) [d](#x) [e](/abs)\n')
    expect(() => runImport({ input, out })).not.toThrow()
  })
  it('real export imports', () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'integrity-real-'))
    expect(() => runImport({ input: INPUT, out })).not.toThrow()
  })
})

describe('import report (D-08)', () => {
  const run = () => runImport({ input: INPUT, out: fs.mkdtempSync(path.join(os.tmpdir(), 'integrity-rep-')) })
  it('lists placeholders and the Projects CSV orphan', () => {
    const lines = formatReport(run())
    expect(lines.some(l => /^dropped placeholder-page: Project Title/.test(l))).toBe(true)
    expect(lines.some(l => /^dropped placeholder-page: Untitled/.test(l))).toBe(true)
    expect(lines.some(l => /^dropped orphan-csv: Projects\b/.test(l))).toBe(true)
    expect(lines.at(-1)).toBe('integrity: ok')
  })
  it('is deterministic and path-free', () => {
    const a = formatReport(run())
    expect(formatReport(run())).toEqual(a)
    for (const l of a) {
      expect(l).not.toContain(os.tmpdir())
      expect(l).not.toMatch(/\/Users\/|notion-export\//)
      expect(l).not.toMatch(/[0-9a-f]{32}/)
    }
  })
})
