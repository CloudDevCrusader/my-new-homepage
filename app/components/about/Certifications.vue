<script setup lang="ts">
const { locale, t } = useI18n()
const routeLoading = useState<boolean>('route-loading', () => false)
const hydrated = ref(false)

onMounted(() => {
  hydrated.value = true
})

const { data: education, status: eduStatus } = await useAsyncData(`about-education-${locale.value}`, () =>
  queryImportedList('education', locale.value),
)

const { data: certifications, status: certStatus } = await useAsyncData(`about-certifications-${locale.value}`, () =>
  queryImportedList('certifications', locale.value),
)

const showSkeleton = computed(() =>
  eduStatus.value === 'pending'
  || certStatus.value === 'pending'
  || (hydrated.value && routeLoading.value),
)
</script>

<template>
  <div class="w-full">
    <div
      v-if="showSkeleton"
      data-testid="section-skeleton-certifications"
      aria-busy="true"
      class="flex flex-col gap-4 print:hidden"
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
        class="block h-8 w-40 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
      />
      <USkeleton
        v-for="idx in 2"
        :key="idx"
        as="span"
        role="presentation"
        aria-hidden="true"
        class="block h-24 w-full animate-pulse rounded-xl bg-accented motion-reduce:animate-none print:hidden"
      />
    </div>

    <div
      v-show="!showSkeleton"
      data-aos="fade-up"
      data-aos-id="certifications"
      class="flex flex-col gap-8"
    >
      <section
        v-if="education?.length"
        class="flex flex-col gap-4"
      >
        <h2 class="font-newsreader text-2xl italic text-white-shadow text-highlighted">
          {{ t('cv.sections.education') }}
        </h2>
        <div class="flex flex-col gap-4">
          <UCard
            v-for="entry in education"
            :key="entry.path"
            variant="subtle"
            class="transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none hover:bg-elevated hover:shadow-sm"
          >
            <div class="portfolio-prose portfolio-prose--compact">
              <ContentRenderer :value="entry" />
            </div>
          </UCard>
        </div>
      </section>

      <section
        v-if="certifications?.length"
        class="flex flex-col gap-4"
      >
        <h2 class="font-newsreader text-2xl italic text-white-shadow text-highlighted">
          {{ t('cv.sections.certifications') }}
        </h2>
        <div class="flex flex-col gap-4">
          <UCard
            v-for="entry in certifications"
            :key="entry.path"
            variant="subtle"
            class="transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none hover:bg-elevated hover:shadow-sm"
          >
            <div class="portfolio-prose portfolio-prose--compact">
              <ContentRenderer :value="entry" />
            </div>
          </UCard>
        </div>
      </section>
    </div>
  </div>
</template>
