<script setup lang="ts">
const { locale, t } = useI18n()
const { data: projects } = await useAsyncData(`works-list-source-${locale.value}`, () =>
  queryImportedProjectsWithSource(locale.value, 'company'),
)

useHead({
  meta: [{ name: 'robots', content: () => projects.value?.hasFallback ? 'noindex, follow' : 'index, follow' }],
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <h1 class="text-3xl font-semibold text-white/90">
      {{ t('navigation.works') }}
    </h1>
    <ProjectImportedList
      kind="company"
      base="/works"
    />
  </div>
</template>
