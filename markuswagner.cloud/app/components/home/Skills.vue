<script setup lang="ts">
const { locale } = useI18n()

const { data: skills } = await useAsyncData(`home-skills-${locale.value}`, async () => {
  const rows = await queryImportedList('skills', locale.value)
  return rows[0] ?? null
})
</script>

<template>
  <section
    v-if="skills"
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
</template>
