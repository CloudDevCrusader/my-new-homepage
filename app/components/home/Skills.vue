<script setup lang="ts">
const { locale, t } = useI18n()
const routeLoading = useState<boolean>('route-loading', () => false)
const hydrated = ref(false)

onMounted(() => {
  hydrated.value = true
})

const { data: skills, status } = await useAsyncData(`home-skills-${locale.value}`, async () => {
  const rows = await queryImportedList('skills', locale.value)
  return rows[0] ?? null
})

const showSkeleton = computed(() => status.value === 'pending' || (hydrated.value && routeLoading.value))
</script>

<template>
  <div
    v-if="showSkeleton || skills"
    class="w-full"
  >
    <div
      v-if="showSkeleton"
      data-testid="section-skeleton-skills"
      aria-busy="true"
      class="flex w-full flex-col gap-4 print:hidden"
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
        class="block h-8 w-32 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
      />
      <div class="flex w-full flex-col gap-2">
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
          class="block h-4 w-3/4 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
        />
      </div>
    </div>

    <section
      v-if="skills"
      v-show="!showSkeleton"
      data-aos="fade-up"
      data-aos-id="skills"
      class="flex w-full flex-col gap-4"
    >
      <h2 class="font-newsreader italic text-white-shadow text-2xl">
        {{ skills.title }}
      </h2>
      <div class="portfolio-prose portfolio-prose--compact">
        <ContentRenderer :value="skills" />
      </div>
    </section>
  </div>
</template>
