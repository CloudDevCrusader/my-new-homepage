<script setup lang="ts">
import { ref, watch } from 'vue'

const { locale } = useI18n()
const localePath = useLocalePath()
const runtimeConfig = useRuntimeConfig()
const enabled = Boolean(runtimeConfig.public.assistantEnabled)
const { enabled: assistantEnabled, input, submitQuestion, messages, status, error } = usePortfolioAssistant()

const isOpen = ref(false)
const showError = ref(false)
const errorMessage = ref('')

const t = (key: string) => {
  const strings: Record<string, Record<string, string>> = {
    aiBadge: { en: 'AI Assistant', de: 'KI-Assistent' },
    firstNoticeEn: { en: 'This is an AI assistant generating answers from Markus Wagner’s public portfolio records — not live messages from Markus.', de: 'Dies ist ein KI-Assistent, der Antworten aus Markus Wagners öffentlichen Portfolio-Datensätzen generiert — keine live-Nachrichten von Markus.' },
    dsgvoHint: { en: 'Please do not submit sensitive personal data.', de: 'Bitte senden Sie keine sensiblen persönlichen Daten.' },
    placeholder: { en: 'Ask about Markus’s portfolio...', de: 'Fragen Sie zu Markus’ Portfolio...' },
    send: { en: 'Send', de: 'Senden' },
    stop: { en: 'Stop', de: 'Stop' },
    errorTitle: { en: 'Assistant temporarily unavailable', de: 'Assistent vorübergehend nicht verfügbar' },
    retry: { en: 'Retry', de: 'Erneut versuchen' },
    contactLink: { en: 'Contact page', de: 'Kontaktseite' },
    disabledNotice: { en: 'AI assistant is not configured. Visit the contact page or read the CV.', de: 'KI-Assistent ist nicht konfiguriert. Besuchen Sie die Kontaktseite oder lesen Sie den Lebenslauf.' },
  }
  return strings[key]?.[locale.value] ?? strings[key]?.en ?? key
}

function handleSubmit() {
  showError.value = false
  submitQuestion()
}

watch(error, () => {
  if (error.value) {
    showError.value = true
    errorMessage.value = error.value?.message ?? t('errorTitle')
  }
})
</script>

<template>
  <div v-if="enabled" class="assistant-drawer print:hidden">
    <div class="fixed bottom-20 right-6 z-[70] flex flex-col items-end gap-1 sm:bottom-6">
      <UBadge size="sm" variant="subtle" aria-label="AI assistant">
        AI
      </UBadge>
      <UButton
        size="sm"
        variant="background"
        @click="isOpen = true"
        aria-label="Open AI assistant"
      >
        <UIcon name="lucide:bot" class="size-5" />
      </UButton>
    </div>

    <UDialog v-model:open="isOpen" :close-on-click-outside="true">
      <template #header>
        <div class="flex items-center gap-2">
          <UBadge variant="destructive" size="sm" class="flex-shrink-0">
            🤖 {{ t('aiBadge') }}
          </UBadge>
          <span class="font-semibold">
            {{ t('aiBadge') }}
          </span>
        </div>
      </template>

      <div class="p-4">
        <div class="mb-4 p-3 rounded-lg border border-amber-500/30 bg-amber-500/5 text-amber-200 text-sm">
          <p class="font-medium">
            {{ t('firstNoticeEn') }}
          </p>
          <p class="text-amber-300 text-xs mt-1">
            {{ t('dsgvoHint') }}
          </p>
        </div>

        <div class="h-64 overflow-y-auto mb-4 space-y-4">
          <div v-for="(msg, idx) in messages" :key="idx" :class="msg.role === 'user' ? 'ml-auto' : 'mr-auto'">
            <div
              v-if="msg.role === 'user'"
              class="p-3 rounded-2xl rounded-tl-none bg-primary text-primary-foreground text-sm max-w-[90%]"
            >
              {{ msg.content }}
            </div>
            <div
              v-else class="p-3 rounded-2xl rounded-tr-none bg-muted text-sm max-w-[90%]"
            >
              <AssistantMessage :text="msg.content" />
            </div>
          </div>
        </div>

        <div
          v-if="showError"
          class="mb-4 p-3 rounded-lg border border-destructive/50 bg-destructive/10 text-destructive text-sm flex items-start gap-2"
        >
          <UIcon name="lucide:alert-circle" class="size-4 shrink-0 mt-0.5" />
          <div>
            <p class="font-medium">
              {{ errorMessage }}
            </p>
            <button
              @click="handleSubmit"
              class="mt-1 text-xs underline hover:text-white"
            >
              {{ t('retry') }}
            </button>
            <NuxtLink
              :to="localePath(`/contact`)"
              class="mt-1 text-xs underline hover:text-white"
            >
              {{ t('contactLink') }}
            </NuxtLink>
          </div>
        </div>

        <div class="flex gap-2">
          <UInput
            v-model="input"
            :placeholder="t('placeholder')"
            class="flex-1"
            @keydown.enter="handleSubmit"
            :disabled="status.value !== 'ready'"
          />
          <UButton
            :disabled="status.value !== 'ready' || !input.value"
            @click="handleSubmit"
            size="sm"
          >
            {{ status.value === 'streaming' ? t('stop') : t('send') }}
          </UButton>
        </div>

        <div v-if="!assistantEnabled" class="mt-3 text-xs text-muted-foreground">
          {{ t('disabledNotice') }}
        </div>
      </div>
    </UDialog>
  </div>
</template>

<style scoped>
.assistant-drawer {
  position: fixed;
  bottom: 6rem;
  right: 1.5rem;
  z-index: 70;
}

.prose-invert code {
  color: inherit;
}
</style>
