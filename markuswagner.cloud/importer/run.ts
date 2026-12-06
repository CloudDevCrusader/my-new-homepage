// Importer orchestration (offline: node:fs/path only plus gray-matter).
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { rewriteAssets, type AssetCtx } from './assets'
import { discoverRoot } from './discover'
import { slug } from './slug'
import { copyAsset, resetGenerated, writePage } from './write'

export interface RunOptions { input: string, out: string }
export interface RunResult { files: string[], assets: string[], skipped: string[] }

// TRACER (Task 1): whole "My personal experience" H1 chunk as ONE page.
function extractExperience(text: string): string {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const start = lines.findIndex(l => /^# My personal experience\s*$/.test(l))
  if (start < 0) throw new Error('Experience heading not found')
  let end = lines.findIndex((l, i) => i > start && /^# /.test(l))
  if (end < 0) end = lines.length
  return lines.slice(start + 1, end).join('\n')
}

export function runImport(opts: RunOptions): RunResult {
  const root = discoverRoot(opts.input)
  const ctx: AssetCtx = {
    exportDir: root.exportDir,
    assetDirName: path.basename(root.assetDir),
    assets: new Map(),
  }
  const parsed = matter(fs.readFileSync(root.file, 'utf8'))
  const body = rewriteAssets(extractExperience(parsed.content), root.exportDir, ctx)
  resetGenerated(opts.out, 'en', ['experience'])
  const files = [writePage(opts.out, 'en', {
    type: 'experience',
    data: { id: slug('My personal experience'), title: 'My personal experience', type: 'experience', order: 0 },
    body,
  })]
  for (const [dest, src] of [...ctx.assets].sort()) copyAsset(opts.out, dest, src)
  return { files, assets: [...ctx.assets.keys()].sort(), skipped: [] }
}
