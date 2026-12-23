<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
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
    <UButton
      :to="localePath('/experience')"
      variant="link"
      color="primary"
      trailing-icon="lucide:arrow-right"
      class="group w-fit px-0 font-newsreader text-base italic"
      :ui="{ trailingIcon: 'transition-transform duration-200 motion-safe:group-hover:translate-x-1 motion-reduce:transition-none' }"
      :label="`${t('global.see_more')} ${t('navigation.experience')}`"
    />
  </section>
</template>
