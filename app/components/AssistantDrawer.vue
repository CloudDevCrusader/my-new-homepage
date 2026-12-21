<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { extractAssistantMessageText } from '~/utils/assistantMarkdown'

const { locale } = useI18n()
const localePath = useLocalePath()
const withBase = useAssetPath()
const { enabled: assistantEnabled, input, submitQuestion, stop, regenerate, messages, status, error } = usePortfolioAssistant()
const isBusy = computed(() => status.value === 'submitted' || status.value === 'streaming')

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
    streaming: { en: 'Assistant is generating a response.', de: 'Assistent generiert eine Antwort.' },
    errorTitle: { en: 'Assistant temporarily unavailable', de: 'Assistent vorübergehend nicht verfügbar' },
    retry: { en: 'Retry', de: 'Erneut versuchen' },
    contactLink: { en: 'Contact page', de: 'Kontaktseite' },
    disabledNotice: { en: 'AI assistant is not configured. Visit the contact page or read the CV.', de: 'KI-Assistent ist nicht konfiguriert. Besuchen Sie die Kontaktseite oder lesen Sie den Lebenslauf.' },
    disabledTitle: { en: 'AI assistant unavailable', de: 'KI-Assistent nicht verfügbar' },
  }
  return strings[key]?.[locale.value] ?? strings[key]?.en ?? key
}

function handleSubmit() {
  showError.value = false
  submitQuestion()
}

function handlePrimaryAction() {
  if (isBusy.value) {
    stop()
    return
  }
  handleSubmit()
}

function handleRetry() {
  showError.value = false
  regenerate()
}

watch(error, () => {
  if (error.value) {
    showError.value = true
    errorMessage.value = error.value?.message ?? t('errorTitle')
  }
})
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
        @click="isOpen = true"
      />
    </div>

    <USlideover
      v-model:open="isOpen"
      :title="t('aiBadge')"
      :description="assistantEnabled ? t('firstNoticeEn') : t('disabledNotice')"
      side="right"
    >
      <template #title>
        <div class="flex items-center gap-2">
          <UBadge
            color="primary"
            variant="subtle"
            size="sm"
            icon="lucide:bot"
            :label="t('aiBadge')"
          />
        </div>
      </template>

      <template #body>
        <template v-if="assistantEnabled">
          <UAlert
            color="warning"
            variant="subtle"
            icon="lucide:info"
            :title="t('firstNoticeEn')"
            :description="t('dsgvoHint')"
            class="mb-4"
          />

          <div class="relative">
            <div class="max-h-[55vh] space-y-4 overflow-y-auto">
              <div
                v-for="(msg, idx) in messages"
                :key="idx"
                :class="msg.role === 'user' ? 'ml-auto' : 'mr-auto'"
              >
                <div
                  v-if="msg.role === 'user'"
                  class="max-w-[90%] rounded-2xl rounded-tl-none bg-primary p-3 text-sm text-inverted"
                >
                  {{ extractAssistantMessageText(msg) }}
                </div>
                <div
                  v-else
                  class="max-w-[90%] rounded-2xl rounded-tr-none bg-elevated p-3 text-sm text-default ring ring-default"
                >
                  <AssistantMessage
                    :text="extractAssistantMessageText(msg)"
                    :streaming="status === 'streaming' && idx === messages.length - 1"
                  />
                </div>
              </div>
            </div>

            <!-- Decorative waiting layer before first token: hidden from assistive tech and non-blocking. -->
            <div
              v-if="status === 'submitted'"
              data-streaming-mask
              class="pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg bg-default/60 backdrop-blur-[2px]"
              aria-hidden="true"
            >
              <LoadingSpinner
                size="md"
                color="primary"
                decorative
              />
            </div>

            <!-- Non-obscuring inline indicator while tokens stream into the response. -->
            <div
              v-else-if="status === 'streaming'"
              data-streaming-indicator
              class="mt-3 flex items-center gap-2 text-xs text-muted"
              aria-hidden="true"
            >
              <LoadingSpinner
                size="sm"
                color="primary"
                decorative
                :label="t('streaming')"
              />
            </div>

            <!-- Polite live region outside the aria-hidden layers. -->
            <div
              v-if="isBusy"
              role="status"
              aria-live="polite"
              class="sr-only"
            >
              {{ t('streaming') }}
            </div>
          </div>

          <UAlert
            v-if="showError"
            color="error"
            variant="subtle"
            icon="lucide:alert-circle"
            :title="errorMessage"
            class="mt-4"
          >
            <template #actions>
              <UButton
                variant="link"
                color="error"
                size="xs"
                :label="t('retry')"
                @click="handleRetry"
              />
              <UButton
                :to="localePath('/contact')"
                variant="link"
                color="neutral"
                size="xs"
                :label="t('contactLink')"
              />
            </template>
          </UAlert>
        </template>

        <div
          v-else
          data-testid="assistant-fallback"
          class="flex flex-col gap-3"
        >
          <UAlert
            color="warning"
            variant="subtle"
            icon="lucide:info"
            :title="t('disabledTitle')"
            :description="t('disabledNotice')"
          />
          <div class="flex flex-wrap gap-2">
            <UButton
              :to="localePath('/cv')"
              color="neutral"
              variant="outline"
              size="sm"
              label="CV"
            />
            <UButton
              :to="localePath('/contact')"
              color="neutral"
              variant="outline"
              size="sm"
              label="Contact"
            />
            <UButton
              :to="withBase('/llms.txt')"
              external
              target="_blank"
              rel="noopener"
              color="neutral"
              variant="outline"
              size="sm"
              label="llms.txt"
            />
            <UButton
              :to="withBase('/llms-full.txt')"
              external
              target="_blank"
              rel="noopener"
              color="neutral"
              variant="outline"
              size="sm"
              label="llms-full.txt"
            />
          </div>
        </div>
      </template>

      <template
        v-if="assistantEnabled"
        #footer
      >
        <div class="flex w-full gap-2">
          <UInput
            v-model="input"
            :placeholder="t('placeholder')"
            class="flex-1"
            :disabled="status !== 'ready'"
            @keydown.enter="handleSubmit"
          />
          <UButton
            color="primary"
            :disabled="!isBusy && (status !== 'ready' || !input.trim())"
            size="sm"
            :label="isBusy ? t('stop') : t('send')"
            @click="handlePrimaryAction"
          />
        </div>
      </template>
    </USlideover>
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
