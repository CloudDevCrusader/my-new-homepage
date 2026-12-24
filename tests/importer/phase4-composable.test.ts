// Phase 4 gap closure: D-08 + the /works vs /writing route selection (SECT-04/05).
// useImported.ts cannot be imported directly under plain Vitest because it uses
// Nuxt's `~~/` alias. Bundle it with esbuild (same source, specifier rewritten)
// and drive it with a mocked `queryCollection` to assert the real branch logic:
// kind filtering, EN fallback for empty DE collections, 404 (null) on kind
// mismatch, and the allow-listed collection names from T-04-04.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { buildSync } from 'esbuild'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const ROOT = path.resolve(__dirname, '../..')
const SOURCE = path.join(ROOT, 'app/composables/useImported.ts')

interface Row { path: string, title: string, kind?: string, order?: number }
interface ImportedModule {
  queryImportedList: (type: string, locale: string) => Promise<Row[]>
  queryImportedProjects: (locale: string, kind: 'company' | 'personal') => Promise<Row[]>
  queryImportedProjectsWithSource: (locale: string, kind: 'company' | 'personal') => Promise<{ rows: Row[], hasFallback: boolean }>
  queryImportedProject: (locale: string, slug: string, kind: 'company' | 'personal') => Promise<Row | null>
}

const PROJECT_EN: Row[] = [
  { path: '/project/aws-success-story-scalenc', title: 'AWS', kind: 'company', order: 0 },
  { path: '/project/apollo-kpi-dashboard', title: 'Apollo', kind: 'company', order: 1 },
  { path: '/project/riddle-rush', title: 'Riddle', kind: 'personal', order: 9 },
]
const EXPERIENCE_EN: Row[] = [
  { path: '/experience/dtad-gmbh-2023-11', title: 'DTAD', order: 2 },
  { path: '/experience/wirl-ingenieure-co-ko-kg-2025-07', title: 'Wirl', order: 0 },
]

const calls: string[] = []
const tables: Record<string, Row[]> = {
  project_en: PROJECT_EN,
  project_de: [],
  experience_en: EXPERIENCE_EN,
  experience_de: [],
}

function fakeQueryCollection(name: string) {
  calls.push(name)
  const rows = tables[name] ?? []
  return {
    // The composable sorts by `order` in JS (the generated collection type does
    // not expose custom columns), so the mock returns rows unsorted.
    all: async () => [...rows],
    path: (p: string) => ({ first: async () => rows.find(r => r.path === p) ?? null }),
  }
}

let mod: ImportedModule

beforeAll(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phase4-composable-'))
  const source = fs.readFileSync(SOURCE, 'utf8')
    .replaceAll('\'~~/schemas/content-frontmatter\'', '\'./schemas/content-frontmatter.ts\'')
  const result = buildSync({
    stdin: { contents: source, resolveDir: ROOT, sourcefile: 'useImported.ts', loader: 'ts' },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    logLevel: 'silent',
  })
  const file = path.join(dir, 'useImported.mjs')
  fs.writeFileSync(file, result.outputFiles[0]!.text)
  Object.assign(globalThis, { queryCollection: fakeQueryCollection })
  mod = await import(pathToFileURL(file).href) as unknown as ImportedModule
})

afterAll(() => {
  delete (globalThis as Record<string, unknown>).queryCollection
})

describe('home featured projects / list split by kind (SECT-04, SECT-05, D-03)', () => {
  it('returns only company projects for /works', async () => {
    calls.length = 0
    const rows = await mod.queryImportedProjects('en', 'company')
    expect(rows.map(r => r.title)).toEqual(['AWS', 'Apollo'])
  })

  it('returns only personal projects for /writing', async () => {
    calls.length = 0
    const rows = await mod.queryImportedProjects('en', 'personal')
    expect(rows.map(r => r.title)).toEqual(['Riddle'])
  })
})

describe('timeline ordering (SECT-03)', () => {
  it('sorts experience rows by order ASC in JS, which is newest-first for imports', async () => {
    calls.length = 0
    const rows = await mod.queryImportedList('experience', 'en')
    expect(rows.map(r => r.order)).toEqual([0, 2])
  })
})

describe('detail lookup and 404 contract (T-04-04, SECT-04/05)', () => {
  it('finds a company project by path', async () => {
    calls.length = 0
    const page = await mod.queryImportedProject('en', 'apollo-kpi-dashboard', 'company')
    expect(page?.title).toBe('Apollo')
  })

  it('returns null when a personal project is requested under /works', async () => {
    calls.length = 0
    expect(await mod.queryImportedProject('en', 'riddle-rush', 'company')).toBeNull()
  })

  it('returns null when a company project is requested under /writing', async () => {
    calls.length = 0
    expect(await mod.queryImportedProject('en', 'apollo-kpi-dashboard', 'personal')).toBeNull()
  })

  it('returns null for a missing slug (pages turn this into a 404)', async () => {
    calls.length = 0
    expect(await mod.queryImportedProject('en', 'does-not-exist', 'company')).toBeNull()
  })
})

describe('DE falls back to EN data (D-08)', () => {
  it('falls back to EN company projects when project_de is empty', async () => {
    calls.length = 0
    const rows = await mod.queryImportedProjects('de', 'company')
    expect(rows.map(r => r.title)).toEqual(['AWS', 'Apollo'])
    expect(calls).toEqual(['project_de', 'project_en'])
  })

  it('falls back to EN experience when experience_de is empty', async () => {
    calls.length = 0
    const rows = await mod.queryImportedList('experience', 'de')
    expect(rows.map(r => r.title)).toEqual(['Wirl', 'DTAD'])
    expect(calls).toEqual(['experience_de', 'experience_en'])
  })

  it('falls back to the EN project detail page for a DE route', async () => {
    calls.length = 0
    const page = await mod.queryImportedProject('de', 'apollo-kpi-dashboard', 'company')
    expect(page?.title).toBe('Apollo')
  })

  it('returns an empty list when neither locale has data', async () => {
    calls.length = 0
    expect(await mod.queryImportedList('skills', 'de')).toEqual([])
  })

  it('scopes hasFallback in queryImportedProjectsWithSource strictly to the requested project kind', async () => {
    const previousDe = tables.project_de
    try {
      // Translate all company projects to DE, leaving the personal project untranslated.
      tables.project_de = [
        { path: '/project/aws-success-story-scalenc', title: 'AWS DE', kind: 'company', order: 0 },
        { path: '/project/apollo-kpi-dashboard', title: 'Apollo DE', kind: 'company', order: 1 },
      ]
      const company = await mod.queryImportedProjectsWithSource('de', 'company')
      const personal = await mod.queryImportedProjectsWithSource('de', 'personal')

      expect(company.rows.map(r => r.title)).toEqual(['AWS DE', 'Apollo DE'])
      expect(company.hasFallback).toBe(false)
      expect(personal.rows.map(r => r.title)).toEqual(['Riddle'])
      expect(personal.hasFallback).toBe(true)
    }
    finally {
      tables.project_de = previousDe
    }
  })
})

describe('collection names come from the allowlist, never the route param (T-04-04)', () => {
  it('coerces an unknown locale to en', async () => {
    calls.length = 0
    const rows = await mod.queryImportedList('experience', 'fr')
    expect(rows.map(r => r.title)).toEqual(['Wirl', 'DTAD'])
    expect(calls).toEqual(['experience_en'])
  })

  it('coerces an unknown type to the project collection', async () => {
    calls.length = 0
    const rows = await mod.queryImportedList('bogus' as never, 'en')
    expect(rows.map(r => r.title)).toEqual(['AWS', 'Apollo', 'Riddle'])
    expect(calls).toEqual(['project_en'])
  })
})
