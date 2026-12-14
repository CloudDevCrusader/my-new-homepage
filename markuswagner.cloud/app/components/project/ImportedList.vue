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
        :aria-label="`${p.title} project link`"
        class="group block h-full rounded-xl focus-visible:outline-none"
      >
        <PrimeCard class="portfolio-card portfolio-card--interactive">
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
          <template #title>
            {{ p.title }}
          </template>
          <template
            v-if="p.description"
            #content
          >
            <p class="line-clamp-3 text-xs leading-relaxed text-neutral-300">
              {{ p.description }}
            </p>
          </template>
          <template
            v-if="p.tags?.length"
            #footer
          >
            <div class="flex flex-wrap gap-1.5">
              <PrimeTag
                v-for="tag in p.tags"
                :key="tag"
                :value="tag"
                severity="secondary"
                rounded
                class="portfolio-tag"
              />
            </div>
          </template>
        </PrimeCard>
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
