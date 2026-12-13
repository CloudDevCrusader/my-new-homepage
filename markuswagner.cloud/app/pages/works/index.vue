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
  <section class="mx-auto mt-4 flex max-w-4xl flex-col gap-6 p-7 sm:mt-20">
    <h1 class="font-newsreader italic text-white-shadow text-4xl">
      {{ t('navigation.works') }}
    </h1>
    <Divider />
    <ProjectImportedList
      kind="company"
      base="/works"
    />
  </section>
</template>
