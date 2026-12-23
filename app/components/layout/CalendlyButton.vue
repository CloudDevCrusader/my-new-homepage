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
      class="rounded-full shadow-lg backdrop-blur-xl focus-inset-ring"
      @click="openCalendly"
    >
      <span class="hidden sm:inline">{{ t('contact.schedule') }}</span>
    </UButton>
  </div>
</template>
