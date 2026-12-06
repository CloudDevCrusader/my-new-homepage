import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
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
