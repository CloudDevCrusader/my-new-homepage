import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

import { KNOWN_ROUTE_PATHS } from '../../server/assistant/corpus.generated'

const root = resolve(__dirname, '../..')
const read = (p: string) => readFileSync(resolve(root, p), 'utf8')

const llmsTxt = read('public/llms.txt')
const llmsFull = read('public/llms-full.txt')

function linkPaths(md: string): string[] {
  return [...md.matchAll(/]\(([^)\s]+)\)/g)]
    .map(m => m[1])
    .map((u) => {
      if (u.startsWith('/')) return u.split(/[?#]/, 1)[0] ?? u
      try {
        return new URL(u).pathname
      }
      catch {
        return null
      }
    })
    .filter((p): p is string => !!p?.startsWith('/'))
}

describe('public/llms.txt (llmstxt.org)', () => {
  it('has the required structure', () => {
    expect(llmsTxt.startsWith('# Markus Wagner')).toBe(true)
    expect(llmsTxt).toMatch(/^> /m)
    expect(llmsTxt).toMatch(/^## /m)
    expect(llmsTxt).toMatch(/^- \[.+\]\(.+\):?/m)
    expect(llmsTxt).toContain('## Optional')
    expect(llmsTxt).toContain('/llms-full.txt')
  })

  it('links only to allowlisted routes for the matching locale', () => {
    // Locale roots (/en, /de) are valid links but not corpus routes.
    const paths = linkPaths(llmsTxt).filter(p => p !== '/llms-full.txt' && p !== '/en' && p !== '/de')
    expect(paths.length).toBeGreaterThan(10)

    for (const p of paths) {
      const locale = p === '/en' || p === '/de' ? (p === '/de' ? 'de' : 'en') : p.startsWith('/de/') ? 'de' : 'en'
      expect(KNOWN_ROUTE_PATHS[locale].has(p), `not allowlisted: ${p}`).toBe(true)
    }
  })

  it('references the full corpus under Optional', () => {
    const optional = llmsTxt.slice(llmsTxt.indexOf('## Optional'))
    expect(optional).toContain('/llms-full.txt')
  })
})

describe('public/llms-full.txt hygiene', () => {
  it('contains no PII or template residue', () => {
    expect(llmsFull).not.toMatch(/tel:/i)
    expect(llmsFull).not.toMatch(/mailto:(?!jobsearch@markuswagner\.cloud)/i)
    expect(llmsFull).not.toMatch(/(\+49|0049)[\s/-]?\d{5,}/)
    expect(llmsFull).not.toMatch(/\b\d{10,}\b/)
    expect(llmsFull).not.toContain('Google Hardware team')
    expect(llmsFull).not.toContain('store.google.com')
    expect(llmsFull).not.toMatch(/^#{1,3}\s+(Untitled|Project Title)\s*$/m)
    expect(llmsFull).not.toMatch(/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/)
  })

  it('keeps the allowlisted contact', () => {
    expect(llmsFull).toContain('jobsearch@markuswagner.cloud')
  })
})
