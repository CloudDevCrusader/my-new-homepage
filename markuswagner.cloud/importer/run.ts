// Importer orchestration (offline: node:fs/path only plus gray-matter).
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { rewriteAssets, type AssetCtx } from './assets'
import { clean } from './clean'
import { discoverProjects, discoverRoot } from './discover'
import { slug, stripNotionId } from './slug'
import { splitRoot } from './split'
import { CONTENT_TYPES } from '../schemas/content-frontmatter'
import { copyAsset, resetGenerated, writePage } from './write'

export interface RunOptions { input: string, out: string }
export interface RunResult { files: string[], assets: string[], skipped: string[] }

const PLACEHOLDER_TITLES = new Set(['project title', 'untitled'])

export function runImport(opts: RunOptions): RunResult {
  const root = discoverRoot(opts.input)
  const ctx: AssetCtx = {
    exportDir: root.exportDir,
    assetDirName: path.basename(root.assetDir),
    assets: new Map(),
  }
  const pages: Array<Parameters<typeof writePage>[2]> = []

  // D-07/D-09: heading-based split of the root page.
  const { chunks, skipped } = splitRoot(matter(fs.readFileSync(root.file, 'utf8')).content)
  for (const c of chunks) {
    pages.push({
      type: c.type,
      data: { id: c.id, title: c.title, type: c.type, order: c.order },
      body: clean(rewriteAssets(c.body, root.exportDir, ctx)),
    })
  }

  // Notion subpages as project pages; CSVs are ignored (Phase 3).
  const usedIds = new Set<string>()
  let order = 0
  for (const p of discoverProjects(root.assetDir)) {
    const parsed = matter(fs.readFileSync(p.file, 'utf8'))
    const h1 = /^# (.+?)\s*$/m.exec(parsed.content)
    const title = (h1?.[1] ?? stripNotionId(path.basename(p.file, '.md'))).trim()
    if (PLACEHOLDER_TITLES.has(title.toLowerCase())) {
      skipped.push(`${title} (placeholder project page, ${path.basename(path.dirname(p.file))})`)
      continue
    }
    const id = slug(title)
    if (usedIds.has(id)) throw new Error(`Duplicate project id ${id}`)
    usedIds.add(id)
    const withoutH1 = parsed.content.replace(/^# .+\n?/m, '')
    pages.push({
      type: 'project',
      data: { id, title, type: 'project', kind: p.kind, order: order++ },
      body: clean(rewriteAssets(withoutH1, path.dirname(p.file), ctx)),
    })
  }

  resetGenerated(opts.out, 'en', CONTENT_TYPES)
  const files = pages.map(pg => writePage(opts.out, 'en', pg))
  for (const [dest, src] of [...ctx.assets].sort()) copyAsset(opts.out, dest, src)
  return { files, assets: [...ctx.assets.keys()].sort(), skipped }
}
