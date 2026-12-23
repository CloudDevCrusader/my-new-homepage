<script setup lang="ts">
const props = defineProps<{
  kind: 'company' | 'personal'
  base: '/works' | '/writing'
}>()

const { locale } = useI18n()
const localePath = useLocalePath()

const { data: projects } = await useAsyncData(`imported-list-${locale.value}-${props.kind}`, () =>
  queryImportedProjects(locale.value, props.kind),
)

function slugOf(p: { path: string }) {
  return p.path.split('/').filter(Boolean).pop() as string
}
function firstImage(p: { images?: string[] }) {
  return (p.images ?? []).find(s => s.startsWith('/notion/'))
}
</script>

<template>
  <ul
    v-if="projects?.length"
    class="portfolio-grid"
  >
    <li
      v-for="p in projects"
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
                color="neutral"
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
    No entries available yet.
  </p>
</template>
