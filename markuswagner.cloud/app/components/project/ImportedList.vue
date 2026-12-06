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
  <ul class="grid gap-4 sm:grid-cols-2">
    <li
      v-for="p in projects"
      :key="p.path"
    >
      <NuxtLink
        :to="localePath(`${base}/${slugOf(p)}`)"
        :aria-label="p.title + ' project link'"
        class="group flex h-full flex-col gap-2 rounded-lg border border-white/10 bg-zinc-900/80 p-3 shadow-2xl shadow-zinc-950/50 backdrop-blur-sm"
      >
        <img
          v-if="firstImage(p)"
          :src="firstImage(p)"
          :alt="p.title"
          loading="lazy"
          class="h-40 w-full rounded-lg object-cover"
        >
        <span class="text-sm font-semibold text-white/90">{{ p.title }}</span>
        <span
          v-if="p.description"
          class="text-xs text-neutral-400"
        >{{ p.description }}</span>
        <span
          v-if="p.tags?.length"
          class="flex flex-wrap gap-1"
        >
          <span
            v-for="tag in p.tags"
            :key="tag"
            class="rounded-full border border-white/10 px-2 text-xs text-neutral-500"
          >{{ tag }}</span>
        </span>
      </NuxtLink>
    </li>
  </ul>
</template>
