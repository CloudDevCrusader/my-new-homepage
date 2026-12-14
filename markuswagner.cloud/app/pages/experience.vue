<script setup lang="ts">
const { locale, t } = useI18n()
const { data: experience } = await useAsyncData(`experience-source-${locale.value}`, () =>
  queryImportedListWithSource('experience', locale.value),
)

useSeoMeta({
  title: () => t('navigation.experience'),
  description: () => t('global.app_description'),
  robots: () => experience.value?.hasFallback ? 'noindex, follow' : 'index, follow',
})
</script>

<template>
  <section class="portfolio-shell">
    <h1 class="font-newsreader italic text-white-shadow text-4xl">
      {{ t('navigation.experience') }}
    </h1>
    <PrimeDivider class="portfolio-divider" />
    <ExperienceTimeline />
  </section>
</template>
