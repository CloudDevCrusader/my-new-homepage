<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <section class="flex w-full flex-col gap-4">
    <h3 class="font-newsreader italic text-white-shadow text-xl">
      {{ t('navigation.experience') }}
    </h3>
    <ExperienceTimeline :limit="3" />
    <NuxtLinkLocale
      to="/experience"
      class="cursor-pointer font-newsreader italic text-white-shadow"
    >
      {{ t('global.see_more') }}
    </NuxtLinkLocale>
  </section>
</template>
