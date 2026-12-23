<script setup lang="ts">
const props = defineProps<{
  page: ImportedPage & { title: string }
  backTo?: '/works' | '/writing'
}>()

const { t } = useI18n()
const localePath = useLocalePath()

// D-07: only render images that come from the local /notion/ asset pipeline.
const images = computed<string[]>(() =>
  ((props.page?.images ?? []) as string[])
    .filter(src => typeof src === 'string' && src.startsWith('/notion/')),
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
  <article class="portfolio-shell">
    <UButton
      v-if="backTo"
      :to="localePath(backTo)"
      variant="link"
      color="neutral"
      leading-icon="lucide:arrow-left"
      class="w-fit px-0"
      :label="backLabel"
    />

    <header class="flex flex-col gap-3">
      <h1 class="font-newsreader italic text-white-shadow text-4xl text-highlighted">
        {{ page.title }}
      </h1>
      <p
        v-if="page.description"
        class="text-sm leading-relaxed text-toned"
      >
        {{ page.description }}
      </p>
      <p
        v-if="page.date"
        class="font-mono text-xs uppercase tracking-wider text-muted"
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
        >
          <UBadge
            :label="tag"
            color="neutral"
            variant="subtle"
            size="sm"
          />
        </li>
      </ul>
      <ul
        v-if="page.technologies?.length"
        class="flex flex-wrap gap-2"
      >
        <li
          v-for="tech in page.technologies"
          :key="tech"
        >
          <UBadge
            :label="tech"
            color="primary"
            variant="outline"
            size="sm"
          />
        </li>
      </ul>
      <UButton
        v-if="link"
        :to="link"
        external
        target="_blank"
        rel="noopener noreferrer"
        color="primary"
        variant="subtle"
        size="sm"
        trailing-icon="lucide:external-link"
        class="w-fit"
        :label="linkLabel"
      />
    </header>

    <USeparator />

    <div
      data-aos="fade-up"
      data-aos-id="detail"
      class="flex flex-col gap-6"
    >
      <div
        v-if="images.length"
        class="portfolio-grid"
      >
        <ZoomableImage
          v-for="src in images"
          :key="src"
          :src="src"
          :alt="page.title"
          :thumb-width="640"
          :quality="75"
          zoomable
          wrapper-class="w-full overflow-hidden rounded-lg"
          img-class="aspect-video w-full rounded-lg border border-default bg-elevated object-cover"
        />
      </div>

      <div class="portfolio-prose">
        <ContentRenderer :value="page" />
      </div>
    </div>
  </article>
</template>
