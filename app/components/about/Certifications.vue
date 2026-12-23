<script setup lang="ts">
const { locale, t } = useI18n()

const { data: education } = await useAsyncData(`about-education-${locale.value}`, () =>
  queryImportedList('education', locale.value),
)

const { data: certifications } = await useAsyncData(`about-certifications-${locale.value}`, () =>
  queryImportedList('certifications', locale.value),
)
</script>

<template>
  <div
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
</template>
