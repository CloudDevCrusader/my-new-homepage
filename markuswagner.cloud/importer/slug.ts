// Slug + asset-path helpers (D-10: NFC handling for the Notion export names).
import fs from 'node:fs'
import path from 'node:path'

const NOTION_ID = /\s*[0-9a-f]{32}(?=\.|$|\s|\/)/gi

export function nfc(s: string): string {
  return s.normalize('NFC')
}

export function stripNotionId(s: string): string {
  return nfc(s).replace(NOTION_ID, '')
}

export function slug(input: string): string {
  return stripNotionId(input)
    .replace(/ß/g, 'ss')
    .replace(/[’'`]/g, '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Sanitise one path segment, keeping a lowercase extension.
export function sanitiseSegment(seg: string): string {
  const ext = path.extname(seg)
  const base = ext ? seg.slice(0, -ext.length) : seg
  const s = slug(base) || 'file'
  return ext ? `${s}${ext.toLowerCase()}` : s
}

function isInside(root: string, target: string): boolean {
  const rel = path.relative(root, target)
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))
}

/**
 * Resolve a URL-encoded markdown asset reference to a real file.
 * Decodes, NFC-normalises, matches each segment against the directory listing
 * (NFC-insensitive) and refuses anything outside `exportRoot` (T-02-04).
 * Throws when the file does not exist.
 */
export function resolveAsset(ref: string, baseDir: string, exportRoot: string): string {
  let decoded: string
  try {
    decoded = decodeURIComponent(ref)
  }
  catch {
    throw new Error(`Cannot decode asset reference: ${ref}`)
  }
  const target = path.resolve(baseDir, nfc(decoded))
  if (!isInside(exportRoot, target)) {
    throw new Error(`Asset escapes export dir: ${ref}`)
  }
  let current = path.resolve(exportRoot)
  const rel = path.relative(current, target)
  for (const seg of rel.split(path.sep).filter(Boolean)) {
    let entries: string[]
    try {
      entries = fs.readdirSync(current)
    }
    catch {
      throw new Error(`Asset not found: ${ref}`)
    }
    const hit = entries.find(e => nfc(e) === seg)
    if (!hit) throw new Error(`Asset not found: ${ref}`)
    current = path.join(current, hit)
  }
  if (!fs.statSync(current).isFile()) throw new Error(`Asset is not a file: ${ref}`)
  return current
}
