import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { CONTENT_TYPES } from '../schemas/content-frontmatter'
import type { PageOut } from './write'

export interface Override {
  data: Record<string, unknown>
  body: string
}

export type Overrides = Map<string, Map<string, Override>>

export function loadOverrides(rootDir: string): Overrides {
  const overrides = new Map<string, Map<string, Override>>()
  if (!fs.existsSync(rootDir)) return overrides

  const knownTypes = new Set<string>(CONTENT_TYPES)
  for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    if (!knownTypes.has(entry.name)) throw new Error(`Unknown DE override type "${entry.name}"`)

    const typeOverrides = new Map<string, Override>()
    const typeDir = path.join(rootDir, entry.name)
    for (const file of fs.readdirSync(typeDir).sort()) {
      if (!file.endsWith('.md')) continue
      const id = path.basename(file, '.md')
      const parsed = matter(fs.readFileSync(path.join(typeDir, file), 'utf8'))
      typeOverrides.set(id, { data: parsed.data as Record<string, unknown>, body: parsed.content })
    }
    overrides.set(entry.name, typeOverrides)
  }
  return overrides
}

export function mergeOverride(enPage: PageOut, override: Override): PageOut {
  const body = override.body.trim() ? override.body : enPage.body
  return {
    type: enPage.type,
    data: {
      ...enPage.data,
      ...override.data,
      id: enPage.data.id,
      type: enPage.data.type ?? enPage.type,
    },
    body,
  }
}
