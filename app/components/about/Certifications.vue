<script setup lang="ts">
const { locale } = useI18n()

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
      class="flex flex-col gap-3"
    >
      <h2 class="font-newsreader text-3xl italic text-white-shadow">
        Education
      </h2>
      <div class="flex flex-col gap-6">
        <div
          v-for="entry in education"
          :key="entry.path"
          class="portfolio-prose portfolio-prose--compact"
        >
          <ContentRenderer :value="entry" />
        </div>
      </div>
    </section>

    <section
      v-if="certifications?.length"
      class="flex flex-col gap-3"
    >
      <h2 class="font-newsreader text-3xl italic text-white-shadow">
        Certifications
      </h2>
      <div class="flex flex-col gap-6">
        <div
          v-for="entry in certifications"
          :key="entry.path"
          class="portfolio-prose portfolio-prose--compact"
        >
          <ContentRenderer :value="entry" />
        </div>
      </div>
    </section>
  </div>
</template>
