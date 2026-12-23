<script setup lang="ts">
const props = defineProps<{
  src?: string
  alt?: string
  width?: string | number
  height?: string | number
}>()
</script>

<template>
  <ZoomableImage
    :src="props.src"
    :alt="props.alt"
    :thumb-width="800"
    :quality="75"
    zoomable
    wrapper-class="my-3 inline-block max-w-full rounded-lg"
    img-class="max-w-full rounded-lg border border-default object-contain"
  />
</template>
