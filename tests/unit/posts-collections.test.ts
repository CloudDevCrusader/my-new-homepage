import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { CONTENT_TYPES } from '../../schemas/content-frontmatter'
import { resetGenerated } from '../../importer/write'

const ROOT = path.resolve(import.meta.dirname, '../..')
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8')

describe('Phase 12 posts collections isolation', () => {
  it('defines posts_en/posts_de from the shared post schema without changing CONTENT_TYPES', () => {
    const config = read('content.config.ts')
    expect(config).toContain('from \'./schemas/post\'')
    expect(config).toContain('postFrontmatterSchema')
    expect(config).toContain('`posts_${locale}`')
    expect(config).toContain('`${locale}/posts/*.md`')
    expect(config).toContain('...postsCollections')
    expect([...CONTENT_TYPES]).toEqual([
      'experience',
      'education',
      'skills',
      'certifications',
      'project',
      'profile',
    ])
    expect(CONTENT_TYPES).not.toContain('posts')
  })

  it('keeps posts inside importedExcludes while preserving literal collection exclusions', () => {
    const config = read('content.config.ts')
    expect(config).toContain('`${locale}/posts/**`')
    for (const locale of ['en', 'de'])
      expect(config).toContain(`exclude: [...importedExcludes('${locale}')]`)
  })

  it('only resets the six importer-owned CONTENT_TYPES directories', () => {
    const run = read('importer/run.ts')
    const write = read('importer/write.ts')
    expect(run).toContain('resetGenerated(opts.out, \'en\', CONTENT_TYPES)')
    expect(run).toContain('resetGenerated(opts.out, \'de\', CONTENT_TYPES)')
    expect(write).toContain('for (const t of types)')
    expect(write).not.toContain('posts')
  })

  it('proves resetGenerated leaves hand-authored posts untouched', () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'phase12-posts-'))
    try {
      const postsDir = path.join(out, 'content/en/posts')
      const projectDir = path.join(out, 'content/en/project')
      fs.mkdirSync(postsDir, { recursive: true })
      fs.mkdirSync(projectDir, { recursive: true })
      fs.writeFileSync(path.join(postsDir, 'keep.md'), '# keep')
      fs.writeFileSync(path.join(projectDir, 'remove.md'), '# remove')

      resetGenerated(out, 'en', CONTENT_TYPES)

      expect(fs.existsSync(path.join(postsDir, 'keep.md'))).toBe(true)
      expect(fs.existsSync(projectDir)).toBe(false)
    }
    finally {
      fs.rmSync(out, { recursive: true, force: true })
    }
  })
})
