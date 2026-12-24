// Vue 3 composable wrapping @ai-sdk/vue useChat for the portfolio assistant.
// Locale-aware, degrades gracefully when assistant is unconfigured.
import { ref } from 'vue'
import { useChat } from '@ai-sdk/vue'
import { DefaultChatTransport } from 'ai'

export function usePortfolioAssistant() {
  const { locale } = useI18n()
  const runtimeConfig = useRuntimeConfig()
  const enabled = String(runtimeConfig.public.assistantEnabled) === 'true'
  const input = ref('')

  const chat = useChat({
    transport: new DefaultChatTransport({
      api: '/api/assistant',
      body: () => ({ locale: locale.value }),
    }),
  })

  function submitQuestion(question?: string) {
    const text = (question ?? input.value).trim()
    const isBusy = chat.status.value === 'submitted' || chat.status.value === 'streaming'
    if (!enabled || !text || isBusy) return
    if (chat.status.value === 'error') chat.clearError()
    chat.sendMessage({ text: text.slice(0, 500) })
    input.value = ''
  }

  return { enabled, input, submitQuestion, ...chat }
}
