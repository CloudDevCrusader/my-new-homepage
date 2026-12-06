<script setup lang="ts">
const props = defineProps<{
  page: ImportedPage & { title: string }
}>()

// D-07: only render images that come from the local /notion/ asset pipeline.
const images = computed<string[]>(() =>
  ((props.page?.images ?? []) as string[]).filter(src => typeof src === 'string' && src.startsWith('/notion/')),
)
const link = computed<string | undefined>(() => {
  const l = props.page?.link || props.page?.url
  return typeof l === 'string' && /^https?:\/\//.test(l) ? l : undefined
})
</script>

<template>
  <article class="flex flex-col gap-6">
    <header class="flex flex-col gap-2">
      <h1 class="text-3xl font-semibold text-white/90">
        {{ page.title }}
      </h1>
      <p
        v-if="page.description"
        class="text-muted"
      >
        {{ page.description }}
      </p>
      <p
        v-if="page.date"
        class="text-sm text-neutral-500"
      >
        {{ page.date }}
      </p>
      <ul
        v-if="page.tags?.length"
        class="flex flex-wrap gap-2"
      >
        <li
          v-for="tag in page.tags"
          :key="tag"
          class="rounded-full border border-white/10 px-3 py-0.5 text-xs text-neutral-400"
        >
          {{ tag }}
        </li>
      </ul>
      <ul
        v-if="page.technologies?.length"
        class="flex flex-wrap gap-2"
      >
        <li
          v-for="tech in page.technologies"
          :key="tech"
          class="rounded-full border border-white/5 bg-zinc-900/50 px-3 py-0.5 text-xs text-neutral-300"
        >
          {{ tech }}
        </li>
      </ul>
      <a
        v-if="link"
        :href="link"
        target="_blank"
        rel="noopener noreferrer"
        class="text-sm text-white/80 underline"
      >
        {{ link }}
      </a>
    </header>

    <Divider />

    <div
      v-if="images.length"
      class="grid gap-4 sm:grid-cols-2"
    >
      <img
        v-for="src in images"
        :key="src"
        :src="src"
        :alt="page.title"
        loading="lazy"
        class="w-full rounded-lg border border-white/10 object-cover"
      >
    </div>

    <ContentRenderer :value="page" />
  </article>
</template>
