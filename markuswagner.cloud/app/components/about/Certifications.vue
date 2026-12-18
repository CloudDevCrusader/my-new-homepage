<script setup lang="ts">
const { locale } = useI18n()

const { data: education } = await useAsyncData(`about-education-${locale.value}`, () =>
  queryImportedList('education', locale.value),
)

const { data: certifications } = await useAsyncData(`about-certifications-${locale.value}`, () =>
  queryImportedList('certifications', locale.value),
)

const contentClasses = 'text-sm leading-relaxed text-neutral-300 [&_a]:break-words [&_a]:text-white/80 [&_a]:underline [&_h2]:mt-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-white/85 [&_h3]:mt-3 [&_h3]:font-semibold [&_h3]:text-white/85 [&_hr]:my-6 [&_hr]:border-white/10 [&_img]:my-3 [&_img]:max-h-48 [&_img]:w-auto [&_img]:max-w-full [&_img]:rounded-lg [&_img]:border [&_img]:border-white/10 [&_img]:object-contain [&_li]:ml-4 [&_li]:list-disc [&_p]:mt-1 [&_strong]:text-white/90 [&_ul]:mt-1'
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
          :class="contentClasses"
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
          :class="contentClasses"
        >
          <ContentRenderer :value="entry" />
        </div>
      </div>
    </section>
  </div>
</template>
