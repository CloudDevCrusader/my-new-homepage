// Phase 4 gap closure: SECT-04 / SECT-05 (D-03).
// The /works vs /writing split is only as correct as the imported `kind` on each
// project record. This test derives the expected split independently from the
// Notion export directory names (not from importer/discover.ts) and then checks
// the generated records match it, so a kind/merge regression fails loudly.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import matter from 'gray-matter'
import { describe, expect, it } from 'vitest'
import { runImport } from '../../importer/run'

const INPUT = path.resolve(__dirname, '../../../notion-export')
const PLACEHOLDERS = new Set(['project title', 'untitled'])
const KIND_DIRS: Array<{ dir: string, kind: 'company' | 'personal' }> = [
  { dir: 'Company Projects', kind: 'company' },
  { dir: 'Personal Projects and Articles', kind: 'personal' },
]

interface SourceProject { title: string, kind: 'company' | 'personal' }

function portfolioDir(): string {
  const dir = fs.readdirSync(INPUT).find(e =>
    /portfolio$/i.test(e.normalize('NFC')) && fs.statSync(path.join(INPUT, e)).isDirectory())
  if (!dir) throw new Error('portfolio dir not found')
  return path.join(INPUT, dir)
}

/** Expected project titles and kinds, read straight from the export layout. */
function expectedProjects(): SourceProject[] {
  const base = portfolioDir()
  const out: SourceProject[] = []
  for (const { dir, kind } of KIND_DIRS) {
    for (const file of fs.readdirSync(path.join(base, dir)).sort()) {
      if (!file.endsWith('.md')) continue
      const { content } = matter(fs.readFileSync(path.join(base, dir, file), 'utf8'))
      const title = /^# (.+?)\s*$/m.exec(content)?.[1]?.trim()
      if (!title || PLACEHOLDERS.has(title.toLowerCase())) continue
      out.push({ title, kind })
    }
  }
  return out
}

interface GeneratedProject { file: string, title: string, kind?: string, id: string, images: string[] }

function generatedProjects(out: string): GeneratedProject[] {
  const dir = path.join(out, 'content/en/project')
  return fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort().map((file) => {
    const { data } = matter(fs.readFileSync(path.join(dir, file), 'utf8'))
    return {
      file,
      id: String(data.id),
      title: String(data.title),
      kind: data.kind as string | undefined,
      images: (data.images as string[] | undefined) ?? [],
    }
  })
}

describe('project kind split maps to /works (company) and /writing (personal) (SECT-04, SECT-05)', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'phase4-projects-'))
  const run = () => {
    runImport({ input: INPUT, out })
    return generatedProjects(out)
  }
  const source = expectedProjects()

  it('has at least one source project in each kind to split', () => {
    expect(source.filter(p => p.kind === 'company').length).toBeGreaterThan(0)
    expect(source.filter(p => p.kind === 'personal').length).toBeGreaterThan(0)
  })

  it('emits exactly one record per non-placeholder source page', () => {
    const projects = run()
    expect(projects).toHaveLength(source.length)
    expect(projects.map(p => p.title).sort()).toEqual(source.map(p => p.title).sort())
  })

  it('assigns company vs personal from the source database, not by accident', () => {
    const projects = run()
    const kindByTitle = new Map(source.map(p => [p.title, p.kind]))
    for (const project of projects) {
      expect(kindByTitle.get(project.title), `missing source title: ${project.title}`).toBeDefined()
      expect(project.kind, `${project.file} kind`).toBe(kindByTitle.get(project.title))
    }
    expect(new Set(projects.map(p => p.kind))).toEqual(new Set(['company', 'personal']))
  })

  it('never emits placeholder pages under /works or /writing', () => {
    const projects = run()
    for (const project of projects) {
      expect(PLACEHOLDERS.has(project.title.toLowerCase()), project.file).toBe(false)
    }
  })

  it('uses unique, URL-safe slugs as the /works and /writing path segment', () => {
    const projects = run()
    expect(new Set(projects.map(p => p.id)).size).toBe(projects.length)
    for (const project of projects) expect(project.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  })

  it('only exposes /notion/ gallery images that exist on disk (D-07)', () => {
    const projects = run()
    let imageCount = 0
    for (const project of projects) {
      for (const src of project.images) {
        imageCount++
        expect(src, project.file).toMatch(/^\/notion\/\S+$/)
        expect(fs.existsSync(path.join(out, 'public', src)), `${project.file}: ${src}`).toBe(true)
      }
    }
    expect(imageCount).toBeGreaterThan(0)
  })
})
