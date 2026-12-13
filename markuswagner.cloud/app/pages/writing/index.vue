<script setup lang="ts">
const { locale, t } = useI18n()
const { data: projects } = await useAsyncData(`writing-list-source-${locale.value}`, () =>
  queryImportedProjectsWithSource(locale.value, 'personal'),
)

useHead({
  meta: [{ name: 'robots', content: () => projects.value?.hasFallback ? 'noindex, follow' : 'index, follow' }],
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <h1 class="text-3xl font-semibold text-white/90">
      {{ t('navigation.writing') }}
    </h1>
    <ProjectImportedList
      kind="personal"
      base="/writing"
    />
  </div>
</template>
