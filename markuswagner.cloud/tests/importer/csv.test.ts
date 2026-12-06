import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseCsv } from '../../importer/csv'
import { discoverCsvs, discoverRoot } from '../../importer/discover'

const INPUT = path.resolve(__dirname, '../../../notion-export')

describe('parseCsv', () => {
  it('strips BOM and trims headers', () => {
    const rows = parseCsv('\uFEFFName,URL \r\nA,http://x\r\n')
    expect(Object.keys(rows[0]!)).toEqual(['Name', 'URL'])
    expect(rows[0]!.URL).toBe('http://x')
  })
  it('round-trips quoted multiline, commas and doubled quotes', () => {
    const rows = parseCsv('Name,Note\n"A","line1\nline2, with ""q"""\n\n')
    expect(rows).toEqual([{ Name: 'A', Note: 'line1\nline2, with "q"' }])
  })
  it('throws on unterminated quote', () => {
    expect(() => parseCsv('a,b\n"x,y')).toThrow(/Unterminated/)
  })
  it('parses the real Company _all.csv', () => {
    const { assetDir } = discoverRoot(INPUT)
    const company = discoverCsvs(assetDir).all.find(c => c.kind === 'company')!
    const rows = parseCsv(fs.readFileSync(company.file, 'utf8'))
    expect(rows).toHaveLength(8)
    expect(Object.keys(rows[0]!)[0]).toBe('Name')
    const apollo = rows.find(r => r.Name.trim() === 'Apollo KPI Dashboard')!
    expect(apollo.URL).toMatch(/^https?:\/\//)
  })
})
