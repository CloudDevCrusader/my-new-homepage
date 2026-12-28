import type { Collections, ContentNavigationItem } from '@nuxt/content'

export type ImportedSearchType = 'project' | 'experience' | 'skills' | 'education' | 'certifications' | 'posts'

export interface ContentSearchSection {
  id: string
  title: string
  titles: string[]
  level: number
  content: string
}

export interface ContentSearchIndex {
  navigation: ContentNavigationItem[]
  files: ContentSearchSection[]
}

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

async function querySectionsWithFallback<T extends ContentSearchSection>(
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

/**
 * Build the searchable page index shared by the content search UI and the
 * command palette. Returns navigation groups plus a flat list of searchable
 * sections (headline + content), keyed by their navigable id/path.
 */
export async function useContentSearchIndex() {
  const { locale, t } = useI18n()
  const localePath = useLocalePath()

  const { data } = await useAsyncData(
    () => `content-search-index-${locale.value}`,
    async () => {
      const safeLocale = locale.value === 'de' ? 'de' : 'en'
      const contentCollection = (safeLocale === 'de' ? 'content_de' : 'content_en') as 'content_en' | 'content_de'
      const worksBase = localePath('/works')
      const writingBase = localePath('/writing')
      const postsBase = localePath('/posts')
      const experiencePath = localePath('/experience')
      const cvPath = localePath('/cv')
      const cvLabel = t('navigation.cv')
      const cvDescription = t('global.cv')
      const companyGroupTitle = t('global.category_company')
      const personalGroupTitle = t('global.category_personal')
      const experienceGroupTitle = t('navigation.experience')
      const postsGroupTitle = t('navigation.posts')

      const [
        contentNav,
        contentSections,
        projectSections,
        experienceSections,
        skillsSections,
        educationSections,
        certificationsSections,
        postsSections,
      ] = await Promise.all([
        queryCollectionNavigation(contentCollection),
        queryCollectionSearchSections(contentCollection) as unknown as Promise<ContentSearchSection[]>,
        querySectionsWithFallback<ContentSearchSection>('project', safeLocale, ['kind']),
        querySectionsWithFallback<ContentSearchSection>('experience', safeLocale),
        querySectionsWithFallback<ContentSearchSection>('skills', safeLocale),
        querySectionsWithFallback<ContentSearchSection>('education', safeLocale),
        querySectionsWithFallback<ContentSearchSection>('certifications', safeLocale),
        querySectionsWithFallback<ContentSearchSection>('posts', safeLocale),
      ])

      const contentBasePaths = new Set(contentSections.map(section => basePathOf(section.id)))
      const mappedContentSections: ContentSearchSection[] = contentSections.map((section) => {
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

      const cvSubSections = (prefix: string, sections: ContentSearchSection[]): ContentSearchSection[] =>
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

      const cvSections: ContentSearchSection[] = [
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

      const mappedProjects: ContentSearchSection[] = projectSections.map((section) => {
        const [rawPath, hash] = section.id.split('#')
        const slug = (rawPath ?? '').replace(/^\/project\//, '')
        const isPersonal = (section as ContentSearchSection & { kind?: string }).kind === 'personal'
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

      const mappedExperience: ContentSearchSection[] = experienceSections.map((section) => {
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

      const postsNav: ContentNavigationItem[] = []
      const postsSeen = new Set<string>()

      const mappedPosts: ContentSearchSection[] = postsSections.map((section) => {
        const [rawPath, hash] = section.id.split('#')
        const slug = (rawPath ?? '').replace(/^\/posts\//, '')
        const targetPath = `${postsBase}/${slug}`

        if (section.level === 1 && !postsSeen.has(targetPath)) {
          postsSeen.add(targetPath)
          postsNav.push({ title: section.title, path: targetPath })
        }

        return {
          id: withHashbang(targetPath, hash),
          title: section.title,
          titles: section.titles,
          level: section.level,
          content: section.content,
        }
      })

      const navigation: ContentNavigationItem[] = []
      if (pagesNav.length) {
        navigation.push({
          title: t('global.pages_group') ?? 'Pages',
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
      if (mappedPosts.length) {
        navigation.push({
          title: postsGroupTitle,
          path: '/search-posts',
          icon: 'lucide:notebook-pen',
          children: postsNav,
        })
      }

      const files: ContentSearchSection[] = [
        ...mappedContentSections,
        ...cvSections,
        ...mappedProjects,
        ...mappedExperience,
        ...mappedPosts,
      ]

      return { navigation, files }
    },
    { watch: [locale] },
  )

  return {
    navigation: computed(() => data.value?.navigation ?? []),
    files: computed(() => data.value?.files ?? []),
  }
}
