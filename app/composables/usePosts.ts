import type { Collections } from '@nuxt/content'
import type { PostFrontmatter } from '~~/schemas/post'
import { LOCALES } from '~~/schemas/content-frontmatter'
import { POST_SLUG_REGEX } from '~~/schemas/comment'

export type PostPage = PostFrontmatter & { path: string }
export type PostListResult = { rows: PostPage[], hasFallback: boolean }

// Collection names are built only from allow-listed values, never from route params.
function resolveLocale(locale: string) {
  return (LOCALES as readonly string[]).includes(locale) ? locale : 'en'
}

function postCollectionName(locale: string) {
  const safeLocale = resolveLocale(locale)
  return `posts_${safeLocale}` as keyof Collections
}

function pageId(page: PostPage) {
  const raw = String(page.path ?? page.id ?? '')
  return raw.replace(/^\/(en|de)\//, '/').replace(/(_en|_de)\//, '/')
}

export async function queryPostsWithSource(
  locale: string,
): Promise<PostListResult> {
  const safeLocale = resolveLocale(locale)
  if (safeLocale === 'en') {
    const english = await (queryCollection(postCollectionName('en')).all() as unknown as Promise<PostPage[]>)
    return { rows: sortRows(english), hasFallback: false }
  }

  const localized = await (queryCollection(postCollectionName(safeLocale)).all() as unknown as Promise<PostPage[]>)
  const english = await (queryCollection(postCollectionName('en')).all() as unknown as Promise<PostPage[]>)
  const localizedById = new Map(localized.map(page => [pageId(page), page]))
  const rows = english.map(page => localizedById.get(pageId(page)) ?? page)
  return { rows: sortRows(rows), hasFallback: rows.some((page, index) => page === english[index]) }
}

function sortRows(rows: PostPage[]) {
  return [...rows].sort((a, b) => {
    const dateA = new Date(a.date ?? 0).getTime()
    const dateB = new Date(b.date ?? 0).getTime()
    if (dateB !== dateA)
      return dateB - dateA
    return (a.title ?? '').localeCompare(b.title ?? '')
  })
}

export async function queryPosts(locale: string) {
  return (await queryPostsWithSource(locale)).rows
}

async function queryWithFallback<T>(
  locale: string,
  run: (name: keyof Collections) => Promise<T | null>,
): Promise<{ value: T | null, sourceLocale: string }> {
  const safeLocale = resolveLocale(locale)
  const localized = await run(postCollectionName(safeLocale))
  if (localized || safeLocale === 'en')
    return { value: localized, sourceLocale: safeLocale }
  return { value: await run(postCollectionName('en')), sourceLocale: 'en' }
}

export async function queryPostWithSource(locale: string, slug: string) {
  if (!POST_SLUG_REGEX.test(slug))
    return null

  const path = `/posts/${slug}`
  const result = await queryWithFallback(
    locale,
    name => (queryCollection(name).path(path).first() as unknown) as Promise<PostPage | null>,
  )
  const page = result.value
  if (!page)
    return null
  return { page, sourceLocale: result.sourceLocale }
}

export async function queryPost(locale: string, slug: string) {
  return (await queryPostWithSource(locale, slug))?.page ?? null
}
