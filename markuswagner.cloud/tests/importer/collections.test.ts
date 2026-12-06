import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CONTENT_TYPES, LOCALES } from '../../schemas/content-frontmatter'

const root = resolve(__dirname, '../..')
const config = readFileSync(resolve(root, 'content.config.ts'), 'utf8')
const importer = readFileSync(resolve(root, 'importer/write.ts'), 'utf8')
  + readFileSync(resolve(root, 'importer/run.ts'), 'utf8')

describe('content.config.ts collections', () => {
  it('imports the shared schema module, as does the importer', () => {
    expect(config).toContain('./schemas/content-frontmatter')
    expect(importer).toMatch(/schemas\/content-frontmatter/)
  })

  it('generates a <type>_<locale> collection per type and locale from one loop', () => {
    expect(config).toContain('LOCALES.flatMap')
    expect(config).toContain('CONTENT_TYPES.map')
    expect(config).toContain('`${type}_${locale}`')
    expect(config).toContain('...importedCollections')
    expect(LOCALES.length * CONTENT_TYPES.length).toBeGreaterThan(0)
  })

  it('uses a /${type} collection prefix and no /imported prefix (D-04)', () => {
    expect(config).toContain('prefix: `/${type}`')
    expect(config).not.toContain('/imported')
  })

  it('excludes imported dirs from content_en/content_de and keeps the articles exclude', () => {
    expect(config).toContain('`${locale}/${type}/**`')
    for (const l of LOCALES) {
      expect(config).toContain(`exclude: ['${l}/articles/*.md', ...importedExcludes('${l}')]`)
    }
  })
})
