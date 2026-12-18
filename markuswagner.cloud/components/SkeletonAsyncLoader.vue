<script setup lang="ts">
defineProps<{
  loading?: boolean
}>()
</script>

<template>
  <div
    v-if="loading"
    class="flex flex-col gap-2 rounded-md bg-elevated p-4"
  >
    <slot>
      <div class="flex gap-2">
        <USkeleton class="h-4 w-80" />
        <USkeleton class="h-4 w-30" />
        <USkeleton class="h-4 w-20" />
      </div>
      <div class="flex gap-2">
        <USkeleton class="h-4 w-50" />
        <USkeleton class="h-4 w-24" />
      </div>
      <USkeleton class="h-4 w-96 max-w-full" />
      <div class="flex gap-2">
        <USkeleton class="h-4 w-40" />
        <USkeleton class="h-4 w-40" />
      </div>
    </slot>
  </div>
  <slot v-else />
</template>
