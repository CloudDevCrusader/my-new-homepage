<script setup lang="ts">
const props = defineProps<{
  page: ImportedPage & { title: string }
  backTo?: '/works' | '/writing'
}>()

const { t } = useI18n()

// D-07: only render images that come from the local /notion/ asset pipeline.
const images = computed<string[]>(() =>
  ((props.page?.images ?? []) as string[]).filter(src => typeof src === 'string' && src.startsWith('/notion/')),
)
const link = computed<string | undefined>(() => {
  const l = props.page?.link || props.page?.url
  return typeof l === 'string' && /^https?:\/\//.test(l) ? l : undefined
})
const linkLabel = computed<string>(() => {
  if (!link.value)
    return ''
  try {
    const host = new URL(link.value).hostname.replace(/^www\./, '')
    return `Open on ${host}`
  }
  catch {
    return 'Open external link'
  }
})
const backLabel = computed(() =>
  props.backTo === '/writing' ? t('navigation.writing') : t('navigation.works'),
)
</script>

<template>
  <article class="mx-auto mt-4 flex max-w-4xl flex-col gap-6 p-7 sm:mt-20">
    <NuxtLinkLocale
      v-if="backTo"
      :to="backTo"
      class="inline-flex w-fit items-center gap-1.5 text-sm text-neutral-400 transition-colors hover:text-white"
    >
      <UIcon
        name="lucide:arrow-left"
        class="size-4"
        aria-hidden="true"
      />
      <span>{{ backLabel }}</span>
    </NuxtLinkLocale>

    <header class="flex flex-col gap-3">
      <h1 class="font-newsreader italic text-white-shadow text-4xl">
        {{ page.title }}
      </h1>
      <p
        v-if="page.description"
        class="text-sm leading-relaxed text-neutral-300"
      >
        {{ page.description }}
      </p>
      <p
        v-if="page.date"
        class="font-mono text-xs uppercase tracking-wider text-neutral-400"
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
          class="rounded-full border border-white/10 px-3 py-0.5 text-xs text-neutral-300"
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
        class="inline-flex w-fit items-center gap-1.5 text-sm text-white/85 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
      >
        <span>{{ linkLabel }}</span>
        <UIcon
          name="lucide:external-link"
          class="size-3.5"
          aria-hidden="true"
        />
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
        class="aspect-video w-full rounded-lg border border-white/10 bg-zinc-900/60 object-cover"
      >
    </div>

    <div class="text-sm leading-relaxed text-neutral-300 [&_a]:break-words [&_a]:text-white/85 [&_a]:underline [&_a]:decoration-white/30 [&_a]:underline-offset-4 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-white/90 [&_h3]:mt-4 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-white/85 [&_hr]:my-6 [&_hr]:border-white/10 [&_img]:my-4 [&_img]:max-h-96 [&_img]:w-auto [&_img]:max-w-full [&_img]:rounded-lg [&_img]:border [&_img]:border-white/10 [&_img]:object-contain [&_li]:ml-4 [&_li]:list-disc [&_p]:mt-2 [&_strong]:text-white/90 [&_ul]:mt-2">
      <ContentRenderer :value="page" />
    </div>
  </article>
</template>
