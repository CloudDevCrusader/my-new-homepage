<script setup lang="ts">
import { ref, watch } from 'vue'
import { extractAssistantMessageText } from '~/utils/assistantMarkdown'

const { locale } = useI18n()
const localePath = useLocalePath()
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
        size="sm"
        variant="subtle"
        aria-label="AI assistant"
        data-testid="ai-art50-badge"
      >
        AI
      </UBadge>
      <UButton
        data-testid="assistant-trigger"
        size="sm"
        variant="background"
        aria-label="Open AI assistant"
        @click="isOpen = true"
      >
        <UIcon
          name="lucide:bot"
          class="size-5"
        />
      </UButton>
    </div>

    <UDialog
      v-model:open="isOpen"
      :close-on-click-outside="true"
    >
      <template #header>
        <div class="flex items-center gap-2">
          <UBadge
            variant="destructive"
            size="sm"
            class="flex-shrink-0"
          >
            🤖 {{ t('aiBadge') }}
          </UBadge>
          <span class="font-semibold">
            {{ t('aiBadge') }}
          </span>
        </div>
      </template>

      <div
        v-if="isOpen"
        class="p-4"
      >
        <template v-if="assistantEnabled">
          <div class="mb-4 p-3 rounded-lg border border-amber-500/30 bg-amber-500/5 text-amber-200 text-sm">
            <p class="font-medium">
              {{ t('firstNoticeEn') }}
            </p>
            <p class="text-amber-300 text-xs mt-1">
              {{ t('dsgvoHint') }}
            </p>
          </div>

          <div class="relative mb-4">
            <div class="h-64 overflow-y-auto space-y-4">
              <div
                v-for="(msg, idx) in messages"
                :key="idx"
                :class="msg.role === 'user' ? 'ml-auto' : 'mr-auto'"
              >
                <div
                  v-if="msg.role === 'user'"
                  class="p-3 rounded-2xl rounded-tl-none bg-primary text-primary-foreground text-sm max-w-[90%]"
                >
                  {{ extractAssistantMessageText(msg) }}
                </div>
                <div
                  v-else
                  class="p-3 rounded-2xl rounded-tr-none bg-muted text-sm max-w-[90%]"
                >
                  <AssistantMessage
                    :text="extractAssistantMessageText(msg)"
                    :streaming="status === 'streaming' && idx === messages.length - 1"
                  />
                </div>
              </div>
            </div>

            <!-- Decorative streaming layer: hidden from assistive tech and non-blocking. -->
            <div
              v-if="status === 'streaming'"
              data-streaming-mask
              class="pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg bg-neutral-950/60 backdrop-blur-[2px]"
              aria-hidden="true"
            >
              <span class="h-2 w-2 animate-ping rounded-full bg-white/70 motion-reduce:animate-none" />
            </div>

            <!-- Polite live region outside the aria-hidden layer. -->
            <div
              v-if="status === 'streaming'"
              role="status"
              aria-live="polite"
              class="sr-only"
            >
              {{ t('streaming') }}
            </div>
          </div>

          <div
            v-if="showError"
            class="mb-4 p-3 rounded-lg border border-destructive/50 bg-destructive/10 text-destructive text-sm flex items-start gap-2"
          >
            <UIcon
              name="lucide:alert-circle"
              class="size-4 shrink-0 mt-0.5"
            />
            <div>
              <p class="font-medium">
                {{ errorMessage }}
              </p>
              <button
                class="mt-1 text-xs underline hover:text-white"
                @click="handleSubmit"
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
              :disabled="status !== 'ready'"
              @keydown.enter="handleSubmit"
            />
            <UButton
              :disabled="status !== 'ready' || !input"
              size="sm"
              @click="handleSubmit"
            >
              {{ status === 'streaming' ? t('stop') : t('send') }}
            </UButton>
          </div>
        </template>

        <div
          v-else
          data-testid="assistant-fallback"
          class="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm"
        >
          <p class="font-medium">
            {{ t('disabledTitle') }}
          </p>
          <p class="text-amber-300 text-xs mt-1">
            {{ t('disabledNotice') }}
          </p>
          <div class="mt-3 flex flex-wrap gap-2">
            <UButton
              as="a"
              :to="localePath('/cv')"
              variant="outline"
              size="sm"
            >
              CV
            </UButton>
            <UButton
              as="a"
              :to="localePath('/contact')"
              variant="outline"
              size="sm"
            >
              Contact
            </UButton>
            <a
              href="/llms.txt"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center rounded-md px-2.5 py-1.5 text-xs ring ring-inset ring-accented text-default bg-default hover:bg-elevated"
            >
              llms.txt
            </a>
            <a
              href="/llms-full.txt"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center rounded-md px-2.5 py-1.5 text-xs ring ring-inset ring-accented text-default bg-default hover:bg-elevated"
            >
              llms-full.txt
            </a>
          </div>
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
</style>
