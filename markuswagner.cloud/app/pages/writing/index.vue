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
  <section class="mx-auto mt-4 flex max-w-4xl flex-col gap-6 p-7 sm:mt-20">
    <h1 class="font-newsreader italic text-white-shadow text-4xl">
      {{ t('navigation.writing') }}
    </h1>
    <Divider />
    <ProjectImportedList
      kind="personal"
      base="/writing"
    />
  </section>
</template>
