import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import matter from 'gray-matter'
import { beforeAll, describe, expect, it } from 'vitest'
import { mergeProject, normTitle, parseHeaderLines } from '../../importer/merge'
import { runImport, type RunResult } from '../../importer/run'
import { frontmatterSchema } from '../../schemas/content-frontmatter'

const INPUT = path.resolve(__dirname, '../../../notion-export')

describe('normTitle', () => {
  it('ignores trailing space and case', () => {
    expect(normTitle('Apollo KPI Dashboard ')).toBe(normTitle('apollo kpi dashboard'))
  })
  it('NFD equals NFC', () => {
    expect(normTitle('Vo\u0308gele')).toBe(normTitle('Vögele'))
  })
})

describe('mergeProject / parseHeaderLines', () => {
  it('CSV overrides page header; empties never overwrite', () => {
    const a = mergeProject({ id: 'x', title: 'X' }, { 'URL': 'http://old', 'Tags': 'a, b' })
    const b = mergeProject(a, { 'URL ': 'http://new', 'Tags': '' })
    expect(b.url).toBe('http://new')
    expect(b.tags).toEqual(['a', 'b'])
  })
  it('captures known header lines, keeps unknown ones in the body', () => {
    const { fields, rest } = parseHeaderLines('\nTags: a, b\nFunny Moment: lol\nMilestone: m\n\nBody text\n')
    expect(fields).toEqual({ Tags: 'a, b', Milestone: 'm' })
    expect(rest).toContain('Funny Moment: lol')
    expect(rest).toContain('Body text')
    expect(rest).not.toContain('Tags:')
  })
})

describe('runImport CSV merge (real export)', () => {
  let out = ''
  let res: RunResult
  const page = (id: string) => matter(fs.readFileSync(path.join(out, 'content/en/project', `${id}.md`), 'utf8'))
  beforeAll(() => {
    out = fs.mkdtempSync(path.join(os.tmpdir(), 'merge-'))
    res = runImport({ input: INPUT, out })
  })
  it('personal projects get link; company projects get tag arrays', () => {
    expect(page('medium-article-about-microservices-with-aws-lambda').data.link).toMatch(/^https:\/\/medium\.com/)
    expect(Array.isArray(page('apollo-kpi-dashboard').data.tags)).toBe(true)
    expect(page('riddle-rush').data.tags).toContain('Nuxt.js')
    expect(page('tutorialtranslator-net').data.tags).toEqual(['B2B'])
  })
  it('every CSV row is matched or listed (sorted)', () => {
    expect(res.unmatchedCsvRows).toEqual([...res.unmatchedCsvRows].sort())
    for (const f of fs.readdirSync(path.join(out, 'content/en/project'))) {
      expect(frontmatterSchema.safeParse(page(f.replace(/\.md$/, '')).data).success).toBe(true)
    }
  })
  it('header lines moved to frontmatter are gone from bodies', () => {
    expect(page('apollo-kpi-dashboard').content).not.toMatch(/^Project Description:/m)
  })
})
