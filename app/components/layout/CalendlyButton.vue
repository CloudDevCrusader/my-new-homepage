<script setup lang="ts">
const props = withDefaults(defineProps<{
  offsetForAssistant?: boolean
}>(), {
  offsetForAssistant: false,
})

const { t } = useI18n()
const { showPopupWidget } = useCalendly()

const CALENDLY_URL = 'https://calendly.com/mwa93'

function openCalendly() {
  trackEvent('calendly_open', { source: 'fab' })
  showPopupWidget(CALENDLY_URL)
}
</script>

<template>
  <div
    class="fixed bottom-20 z-[60] sm:bottom-6 print:hidden"
    :class="props.offsetForAssistant ? 'right-20' : 'right-6'"
  >
    <UButton
      data-testid="calendly-fab"
      color="primary"
      variant="solid"
      size="md"
      icon="lucide:calendar"
      :aria-label="t('contact.schedule')"
      :title="t('contact.schedule')"
      class="group rounded-full shadow-lg backdrop-blur-xl transition-[transform,box-shadow,background-color] duration-200 motion-safe:hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/25 motion-safe:active:scale-95 motion-reduce:transition-none focus-inset-ring"
      :ui="{ leadingIcon: 'transition-transform duration-200 motion-safe:group-hover:scale-110 motion-reduce:transition-none' }"
      @click="openCalendly"
    >
      <span class="hidden sm:inline">{{ t('contact.schedule') }}</span>
    </UButton>
  </div>
</template>
