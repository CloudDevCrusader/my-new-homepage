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
    <LayoutPageBreadcrumb :items="[{ label: t('navigation.works') }]" />
    <header class="flex flex-wrap items-baseline gap-2">
      <h1 class="font-newsreader italic text-white-shadow text-4xl text-highlighted">
        {{ t('navigation.works') }}
      </h1>
      <UBadge
        v-if="projects?.rows.length"
        :label="String(projects.rows.length)"
        color="primary"
        variant="subtle"
        size="sm"
        class="font-mono"
      />
    </header>
    <USeparator />
    <ProjectImportedList
      kind="company"
      base="/works"
    />
  </section>
</template>
