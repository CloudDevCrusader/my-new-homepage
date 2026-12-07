import type { Collections } from '@nuxt/content'
import type { Frontmatter } from '~~/schemas/content-frontmatter'
import { CONTENT_TYPES, LOCALES } from '~~/schemas/content-frontmatter'

export type ImportedType = typeof CONTENT_TYPES[number]
export type ProjectKind = 'company' | 'personal'
export type ImportedPage = Frontmatter & { path: string }

// T-04-04: collection names are built only from allow-listed values, never from route params.
function collectionName(type: ImportedType, locale: string) {
  const safeType = (CONTENT_TYPES as readonly string[]).includes(type) ? type : 'project'
  const safeLocale = (LOCALES as readonly string[]).includes(locale) ? locale : 'en'
  return `${safeType}_${safeLocale}` as keyof Collections
}

// D-08: plain fallback to EN when the locale collection has no result.
async function queryWithFallback<T>(type: ImportedType, locale: string, run: (name: keyof Collections) => Promise<T | null>, empty: (v: T) => boolean) {
  const localized = await run(collectionName(type, locale))
  if (localized && !empty(localized))
    return localized
  if (locale === 'en')
    return localized
  return await run(collectionName(type, 'en'))
}

export async function queryImportedList(type: ImportedType, locale: string) {
  const rows = await queryWithFallback(
    type,
    locale,
    name => (queryCollection(name).all() as unknown) as Promise<ImportedPage[]>,
    v => v.length === 0,
  )
  // Sort in JS: the generated collection type exposes only the built-in page
  // fields, so `order()` is a type error even though the column exists.
  return [...(rows ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
}

export async function queryImportedProject(locale: string, slug: string, kind: ProjectKind) {
  const path = `/project/${slug}`
  const page = await queryWithFallback(
    'project',
    locale,
    name => (queryCollection(name).path(path).first() as unknown) as Promise<ImportedPage | null>,
    () => false,
  )
  if (!page || page.kind !== kind)
    return null
  return page
}

export async function queryImportedProjects(locale: string, kind: ProjectKind) {
  const rows = await queryImportedList('project', locale)
  return rows.filter(p => p.kind === kind)
}
