<script setup lang="ts">
import { ref } from 'vue'

const assistantEnabled = Boolean(useRuntimeConfig().public.assistantEnabled)
const isOpen = ref(false)
const hasOpened = ref(false)

function openDrawer() {
  trackEvent('assistant_open', { enabled: assistantEnabled })
  hasOpened.value = true
  isOpen.value = true
}
</script>

<template>
  <div class="assistant-drawer print:hidden">
    <div class="fixed bottom-20 right-6 z-[70] flex flex-col items-end gap-1 sm:bottom-6">
      <UBadge
        color="primary"
        variant="subtle"
        size="sm"
        aria-label="AI assistant"
        data-testid="ai-art50-badge"
        label="AI"
      />
      <UButton
        data-testid="assistant-trigger"
        color="neutral"
        variant="subtle"
        size="md"
        square
        icon="lucide:bot"
        aria-label="Open AI assistant"
        @click="openDrawer"
      />
    </div>

    <LazyAssistantChatSlideover
      v-if="hasOpened && assistantEnabled"
      v-model:open="isOpen"
    />
    <LazyAssistantFallbackSlideover
      v-else-if="hasOpened"
      v-model:open="isOpen"
    />
  </div>
</template>

<style scoped>
.assistant-drawer {
  position: fixed;
  bottom: 6rem;
  right: 1.5rem;
  z-index: 70;
}
</style>
