<script setup lang="ts">
const { locale, t } = useI18n()
const localePath = useLocalePath()
const routeLoading = useState<boolean>('route-loading', () => false)
const hydrated = ref(false)

onMounted(() => {
  hydrated.value = true
})

// Featured (discretionary, no new frontmatter field): first 3 company projects by
// `order` plus the first 2 personal projects, instead of a `featured` flag.
const { data: featured, status } = await useAsyncData(`home-featured-${locale.value}`, async () => {
  const [company, personal] = await Promise.all([
    queryImportedProjects(locale.value, 'company'),
    queryImportedProjects(locale.value, 'personal'),
  ])
  return [
    ...company.slice(0, 3).map(project => ({ project, base: '/works' as const })),
    ...personal.slice(0, 2).map(project => ({ project, base: '/writing' as const })),
  ]
})

const showSkeleton = computed(() => status.value === 'pending' || (hydrated.value && routeLoading.value))

function slugOf(path: string) {
  return path.split('/').filter(Boolean).pop() as string
}
</script>

<template>
  <div class="w-full">
    <div
      v-if="showSkeleton"
      data-testid="section-skeleton-projects"
      aria-busy="true"
      class="flex w-full flex-col gap-6 print:hidden"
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
        class="block h-8 w-56 max-w-full animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
      />
      <div class="flex w-full flex-col gap-2">
        <USkeleton
          v-for="idx in 5"
          :key="idx"
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-10 w-full animate-pulse rounded-lg bg-accented motion-reduce:animate-none print:hidden"
        />
      </div>
    </div>

    <section
      v-show="!showSkeleton"
      data-aos="fade-up"
      data-aos-id="projects"
      class="flex w-full flex-col gap-6"
    >
      <h2 class="font-newsreader italic text-white-shadow text-2xl">
        {{ t('navigation.works') }} &amp; {{ t('navigation.writing') }}
      </h2>

      <ul
        v-if="featured?.length"
        class="flex w-full flex-col gap-2"
      >
        <li
          v-for="item in featured"
          :key="item.project.path"
        >
          <NuxtLinkLocale
            :to="`${item.base}/${slugOf(item.project.path)}`"
            class="group flex flex-col gap-1 rounded-lg border border-transparent px-4 py-2.5 transition-[background-color,border-color,color] duration-200 motion-reduce:transition-none hover:border-default hover:bg-elevated focus-inset-ring sm:flex-row sm:items-center sm:gap-2"
          >
            <span class="font-medium text-highlighted transition-colors duration-200 motion-reduce:transition-none group-hover:text-primary sm:whitespace-nowrap">
              {{ item.project.title }}
            </span>
            <USeparator class="mx-2 hidden flex-1 opacity-60 transition-opacity duration-200 motion-reduce:transition-none group-hover:opacity-100 sm:block" />
            <div class="flex items-center gap-2 sm:shrink-0">
              <span
                v-if="item.project.tags?.length"
                class="text-sm text-muted sm:whitespace-nowrap"
              >
                {{ item.project.tags.slice(0, 3).join(' · ') }}
              </span>
              <UIcon
                name="lucide:arrow-up-right"
                class="hidden size-4 shrink-0 -translate-x-1 text-primary opacity-0 transition-[opacity,transform] duration-200 motion-reduce:transition-none motion-reduce:translate-x-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 sm:inline-block"
                aria-hidden="true"
              />
            </div>
          </NuxtLinkLocale>
        </li>
      </ul>

      <div class="flex flex-wrap gap-6">
        <UButton
          :to="localePath('/works')"
          variant="link"
          color="primary"
          trailing-icon="lucide:arrow-right"
          class="group px-0 font-newsreader text-base italic"
          :ui="{ trailingIcon: 'transition-transform duration-200 motion-safe:group-hover:translate-x-1 motion-reduce:transition-none' }"
          :label="`${t('global.see_more')} ${t('navigation.works')}`"
        />
        <UButton
          :to="localePath('/writing')"
          variant="link"
          color="primary"
          trailing-icon="lucide:arrow-right"
          class="group px-0 font-newsreader text-base italic"
          :ui="{ trailingIcon: 'transition-transform duration-200 motion-safe:group-hover:translate-x-1 motion-reduce:transition-none' }"
          :label="`${t('global.see_more')} ${t('navigation.writing')}`"
        />
      </div>
    </section>
  </div>
</template>
