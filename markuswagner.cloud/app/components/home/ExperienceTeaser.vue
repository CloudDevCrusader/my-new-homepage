<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <section
    data-aos="fade-up"
    data-aos-id="experience-teaser"
    class="flex w-full flex-col gap-4"
  >
    <h2 class="font-newsreader italic text-white-shadow text-2xl">
      {{ t('navigation.experience') }}
    </h2>
    <ExperienceTimeline
      :limit="3"
      compact
      :reveal="false"
    />
    <NuxtLinkLocale
      to="/experience"
      class="w-fit cursor-pointer font-newsreader italic text-white-shadow"
    >
      {{ t('global.see_more') }} {{ t('navigation.experience') }}
    </NuxtLinkLocale>
  </section>
</template>
