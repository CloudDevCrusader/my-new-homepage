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
    <div class="text-sm leading-relaxed text-neutral-300 [&_a]:break-words [&_a]:text-white/80 [&_a]:underline [&_aside]:mt-3 [&_aside]:font-semibold [&_aside]:text-white/85 [&_h3]:mt-4 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-white/85 [&_hr]:my-6 [&_hr]:border-white/10 [&_li]:ml-4 [&_li]:list-disc [&_p]:mt-2 [&_strong]:text-white/90 [&_ul]:mt-2">
      <ContentRenderer :value="skills" />
    </div>
  </section>
</template>
