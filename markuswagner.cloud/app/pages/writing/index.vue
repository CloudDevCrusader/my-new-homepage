<script setup lang="ts">
const { locale, t } = useI18n()
const { data: projects } = await useAsyncData(`writing-list-source-${locale.value}`, () =>
  queryImportedProjectsWithSource(locale.value, 'personal'),
)

useSeoMeta({
  title: () => t('navigation.writing'),
  description: () => t('global.app_description'),
  robots: () => projects.value?.hasFallback ? 'noindex, follow' : 'index, follow',
})
</script>

<template>
  <section class="portfolio-shell">
    <h1 class="font-newsreader italic text-white-shadow text-4xl">
      {{ t('navigation.writing') }}
    </h1>
    <PrimeDivider class="portfolio-divider" />
    <ProjectImportedList
      kind="personal"
      base="/writing"
    />
  </section>
</template>
