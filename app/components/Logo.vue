<script setup lang="ts">
const { profile } = useAppConfig()
const { t } = useI18n()
</script>

<template>
  <NuxtLinkLocale
    to="/"
    class="flex shrink-0 items-center"
    :aria-label="t('global.back_to_home')"
  >
    <span class="text-lg font-semibold text-highlighted transition-colors duration-200 hover:text-primary">
      {{ profile.name }}
    </span>
  </NuxtLinkLocale>
</template>
