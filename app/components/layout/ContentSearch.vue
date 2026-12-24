<script setup lang="ts">
import type { Collections, ContentNavigationItem } from '@nuxt/content'
import Fuse from 'fuse.js'

const RESULT_LIMIT = 42
const FUSE_THRESHOLD = 0.2

interface SearchSection {
  id: string
  title: string
  titles: string[]
  level: number
  content: string
}

interface ProjectSearchSection extends SearchSection {
  kind?: string
}

type ImportedSearchType = 'project' | 'experience' | 'skills' | 'education' | 'certifications'

const { locale, t } = useI18n()
const localePath = useLocalePath()
const searchTerm = ref('')

const copy = computed(() => {
  const isDe = locale.value === 'de'
  return {
    searchLabel: isDe ? 'Suchen' : 'Search',
    placeholder: isDe
      ? 'Seiten, Projekte, Erfahrung durchsuchen...'
      : 'Search pages, projects, experience...',
    description: isDe
      ? 'Durchsuche Portfolio-Seiten, Projekte, Artikel, Erfahrung und Lebenslauf.'
      : 'Search across portfolio pages, projects, writing, experience, and CV.',
    pagesGroup: isDe ? 'Seiten' : 'Pages',
  }
})

function basePathOf(id: string): string {
  return id.split('#')[0] ?? id
}

function withHashbang(path: string, hash?: string): string {
  const cleanHash = hash?.replace(/^!?/, '')
  return cleanHash ? `${path}#!${cleanHash}` : path
}

function flattenLeafNav(items: ContentNavigationItem[], validPaths: Set<string>): ContentNavigationItem[] {
  const seen = new Set<string>()
  const result: ContentNavigationItem[] = []

  const visit = (nodes: ContentNavigationItem[]) => {
    for (const node of nodes) {
      if (node.children?.length) {
        visit(node.children)
        continue
      }
      if (node.path && validPaths.has(node.path) && !seen.has(node.path)) {
        seen.add(node.path)
        result.push({
          title: node.title,
          path: node.path,
          icon: node.icon,
        })
      }
    }
  }

  visit(items)
  return result
}

async function querySectionsWithFallback<T extends SearchSection>(
  type: ImportedSearchType,
  safeLocale: 'en' | 'de',
  extraFields?: string[],
): Promise<T[]> {
  const opts = extraFields ? { extraFields } as never : undefined
  const enCollection = `${type}_en` as keyof Collections
  const enSections = await (
    queryCollectionSearchSections(enCollection, opts) as unknown as Promise<T[]>
  )

  if (safeLocale === 'en')
    return enSections

  const deCollection = `${type}_de` as keyof Collections
  const deSections = await (
    queryCollectionSearchSections(deCollection, opts) as unknown as Promise<T[]>
  )
  const dePaths = new Set(deSections.map(section => basePathOf(section.id)))
  return [
    ...deSections,
    ...enSections.filter(section => !dePaths.has(basePathOf(section.id))),
  ]
}

const { data: searchData } = await useAsyncData(
  () => `content-search-${locale.value}`,
  async () => {
    const safeLocale = locale.value === 'de' ? 'de' : 'en'
    const contentCollection = (safeLocale === 'de' ? 'content_de' : 'content_en') as 'content_en' | 'content_de'
    const worksBase = localePath('/works')
    const writingBase = localePath('/writing')
    const experiencePath = localePath('/experience')
    const cvPath = localePath('/cv')
    const cvLabel = t('navigation.cv')
    const cvDescription = t('global.cv')
    const pagesGroupTitle = copy.value.pagesGroup
    const companyGroupTitle = t('global.category_company')
    const personalGroupTitle = t('global.category_personal')
    const experienceGroupTitle = t('navigation.experience')

    const [
      contentNav,
      contentSections,
      projectSections,
      experienceSections,
      skillsSections,
      educationSections,
      certificationsSections,
    ] = await Promise.all([
      queryCollectionNavigation(contentCollection),
      queryCollectionSearchSections(contentCollection) as unknown as Promise<SearchSection[]>,
      querySectionsWithFallback<ProjectSearchSection>('project', safeLocale, ['kind']),
      querySectionsWithFallback<SearchSection>('experience', safeLocale),
      querySectionsWithFallback<SearchSection>('skills', safeLocale),
      querySectionsWithFallback<SearchSection>('education', safeLocale),
      querySectionsWithFallback<SearchSection>('certifications', safeLocale),
    ])

    const contentBasePaths = new Set(contentSections.map(section => basePathOf(section.id)))
    const mappedContentSections: SearchSection[] = contentSections.map((section) => {
      const [rawPath, hash] = section.id.split('#')
      return {
        ...section,
        id: withHashbang(rawPath ?? section.id, hash),
      }
    })
    const pagesNav: ContentNavigationItem[] = [
      ...flattenLeafNav(contentNav, contentBasePaths),
      {
        title: cvLabel,
        path: cvPath,
        icon: 'lucide:file-text',
      },
    ]

    const cvSubSections = (prefix: string, sections: SearchSection[]): SearchSection[] =>
      sections.map((section) => {
        const [, hash] = section.id.split('#')
        const anchor = hash ? `${prefix}-${hash}` : prefix
        return {
          id: withHashbang(cvPath, anchor),
          title: section.title,
          titles: [cvLabel, ...section.titles],
          level: Math.max(2, section.level + 1),
          content: section.content,
        }
      })

    const cvSections: SearchSection[] = [
      {
        id: cvPath,
        title: cvLabel,
        titles: [],
        level: 1,
        content: cvDescription,
      },
      ...cvSubSections('skills', skillsSections),
      ...cvSubSections('education', educationSections),
      ...cvSubSections('certifications', certificationsSections),
    ]

    const companyNav: ContentNavigationItem[] = []
    const personalNav: ContentNavigationItem[] = []
    const companySeen = new Set<string>()
    const personalSeen = new Set<string>()

    const mappedProjects: SearchSection[] = projectSections.map((section) => {
      const [rawPath, hash] = section.id.split('#')
      const slug = (rawPath ?? '').replace(/^\/project\//, '')
      const isPersonal = section.kind === 'personal'
      const targetPath = isPersonal ? `${writingBase}/${slug}` : `${worksBase}/${slug}`

      if (section.level === 1) {
        if (isPersonal && !personalSeen.has(targetPath)) {
          personalSeen.add(targetPath)
          personalNav.push({ title: section.title, path: targetPath })
        }
        else if (!isPersonal && !companySeen.has(targetPath)) {
          companySeen.add(targetPath)
          companyNav.push({ title: section.title, path: targetPath })
        }
      }

      return {
        id: withHashbang(targetPath, hash),
        title: section.title,
        titles: section.titles,
        level: section.level,
        content: section.content,
      }
    })

    const mappedExperience: SearchSection[] = experienceSections.map((section) => {
      const [rawPath, hash] = section.id.split('#')
      const slug = (rawPath ?? '').replace(/^\/experience\//, '')
      const anchor = hash ? `${slug}-${hash}` : slug
      return {
        id: withHashbang(experiencePath, anchor),
        title: section.title,
        titles: section.titles,
        level: section.level,
        content: section.content,
      }
    })

    const navigation: ContentNavigationItem[] = []
    if (pagesNav.length) {
      navigation.push({
        title: pagesGroupTitle,
        path: '/search-pages',
        icon: 'lucide:file-text',
        children: pagesNav,
      })
    }
    if (companyNav.length) {
      navigation.push({
        title: companyGroupTitle,
        path: '/search-works',
        icon: 'lucide:briefcase',
        children: companyNav,
      })
    }
    if (personalNav.length) {
      navigation.push({
        title: personalGroupTitle,
        path: '/search-writing',
        icon: 'lucide:pen-line',
        children: personalNav,
      })
    }
    if (mappedExperience.length) {
      navigation.push({
        title: experienceGroupTitle,
        path: '/search-experience',
        icon: 'lucide:history',
        children: [{
          title: experienceGroupTitle,
          path: experiencePath,
          icon: 'lucide:briefcase',
        }],
      })
    }

    const files: SearchSection[] = [
      ...mappedContentSections,
      ...cvSections,
      ...mappedProjects,
      ...mappedExperience,
    ]

    return { navigation, files }
  },
  { watch: [locale] },
)

const fuseInstance = computed(() =>
  new Fuse(searchData.value?.files ?? [], {
    keys: ['title', 'content'],
    includeScore: true,
    ignoreLocation: true,
    threshold: FUSE_THRESHOLD,
  }),
)

const searchStats = computed(() => {
  const totalCount = searchData.value?.files.length ?? 0
  const query = searchTerm.value.trim()
  if (!query) {
    return {
      isSearching: false,
      hitCount: 0,
      totalCount,
      hitSharePercent: 0,
      topMatchPercent: null as number | null,
      scoresById: new Map<string, number>(),
    }
  }

  const results = fuseInstance.value.search(query)
  const hitCount = results.length
  const limited = results.slice(0, RESULT_LIMIT)
  const scoresById = new Map<string, number>()

  for (const res of limited) {
    const percent = Math.max(1, Math.min(100, Math.round((1 - (res.score ?? 0)) * 100)))
    scoresById.set(res.item.id, percent)
  }

  const hitSharePercent = totalCount > 0 ? Math.round((hitCount / totalCount) * 100) : 0
  const topMatchPercent = limited.length > 0 ? (scoresById.get(limited[0]!.item.id) ?? null) : null

  return {
    isSearching: true,
    hitCount,
    totalCount,
    hitSharePercent,
    topMatchPercent,
    scoresById,
  }
})

const statsLabel = computed(() => {
  const { isSearching, hitCount, totalCount, hitSharePercent } = searchStats.value
  const isDe = locale.value === 'de'
  if (isSearching) {
    return isDe
      ? `${hitCount} / ${totalCount} Treffer (${hitSharePercent}%)`
      : `${hitCount} / ${totalCount} results (${hitSharePercent}%)`
  }
  return isDe
    ? `${totalCount} durchsuchbare Abschnitte`
    : `${totalCount} indexed sections`
})

const bestMatchLabel = computed(() => {
  const top = searchStats.value.topMatchPercent
  if (top === null)
    return ''
  return locale.value === 'de'
    ? `Bester Treffer: ${top}%`
    : `Best match: ${top}%`
})
</script>

<template>
  <UContentSearchButton
    data-testid="content-search-trigger"
    collapsed
    color="neutral"
    variant="subtle"
    size="sm"
    :label="copy.searchLabel"
    :tooltip="{ content: { side: 'bottom', sideOffset: 8 } }"
    class="backdrop-blur-xl transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none"
  />
  <ClientOnly>
    <UContentSearch
      v-model:search-term="searchTerm"
      :files="searchData?.files ?? []"
      :navigation="searchData?.navigation ?? []"
      :fuse="{ resultLimit: RESULT_LIMIT, fuseOptions: { threshold: FUSE_THRESHOLD, ignoreLocation: true } }"
      :color-mode="false"
      :title="copy.searchLabel"
      :description="copy.description"
      :placeholder="copy.placeholder"
    >
      <template #item-trailing="{ item }">
        <UBadge
          v-if="searchStats.isSearching && typeof item.to === 'string' && searchStats.scoresById.has(item.to)"
          :label="`${searchStats.scoresById.get(item.to)}%`"
          color="primary"
          variant="subtle"
          size="xs"
          data-testid="search-item-score"
          class="font-mono tabular-nums"
        />
      </template>

      <template #footer>
        <div
          data-testid="search-results-summary"
          class="flex w-full items-center justify-between gap-3 px-2 py-1 text-xs text-muted"
        >
          <div class="flex flex-wrap items-center gap-2">
            <UBadge
              :label="statsLabel"
              :color="searchStats.isSearching ? 'primary' : 'neutral'"
              variant="subtle"
              size="xs"
              class="font-mono tabular-nums"
            />
            <span
              v-if="searchStats.isSearching && bestMatchLabel"
              class="font-mono tabular-nums text-toned"
            >
              {{ bestMatchLabel }}
            </span>
          </div>
          <div class="hidden items-center gap-1 sm:flex">
            <UKbd
              value="meta"
              size="sm"
            />
            <UKbd
              value="k"
              size="sm"
            />
          </div>
        </div>
      </template>
    </UContentSearch>
  </ClientOnly>
</template>
