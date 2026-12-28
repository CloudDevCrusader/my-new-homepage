// Importer orchestration (offline: node:fs/path only plus gray-matter).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'
import { dedupePageImages, registerAsset, rewriteAssets, type AssetCtx } from './assets'
import { clean } from './clean'
import { checkInternalLinks } from './links'
import { parseCsv } from './csv'
import { discoverCsvs, discoverProjects, discoverRoot } from './discover'
import { mergeProject, normTitle, parseHeaderLines } from './merge'
import { nfc, slug, stripNotionId } from './slug'
import { extractClientsAndSound, extractProfile, type ContactEntry } from './profile'
import { splitRoot } from './split'
import { splitExperience } from './experience'
import { CONTENT_TYPES } from '../schemas/content-frontmatter'
import { copyAsset, resetGenerated, writePage } from './write'
import { loadOverrides, mergeOverride } from './overrides'
import { writeLlmsArtifacts } from './llms'
import { writeCorpusManifest } from './corpus'

/** Rewrite the comma-separated Images value to /notion/ URLs, resolving refs against baseDir. */
function rewriteImages(row: Record<string, string>, baseDir: string, ctx: AssetCtx, label: string): Record<string, string> {
  const out = { ...row }
  for (const k of Object.keys(out)) {
    if (k.trim() !== 'Images' || !out[k]!.trim()) continue
    out[k] = out[k]!.split(',').map(s => s.trim()).filter(Boolean).map((ref) => {
      try {
        return registerAsset(ref, baseDir, ctx)
      }
      catch (e) {
        throw new Error(`${label}: unresolved Images ref ${ref} (${(e as Error).message})`, { cause: e })
      }
    }).join(', ')
  }
  return out
}

export interface RunOptions { input: string, out: string, allowlistFile?: string, overridesDir?: string }
export type DroppedKind = 'placeholder-page' | 'orphan-csv' | 'unmapped-heading' | 'unmatched-csv-row'
export interface Dropped { kind: DroppedKind, name: string, detail: string }
export interface RunResult {
  files: string[]
  assets: string[]
  dropped: Dropped[]
  skipped: string[] // legacy view derived from dropped
  unmatchedCsvRows: string[]
  pageCount: number
  fallbacks: Array<{ type: string, id: string }>
}

const IMPORTER_DIR = path.dirname(fileURLToPath(import.meta.url))
const DEFAULT_ALLOWLIST = path.join(IMPORTER_DIR, 'contact-allowlist.json')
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
  const rootText = matter(fs.readFileSync(root.file, 'utf8')).content
  const allowlist = JSON.parse(fs.readFileSync(opts.allowlistFile ?? DEFAULT_ALLOWLIST, 'utf8')) as ContactEntry[]
  const profile = extractProfile(rootText, allowlist)
  const { clients, audioEmbeds } = extractClientsAndSound(rootText, root.exportDir, ctx)
  profile.data.clients = clients
  profile.data.audioEmbeds = audioEmbeds
  pages.push({ type: profile.type, data: profile.data, body: clean(profile.body) })
  const { chunks, skipped: splitSkipped } = splitRoot(rootText)
  const dropped: Dropped[] = splitSkipped.map((t) => {
    const m = /^(.*) \((.*)\)$/s.exec(t)
    return { kind: 'unmapped-heading' as const, name: m?.[1] ?? t, detail: m?.[2] ?? '' }
  })
  for (const c of chunks) {
    checkInternalLinks(c.body, root.exportDir, ctx, c.title)
    if (c.type === 'experience') {
      const rewritten = rewriteAssets(c.body, root.exportDir, ctx)
      for (const r of splitExperience(rewritten)) {
        pages.push({ type: 'experience', data: r.data, body: clean(dedupePageImages(r.body, ctx)) })
      }
      continue
    }
    pages.push({
      type: c.type,
      data: { id: c.id, title: c.title, type: c.type, order: c.order },
      body: clean(dedupePageImages(rewriteAssets(c.body, root.exportDir, ctx), ctx)),
    })
  }

  // CSV rows per kind, keyed by normalised title (D-05); duplicates throw.
  const csvRows = new Map<string, Map<string, Record<string, string>>>()
  for (const f of discoverCsvs(root.assetDir).other) {
    dropped.push({ kind: 'orphan-csv', name: stripNotionId(path.basename(f)), detail: 'orphan CSV, no pages' })
  }
  const csvNames = new Map<string, string>()
  const matched = new Set<string>()
  for (const c of discoverCsvs(root.assetDir).all) {
    const m = csvRows.get(c.kind) ?? new Map<string, Record<string, string>>()
    for (const row of parseCsv(fs.readFileSync(c.file, 'utf8'))) {
      const key = normTitle(row.Name ?? '')
      if (!key) continue
      if (m.has(key)) throw new Error(`Duplicate CSV row name "${row.Name}" in ${path.basename(c.file)}`)
      m.set(key, row)
      csvNames.set(`${c.kind}:${key}`, (row.Name ?? '').trim())
    }
    csvRows.set(c.kind, m)
  }

  // Notion subpages as project pages.
  const usedIds = new Set<string>()
  let order = 0
  for (const p of discoverProjects(root.assetDir)) {
    const parsed = matter(fs.readFileSync(p.file, 'utf8'))
    const h1 = /^# (.+?)\s*$/m.exec(parsed.content)
    const title = (h1?.[1] ?? stripNotionId(path.basename(p.file, '.md'))).trim()
    if (PLACEHOLDER_TITLES.has(title.toLowerCase())) {
      dropped.push({ kind: 'placeholder-page', name: title, detail: `placeholder project page, ${nfc(path.basename(path.dirname(p.file)))}` })
      continue
    }
    const id = slug(title)
    if (usedIds.has(id)) throw new Error(`Duplicate project id ${id}`)
    usedIds.add(id)
    const withoutH1 = parsed.content.replace(/^# .+\n?/m, '')
    const header = parseHeaderLines(withoutH1)
    let data: Record<string, unknown> = { id, title, type: 'project', kind: p.kind, order: order++ }
    data = mergeProject(data, rewriteImages(header.fields, path.dirname(p.file), ctx, title))
    const rowKey = normTitle(title)
    const row = csvRows.get(p.kind)?.get(rowKey)
    if (row) {
      data = mergeProject(data, rewriteImages(row, root.exportDir, ctx, title))
      matched.add(`${p.kind}:${rowKey}`)
    }
    checkInternalLinks(header.rest, path.dirname(p.file), ctx, title)
    pages.push({
      type: 'project',
      data,
      body: clean(dedupePageImages(rewriteAssets(header.rest, path.dirname(p.file), ctx), ctx)),
    })
  }

  resetGenerated(opts.out, 'en', CONTENT_TYPES)
  resetGenerated(opts.out, 'de', CONTENT_TYPES)
  const files = pages.map(pg => writePage(opts.out, 'en', pg))
  const overrides = loadOverrides(opts.overridesDir ?? path.join(IMPORTER_DIR, 'overrides', 'de'))
  const pagesByType = new Map<string, Map<string, Parameters<typeof writePage>[2]>>()
  for (const page of pages) {
    const byId = pagesByType.get(page.type) ?? new Map<string, Parameters<typeof writePage>[2]>()
    byId.set(String(page.data.id), page)
    pagesByType.set(page.type, byId)
  }
  const dePages: Parameters<typeof writePage>[2][] = []
  for (const [type, typeOverrides] of overrides) {
    const enPages = pagesByType.get(type) ?? new Map()
    for (const [id, override] of typeOverrides) {
      const enPage = enPages.get(id)
      if (!enPage) throw new Error(`DE override "${type}/${id}" has no matching EN record`)
      dePages.push(mergeOverride(enPage, override))
    }
  }
  for (const page of dePages) files.push(writePage(opts.out, 'de', page))

  // Build-time /llms.txt + /llms-full.txt + corpus.generated.ts (Task 1)
  writeLlmsArtifacts(opts.out, pages)
  // Corpus must cover every imported page for both locales: pages without a DE
  // override are served via the EN fallback, so their routes belong in KNOWN_ROUTES.de
  // too (otherwise the citation allowlist would block valid /de/* answers).
  const fallbackOverride = { data: {}, body: '' }
  const deCorpusPages = pages.map(page => mergeOverride(
    page,
    overrides.get(page.type)?.get(String(page.data.id)) ?? fallbackOverride,
  ))
  writeCorpusManifest(opts.out, pages, deCorpusPages)

  const referenced = new Set<string>()
  const collectRefs = (text: string) => {
    for (const match of text.matchAll(/\/notion\/[^\s)"'\]]+/g)) {
      referenced.add(match[0].slice('/notion/'.length))
    }
  }
  for (const page of [...pages, ...dePages]) {
    collectRefs(page.body)
    if (typeof page.data.logo === 'string' && page.data.logo.startsWith('/notion/')) {
      referenced.add(page.data.logo.slice('/notion/'.length))
    }
    if (Array.isArray(page.data.images)) {
      for (const img of page.data.images) {
        if (typeof img === 'string' && img.startsWith('/notion/')) {
          referenced.add(img.slice('/notion/'.length))
        }
      }
    }
    if (Array.isArray(page.data.clients)) {
      for (const client of page.data.clients) {
        if (
          client
          && typeof client === 'object'
          && 'logo' in client
          && typeof client.logo === 'string'
          && client.logo.startsWith('/notion/')
        ) {
          referenced.add(client.logo.slice('/notion/'.length))
        }
      }
    }
  }
  for (const dest of [...ctx.assets.keys()]) {
    if (!referenced.has(dest)) ctx.assets.delete(dest)
  }

  for (const [dest, src] of [...ctx.assets].sort()) copyAsset(opts.out, dest, src)
  const unmatchedCsvRows = [...csvNames].filter(([k]) => !matched.has(k)).map(([, n]) => n).sort()
  for (const n of unmatchedCsvRows) dropped.push({ kind: 'unmatched-csv-row', name: n, detail: 'CSV row without page' })
  const skipped = dropped.filter(d => d.kind !== 'unmatched-csv-row').map(d => `${d.name} (${d.detail})`)
  const fallbacks = pages
    .filter(page => !overrides.get(page.type)?.has(String(page.data.id)))
    .map(page => ({ type: page.type, id: String(page.data.id) }))
    .sort((a, b) => a.type.localeCompare(b.type, 'en') || a.id.localeCompare(b.id, 'en'))
  return { files, assets: [...ctx.assets.keys()].sort(), dropped, skipped, unmatchedCsvRows, pageCount: pages.length, fallbacks }
}
