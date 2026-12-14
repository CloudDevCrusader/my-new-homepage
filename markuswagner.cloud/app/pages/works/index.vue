<script setup lang="ts">
const { locale, t } = useI18n()
const { data: projects } = await useAsyncData(`works-list-source-${locale.value}`, () =>
  queryImportedProjectsWithSource(locale.value, 'company'),
)

useSeoMeta({
  title: () => t('navigation.works'),
  description: () => t('global.app_description'),
  robots: () => projects.value?.hasFallback ? 'noindex, follow' : 'index, follow',
})
</script>

<template>
  <section class="portfolio-shell">
    <h1 class="font-newsreader italic text-white-shadow text-4xl">
      {{ t('navigation.works') }}
    </h1>
    <PrimeDivider class="portfolio-divider" />
    <ProjectImportedList
      kind="company"
      base="/works"
    />
  </section>
</template>
