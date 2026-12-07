<script setup lang="ts">
const { t } = useI18n()

useSeoMeta({
  title: () => t('navigation.experience'),
  description: () => t('navigation.experience'),
})
</script>

<template>
  <div class="mx-auto flex max-w-4xl flex-col gap-6 p-7">
    <h1 class="font-newsreader italic text-white-shadow text-4xl">
      {{ t('navigation.experience') }}
    </h1>
    <Divider />
    <ExperienceTimeline />
  </div>
</template>
