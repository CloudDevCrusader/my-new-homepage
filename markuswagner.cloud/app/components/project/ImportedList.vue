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
    class="grid gap-4 sm:grid-cols-2"
  >
    <li
      v-for="p in projects"
      :key="p.path"
    >
      <NuxtLink
        :to="localePath(`${base}/${slugOf(p)}`)"
        :aria-label="`${p.title} project link`"
        class="group flex h-full flex-col gap-2.5 rounded-xl border border-white/10 bg-zinc-900/70 p-4 shadow-2xl shadow-zinc-950/50 backdrop-blur-sm transition-colors hover:border-white/25 hover:bg-zinc-900"
      >
        <img
          v-if="firstImage(p)"
          :src="firstImage(p)"
          :alt="p.title"
          loading="lazy"
          class="aspect-video w-full rounded-lg border border-white/5 object-cover"
        >
        <span class="text-base font-semibold text-white/90 group-hover:text-white">{{ p.title }}</span>
        <span
          v-if="p.description"
          class="line-clamp-3 text-xs leading-relaxed text-neutral-300"
        >{{ p.description }}</span>
        <span
          v-if="p.tags?.length"
          class="mt-auto flex flex-wrap gap-1.5 pt-1"
        >
          <span
            v-for="tag in p.tags"
            :key="tag"
            class="rounded-full border border-white/10 px-2.5 py-0.5 text-xs text-neutral-400"
          >{{ tag }}</span>
        </span>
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
