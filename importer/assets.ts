// Rewrites local image refs to /notion/<sanitised> and records assets to copy.
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { nfc, resolveAsset, sanitiseSegment } from './slug'

export interface AssetCtx {
  exportDir: string
  assetDirName: string
  assets: Map<string, string> // destRel -> absolute source
}

export const REMOTE = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\/)/i

function destFor(src: string, ctx: AssetCtx): string {
  const rel = path.relative(ctx.exportDir, src).split(path.sep).map(nfc)
  if (rel[0] === nfc(ctx.assetDirName)) rel.shift()
  return rel.map(sanitiseSegment).join('/')
}

function register(ref: string, pageDir: string, ctx: AssetCtx): string {
  const src = resolveAsset(ref, pageDir, ctx.exportDir)
  const dest = destFor(src, ctx)
  const prev = ctx.assets.get(dest)
  if (prev && prev !== src) throw new Error(`Asset name collision: ${dest}`)
  ctx.assets.set(dest, src)
  return `/notion/${dest}`
}

/** Register one asset ref (any file) and return its /notion/ URL; throws when unresolved. */
export function registerAsset(ref: string, pageDir: string, ctx: AssetCtx): string {
  return register(ref, pageDir, ctx)
}

export function rewriteAssets(body: string, pageDir: string, ctx: AssetCtx): string {
  return body
    .replace(/(!\[[^\]]*\]\()([^)\s]+)(\))/g, (m, a: string, ref: string, c: string) =>
      REMOTE.test(ref) ? m : `${a}${register(ref, pageDir, ctx)}${c}`)
    .replace(/(<img\b[^>]*?\bsrc=")([^"]+)(")/g, (m, a: string, ref: string, c: string) =>
      REMOTE.test(ref) ? m : `${a}${register(ref, pageDir, ctx)}${c}`)
}

const STANDALONE_NOTION_IMG = /^\s*!\[[^\]]*\]\((\/notion\/[^)\s]+)\)\s*$/

/** Remove duplicate standalone `/notion/` images on a single page when their bytes match an earlier image. */
export function dedupePageImages(body: string, ctx: AssetCtx): string {
  const seenHashes = new Set<string>()
  const kept: string[] = []
  for (const line of body.replace(/\r\n?/g, '\n').split('\n')) {
    const match = STANDALONE_NOTION_IMG.exec(line)
    if (match) {
      const dest = match[1]!.slice('/notion/'.length)
      const src = ctx.assets.get(dest)
      const key = src
        ? createHash('sha256').update(fs.readFileSync(src)).digest('hex')
        : dest
      if (seenHashes.has(key)) continue
      seenHashes.add(key)
    }
    kept.push(line)
  }
  return kept.join('\n')
}
