<script setup lang="ts">
const props = defineProps<{
  kind: 'company' | 'personal'
  base: '/works' | '/writing'
}>()

const MAX_VISIBLE_TAGS = 10

const { locale, t } = useI18n()
const localePath = useLocalePath()

const { data: projects } = await useAsyncData(`imported-list-${locale.value}-${props.kind}`, () =>
  queryImportedProjects(locale.value, props.kind),
)

const selectedTag = ref<string | null>(null)
const showAllTags = ref(false)

const tagEntries = computed(() => {
  const counts = new Map<string, number>()
  for (const project of projects.value ?? []) {
    for (const tag of project.tags ?? []) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tag, count]) => ({ tag, count }))
})

const visibleTags = computed(() => {
  if (showAllTags.value || tagEntries.value.length <= MAX_VISIBLE_TAGS)
    return tagEntries.value
  const initial = tagEntries.value.slice(0, MAX_VISIBLE_TAGS)
  if (selectedTag.value && !initial.some(entry => entry.tag === selectedTag.value)) {
    const active = tagEntries.value.find(entry => entry.tag === selectedTag.value)
    if (active)
      return [...initial, active]
  }
  return initial
})

const hiddenTagCount = computed(() =>
  Math.max(0, tagEntries.value.length - visibleTags.value.length),
)

const filteredProjects = computed(() => {
  const list = projects.value ?? []
  if (!selectedTag.value)
    return list
  return list.filter(project => project.tags?.includes(selectedTag.value!))
})

function selectTag(tag: string | null) {
  const next = selectedTag.value === tag ? null : tag
  selectedTag.value = next
  trackEvent('tag_filter', { kind: props.kind, tag: next ?? 'all' })
}

function slugOf(p: { path: string }) {
  return p.path.split('/').filter(Boolean).pop() as string
}
function firstImage(p: { images?: string[] }) {
  return (p.images ?? []).find(s => s.startsWith('/notion/'))
}
</script>

<template>
  <div
    v-if="projects?.length"
    class="flex flex-col gap-6"
  >
    <div
      v-if="tagEntries.length > 1"
      role="group"
      :aria-label="t('global.filter_by_tag')"
      data-testid="tag-filter-bar"
      class="flex flex-wrap items-center gap-1.5"
    >
      <UButton
        type="button"
        size="xs"
        :color="selectedTag === null ? 'primary' : 'neutral'"
        :variant="selectedTag === null ? 'solid' : 'subtle'"
        :aria-pressed="selectedTag === null"
        data-testid="tag-filter-all"
        @click="selectTag(null)"
      >
        {{ t('global.filter_all') }} ({{ projects.length }})
      </UButton>
      <UButton
        v-for="entry in visibleTags"
        :key="entry.tag"
        type="button"
        size="xs"
        :color="selectedTag === entry.tag ? 'primary' : 'neutral'"
        :variant="selectedTag === entry.tag ? 'solid' : 'subtle'"
        :aria-pressed="selectedTag === entry.tag"
        :data-testid="`tag-filter-${entry.tag}`"
        @click="selectTag(entry.tag)"
      >
        {{ entry.tag }}
      </UButton>
      <UButton
        v-if="hiddenTagCount > 0 || (showAllTags && tagEntries.length > MAX_VISIBLE_TAGS)"
        type="button"
        size="xs"
        color="neutral"
        variant="ghost"
        data-testid="tag-filter-toggle"
        @click="showAllTags = !showAllTags"
      >
        {{ showAllTags ? t('global.filter_less') : t('global.filter_more', { count: hiddenTagCount }) }}
      </UButton>
    </div>

    <ul
      v-if="filteredProjects.length"
      class="portfolio-grid"
    >
      <li
        v-for="p in filteredProjects"
        :key="p.path"
        class="min-w-0"
      >
        <NuxtLink
          :to="localePath(`${base}/${slugOf(p)}`)"
          :aria-label="$t('global.project_link', { title: p.title })"
          class="group block h-full rounded-xl focus-inset-ring"
        >
          <UCard
            variant="subtle"
            class="h-full transition-colors group-hover:bg-elevated group-hover:ring-accented"
          >
            <template
              v-if="firstImage(p)"
              #header
            >
              <ZoomableImage
                :src="firstImage(p)"
                :alt="p.title"
                :thumb-width="640"
                :quality="75"
                :zoomable="false"
                img-class="aspect-video w-full rounded-lg border border-default object-cover"
              />
            </template>
            <div class="flex flex-col gap-2">
              <h2 class="font-newsreader text-xl italic text-highlighted">
                {{ p.title }}
              </h2>
              <p
                v-if="p.description"
                class="line-clamp-3 text-xs leading-relaxed text-toned"
              >
                {{ p.description }}
              </p>
            </div>
            <template
              v-if="p.tags?.length"
              #footer
            >
              <div class="flex flex-wrap gap-1.5">
                <UBadge
                  v-for="tag in p.tags"
                  :key="tag"
                  :label="tag"
                  :color="selectedTag === tag ? 'primary' : 'neutral'"
                  variant="subtle"
                  size="sm"
                />
              </div>
            </template>
          </UCard>
        </NuxtLink>
      </li>
    </ul>
    <p
      v-else
      class="text-sm text-muted"
    >
      {{ t('global.filter_empty') }}
    </p>
  </div>
  <p
    v-else
    class="text-sm text-muted"
  >
    No entries available yet.
  </p>
</template>
