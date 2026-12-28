<script setup lang="ts">
const props = withDefaults(defineProps<{
  page: ImportedPage & { title: string }
  backTo?: '/works' | '/writing'
  loading?: boolean
}>(), {
  loading: false,
})

const { t } = useI18n()
const localePath = useLocalePath()
const routeLoading = useState<boolean>('route-loading', () => false)
const hydrated = ref(false)

onMounted(() => {
  hydrated.value = true
})

const showSkeleton = computed(() => props.loading || (hydrated.value && routeLoading.value))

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
    return t('global.open_on_host', { host })
  }
  catch {
    return t('global.open_external')
  }
})
const backLabel = computed(() =>
  props.backTo === '/writing' ? t('navigation.writing') : t('navigation.works'),
)
const breadcrumbItems = computed(() => {
  const items: Array<{ label: string, to?: string, icon?: string }> = [
    { label: t('navigation.home'), to: localePath('/'), icon: 'lucide:home' },
  ]
  if (props.backTo) {
    items.push({ label: backLabel.value, to: localePath(props.backTo) })
  }
  items.push({ label: props.page.title })
  return items
})
</script>

<template>
  <article class="portfolio-shell">
    <div
      v-if="showSkeleton"
      data-testid="section-skeleton-detail"
      aria-busy="true"
      class="flex flex-col gap-6 print:hidden"
    >
      <span
        role="status"
        aria-live="polite"
        class="sr-only"
      >{{ t('global.section_loading') }}</span>
      <USkeleton
        as="span"
        role="presentation"
        aria-hidden="true"
        class="block h-4 w-48 max-w-full animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
      />
      <USkeleton
        as="span"
        role="presentation"
        aria-hidden="true"
        class="block h-10 w-2/3 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
      />
      <div class="flex flex-col gap-2">
        <USkeleton
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-4 w-full animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
        />
        <USkeleton
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-4 w-4/5 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
        />
      </div>
      <div class="flex flex-wrap gap-2">
        <USkeleton
          v-for="idx in 3"
          :key="idx"
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-6 w-16 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
        />
      </div>
      <div class="portfolio-grid">
        <USkeleton
          v-for="idx in 2"
          :key="idx"
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block aspect-video w-full animate-pulse rounded-lg bg-accented motion-reduce:animate-none print:hidden"
        />
      </div>
      <div class="flex flex-col gap-2">
        <USkeleton
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-4 w-full animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
        />
        <USkeleton
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-4 w-11/12 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
        />
        <USkeleton
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-4 w-full animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
        />
        <USkeleton
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-4 w-3/4 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
        />
      </div>
    </div>

    <div
      v-show="!showSkeleton"
      class="flex flex-col gap-6"
    >
      <div class="flex flex-wrap items-center justify-between gap-4">
        <UBreadcrumb :items="breadcrumbItems" />
        <UButton
          v-if="backTo"
          :to="localePath(backTo)"
          variant="link"
          color="neutral"
          leading-icon="lucide:arrow-left"
          class="group w-fit px-0"
          :ui="{ leadingIcon: 'transition-transform duration-200 motion-safe:group-hover:-translate-x-1 motion-reduce:transition-none' }"
          :label="backLabel"
        />
      </div>

      <header class="flex flex-col gap-4">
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
          class="group w-fit transition-[transform,box-shadow,background-color] duration-200 motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none"
          :ui="{ trailingIcon: 'transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-reduce:transition-none' }"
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
            wrapper-class="w-full overflow-hidden rounded-lg border border-default"
            img-class="aspect-video w-full bg-elevated object-cover transition-transform duration-300 motion-reduce:transition-none motion-safe:group-hover/zoom:scale-[1.03]"
          />
        </div>

        <div class="portfolio-prose">
          <ContentRenderer :value="page" />
        </div>
      </div>
    </div>
  </article>
</template>
