import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

import { writeCorpusManifest, type PageOut } from '../../importer/corpus'
import {
  CORPUS_SIZE_BYTES,
  KNOWN_ROUTE_PATHS,
  KNOWN_ROUTES,
  PORTFOLIO_CORPUS_MD,
  CORPUS_SIZE_KB,
} from '../../server/assistant/corpus.generated'

const root = resolve(__dirname, '../..')

function contentEntries(locale: 'en' | 'de'): number {
  const types = ['certifications', 'education', 'experience', 'profile', 'project', 'skills']
  let count = 0
  for (const type of types) {
    try {
      count += readdirSync(resolve(root, 'content', locale, type)).filter(f => f.endsWith('.md')).length
    }
    catch {
      // missing type dir
    }
  }
  return count
}

const samplePages: PageOut[] = [
  {
    type: 'experience',
    data: {
      id: 'dtad-gmbh-2023-11',
      title: 'Full Stack Cloud-Developer — DTAD GmbH',
      from: '2023-11',
      to: '2025-06',
    },
    body: '### Core Business\n\nOwn Product.',
  },
  {
    type: 'project',
    data: { id: 'apollo-kpi-dashboard', title: 'Apollo KPI Dashboard' },
    body: 'Management Tool collecting store KPIs.',
  },
]

describe('assistant corpus budget and coverage', () => {
  it('stays under the 40 KB green budget', () => {
    expect(CORPUS_SIZE_BYTES).toBeGreaterThan(0)
    expect(CORPUS_SIZE_BYTES).toBeLessThan(40 * 1024)
    expect(CORPUS_SIZE_KB).toBeLessThan(40)
  })

  it('covers every imported page path plus static contact route for both locales', () => {
    expect(KNOWN_ROUTES.en).toHaveLength(contentEntries('en') + 1)
    // DE pages without an override are served through the EN fallback, so the
    // DE allowlist must mirror the EN route set exactly.
    expect(KNOWN_ROUTES.de).toHaveLength(KNOWN_ROUTES.en.length)
    expect(KNOWN_ROUTE_PATHS.en.has('/en/contact')).toBe(true)
    expect(KNOWN_ROUTE_PATHS.de.has('/de/contact')).toBe(true)

    for (const route of KNOWN_ROUTES.en) {
      expect(KNOWN_ROUTE_PATHS.en.has(route.path)).toBe(true)
      expect(route.path).toMatch(/^\/en\/(contact|cv|experience|works|writing)/)
      const dePath = `/de${route.path.slice(3)}`
      expect(KNOWN_ROUTE_PATHS.de.has(dePath), `missing DE counterpart: ${dePath}`).toBe(true)
    }
  })

  it('preserves indented Markdown sub-bullets in PORTFOLIO_CORPUS_MD without phone-regex corruption', () => {
    expect(PORTFOLIO_CORPUS_MD).not.toContain('E2E TestsCypress')
    expect(PORTFOLIO_CORPUS_MD).not.toContain('Unit Testsmocha')
    expect(PORTFOLIO_CORPUS_MD).toContain('- Cypress')
  })

  it('surfaces experience date ranges for timeline questions', () => {
    expect(PORTFOLIO_CORPUS_MD).toContain('2023-11 - 2025-06')
    expect(PORTFOLIO_CORPUS_MD).toContain('2018-09 - 2023-03')
  })
})

describe('corpus regeneration determinism', () => {
  it('produces byte-identical output for identical input', () => {
    const dirs = [mkdtempSync(`${tmpdir()}/corpus-a-`), mkdtempSync(`${tmpdir()}/corpus-b-`)]
    try {
      writeCorpusManifest(dirs[0], samplePages, samplePages)
      writeCorpusManifest(dirs[1], samplePages, samplePages)

      const a = readFileSync(resolve(dirs[0], 'server/assistant/corpus.generated.ts'), 'utf8')
      const b = readFileSync(resolve(dirs[1], 'server/assistant/corpus.generated.ts'), 'utf8')

      expect(a).toBe(b)
      expect(a).toContain('2023-11 - 2025-06')
      expect(a).toContain('export const KNOWN_ROUTE_PATHS')
    }
    finally {
      for (const d of dirs) rmSync(d, { recursive: true, force: true })
    }
  })
})
