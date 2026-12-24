import type { Collections } from '@nuxt/content'
import type { Frontmatter } from '~~/schemas/content-frontmatter'
import { CONTENT_TYPES, LOCALES } from '~~/schemas/content-frontmatter'

export type ImportedType = typeof CONTENT_TYPES[number]
export type ProjectKind = 'company' | 'personal'
export type ImportedPage = Frontmatter & { path: string }
export type ImportedListResult = { rows: ImportedPage[], hasFallback: boolean }

// T-04-04: collection names are built only from allow-listed values, never from route params.
function resolveLocale(locale: string) {
  return (LOCALES as readonly string[]).includes(locale) ? locale : 'en'
}

function collectionName(type: ImportedType, locale: string) {
  const safeType = (CONTENT_TYPES as readonly string[]).includes(type) ? type : 'project'
  const safeLocale = resolveLocale(locale)
  return `${safeType}_${safeLocale}` as keyof Collections
}

function pageId(page: ImportedPage) {
  // Locale prefixes in the id/path must not break EN↔DE matching: both locales
  // describe the same page (e.g. /education/education vs /de/education/education).
  const raw = String(page.path ?? page.id ?? '')
  return raw.replace(/^\/(en|de)\//, '/').replace(/(_en|_de)\//, '/')
}

export async function queryImportedListWithSource(
  type: ImportedType,
  locale: string,
  filter?: (page: ImportedPage) => boolean,
): Promise<ImportedListResult> {
  const safeLocale = resolveLocale(locale)
  const applyFilter = (items: ImportedPage[]) => (filter ? items.filter(filter) : items)
  if (safeLocale === 'en') {
    const english = applyFilter(await (queryCollection(collectionName(type, 'en')).all() as unknown as Promise<ImportedPage[]>))
    return { rows: sortRows(english), hasFallback: false }
  }

  const localized = await (queryCollection(collectionName(type, safeLocale)).all() as unknown as Promise<ImportedPage[]>)
  const english = applyFilter(await (queryCollection(collectionName(type, 'en')).all() as unknown as Promise<ImportedPage[]>))
  const localizedById = new Map(localized.map(page => [pageId(page), page]))
  const rows = english.map(page => localizedById.get(pageId(page)) ?? page)
  return { rows: sortRows(rows), hasFallback: rows.some((page, index) => page === english[index]) }
}

function sortRows(rows: ImportedPage[]) {
  // Sort in JS: the generated collection type exposes only the built-in page
  // fields, so `order()` is a type error even though the column exists.
  return [...rows].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
}

export async function queryImportedList(type: ImportedType, locale: string) {
  return (await queryImportedListWithSource(type, locale)).rows
}

async function queryWithFallback<T>(type: ImportedType, locale: string, run: (name: keyof Collections) => Promise<T | null>) {
  const safeLocale = resolveLocale(locale)
  const localized = await run(collectionName(type, safeLocale))
  if (localized || safeLocale === 'en')
    return { value: localized, sourceLocale: safeLocale }
  return { value: await run(collectionName(type, 'en')), sourceLocale: 'en' }
}

export async function queryImportedProjectWithSource(locale: string, slug: string, kind: ProjectKind) {
  const path = `/project/${slug}`
  const result = await queryWithFallback(
    'project',
    locale,
    name => (queryCollection(name).path(path).first() as unknown) as Promise<ImportedPage | null>,
  )
  const page = result.value
  if (!page || page.kind !== kind)
    return null
  return { page, sourceLocale: result.sourceLocale }
}

export async function queryImportedProject(locale: string, slug: string, kind: ProjectKind) {
  return (await queryImportedProjectWithSource(locale, slug, kind))?.page ?? null
}

export async function queryImportedProjects(locale: string, kind: ProjectKind) {
  const rows = await queryImportedList('project', locale)
  return rows.filter(p => p.kind === kind)
}

export async function queryImportedProjectsWithSource(locale: string, kind: ProjectKind) {
  return queryImportedListWithSource('project', locale, p => p.kind === kind)
}
