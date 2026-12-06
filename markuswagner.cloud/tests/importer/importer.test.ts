import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import matter from 'gray-matter'
import { describe, expect, it } from 'vitest'
import { frontmatterSchema } from '../../schemas/content-frontmatter'
import { discoverRoot } from '../../importer/discover'
import { resolveAsset, slug } from '../../importer/slug'
import { runImport } from '../../importer/run'
import { GENERATED_MARKER } from '../../importer/write'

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

describe('tracer', () => {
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
})
