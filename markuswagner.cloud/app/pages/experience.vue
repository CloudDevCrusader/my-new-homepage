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
  <div class="mx-auto mt-4 flex max-w-4xl flex-col gap-6 p-7 sm:mt-20">
    <h1 class="font-newsreader italic text-white-shadow text-4xl">
      {{ t('navigation.experience') }}
    </h1>
    <Divider />
    <ExperienceTimeline />
  </div>
</template>
