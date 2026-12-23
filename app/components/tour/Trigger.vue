<script setup lang="ts">
const { t } = useI18n()
const { startTour, isOpen } = useDiscoveryTour()
</script>

<template>
  <UTooltip
    :text="t('tour.trigger_tooltip')"
    :content="{ side: 'bottom', sideOffset: 8 }"
  >
    <UButton
      data-testid="tour-trigger"
      type="button"
      color="neutral"
      variant="subtle"
      size="sm"
      square
      icon="lucide:compass"
      :aria-label="t('tour.trigger_label')"
      :aria-expanded="isOpen"
      class="group backdrop-blur-xl transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none motion-reduce:duration-0"
      :ui="{ leadingIcon: 'transition-transform duration-200 motion-safe:group-hover:rotate-12 motion-reduce:transition-none motion-reduce:duration-0' }"
      @click="startTour()"
    />
  </UTooltip>
</template>
