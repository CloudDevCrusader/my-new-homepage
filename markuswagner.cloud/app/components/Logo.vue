<script setup lang="ts">
defineProps({
  isText: {
    type: Boolean,
    default: true,
  },
})
</script>

<template>
  <NuxtLinkLocale
    to="/"
    class="flex shrink-0 items-center"
    aria-label="Go back to home page"
  >
    <span class="text-lg font-semibold text-highlighted transition-colors hover:text-primary">
      Markus Wagner
    </span>
  </NuxtLinkLocale>
</template>
