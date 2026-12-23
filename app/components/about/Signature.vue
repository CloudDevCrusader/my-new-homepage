<script setup lang="ts">
const withBase = useAssetPath()
</script>

<template>
  <span class="inline-block">
    <img
      :src="withBase('/assets/mw-sign-dark.svg')"
      alt="Markus Wagner signature"
      class="w-full dark:hidden"
    >
    <img
      :src="withBase('/assets/mw-sign-light.svg')"
      alt="Markus Wagner signature"
      class="hidden w-full dark:block"
    >
  </span>
</template>
