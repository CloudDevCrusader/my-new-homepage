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
    <LayoutPageBreadcrumb :items="[{ label: t('navigation.experience') }]" />
    <header class="flex flex-wrap items-baseline gap-2">
      <h1 class="font-newsreader italic text-white-shadow text-4xl text-highlighted">
        {{ t('navigation.experience') }}
      </h1>
      <UBadge
        v-if="experience?.rows.length"
        :label="String(experience.rows.length)"
        color="primary"
        variant="subtle"
        size="sm"
        class="font-mono"
      />
    </header>
    <USeparator />
    <ExperienceTimeline />
  </section>
</template>
