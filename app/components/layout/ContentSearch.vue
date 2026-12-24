<script setup lang="ts">
import Fuse from 'fuse.js'
import { useContentSearchIndex } from '~/composables/useContentSearchIndex'

const RESULT_LIMIT = 42
const FUSE_THRESHOLD = 0.2

const { locale } = useI18n()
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

const { navigation, files } = useContentSearchIndex()

const searchData = computed(() => ({
  navigation: navigation.value,
  files: files.value,
}))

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
