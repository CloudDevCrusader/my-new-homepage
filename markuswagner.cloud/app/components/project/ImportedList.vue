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
  return (p.images ?? []).find(src => src.startsWith('/notion/'))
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
        <UCard class="portfolio-card portfolio-card--interactive h-full">
          <template
            v-if="firstImage(p)"
            #header
          >
            <img
              :src="firstImage(p)"
              :alt="p.title"
              loading="lazy"
              class="aspect-video w-full rounded-lg border border-white/5 object-cover"
            >
          </template>
          <div class="flex flex-col gap-2">
            <h2 class="font-newsreader text-xl italic text-white/95 group-hover:text-white">
              {{ p.title }}
            </h2>
            <p
              v-if="p.description"
              class="line-clamp-3 text-xs leading-relaxed text-neutral-300"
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
                class="portfolio-tag"
              />
            </div>
          </template>
        </UCard>
      </NuxtLink>
    </li>
  </ul>
  <p
    v-else
    class="text-sm text-neutral-400"
  >
    No entries available yet.
  </p>
</template>
