import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import matter from 'gray-matter'
import { describe, expect, it } from 'vitest'
import { loadOverrides, mergeOverride } from '../../importer/overrides'
import { runImport } from '../../importer/run'
import type { PageOut } from '../../importer/write'

function tempDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'overrides-'))
}

describe('DE overrides', () => {
  it('merges fields, pins identity, and handles empty or non-empty bodies', () => {
    const en: PageOut = { type: 'project', data: { id: 'one', title: 'EN', type: 'project', order: 1 }, body: 'English body' }
    expect(mergeOverride(en, { data: { id: 'other', type: 'wrong', title: 'DE' }, body: '   ' })).toEqual({
      type: 'project',
      data: { id: 'one', title: 'DE', type: 'project', order: 1 },
      body: 'English body',
    })
    expect(mergeOverride(en, { data: {}, body: 'German body' }).body).toBe('German body')
  })

  it('loads known types and rejects unknown type directories', () => {
    const root = tempDir()
    fs.mkdirSync(path.join(root, 'project'), { recursive: true })
    fs.writeFileSync(path.join(root, 'project', 'one.md'), '---\ntitle: DE\n---\nBody')
    expect(loadOverrides(root).get('project')?.get('one')).toMatchObject({ data: { title: 'DE' }, body: 'Body' })
    fs.mkdirSync(path.join(root, 'unknown'))
    expect(() => loadOverrides(root)).toThrow('Unknown DE override type "unknown"')
  })

  it('fails for an override with no matching EN record', () => {
    const root = tempDir()
    fs.mkdirSync(path.join(root, 'project'), { recursive: true })
    fs.writeFileSync(path.join(root, 'project', 'missing.md'), '---\ntitle: DE\n---\n')
    expect(() => runImport({
      input: path.resolve(__dirname, '../../../notion-export'),
      out: tempDir(),
      overridesDir: root,
    })).toThrow('DE override "project/missing" has no matching EN record')
  })

  it('reports every EN record without an override', () => {
    const root = tempDir()
    fs.mkdirSync(path.join(root, 'profile'), { recursive: true })
    fs.writeFileSync(path.join(root, 'profile', 'profile.md'), '---\ntitle: Profil\n---\n')
    const result = runImport({
      input: path.resolve(__dirname, '../../../notion-export'),
      out: tempDir(),
      overridesDir: root,
    })
    expect(result.fallbacks.length).toBe(result.pageCount - 1)
    expect(result.fallbacks).toEqual([...result.fallbacks].sort((a, b) => a.type.localeCompare(b.type) || a.id.localeCompare(b.id)))
    const de = matter(fs.readFileSync(path.join(result.files.find(f => f.includes('/content/de/profile/profile.md'))!), 'utf8'))
    expect(de.data.title).toBe('Profil')
  })
})
