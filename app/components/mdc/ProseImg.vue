<script setup lang="ts">
const props = defineProps<{
  src?: string
  alt?: string
  width?: string | number
  height?: string | number
}>()

const withBase = useAssetPath()

const safeSrc = computed<string | undefined>(() => {
  const raw = props.src?.trim() ?? ''
  if (!raw)
    return undefined

  const normalized = stripControlAndSpace(raw)
  if (/^https?:\/\//i.test(normalized) || raw.startsWith('//'))
    return undefined
  if (/^(?:javascript|vbscript|data|file):/i.test(normalized) || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(normalized))
    return undefined

  return raw.startsWith('/') ? withBase(raw) : raw
})
</script>

<template>
  <img
    v-if="safeSrc"
    :src="safeSrc"
    :alt="props.alt ?? ''"
    :width="props.width"
    :height="props.height"
    loading="lazy"
    decoding="async"
    class="my-3 max-w-full rounded-lg border border-default object-contain"
  >
</template>
