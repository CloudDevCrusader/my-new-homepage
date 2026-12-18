// Vue 3 composable wrapping @ai-sdk/vue useChat for the portfolio assistant.
// Locale-aware, degrades gracefully when assistant is unconfigured.
import { ref } from 'vue'
import { useChat } from '@ai-sdk/vue'
import { DefaultChatTransport } from 'ai'

export function usePortfolioAssistant() {
  const { locale } = useI18n()
  const runtimeConfig = useRuntimeConfig()
  const enabled = Boolean(runtimeConfig.public.assistantEnabled)
  const input = ref('')

  const chat = useChat({
    transport: new DefaultChatTransport({
      api: '/api/assistant',
      body: () => ({ locale: locale.value }),
    }),
  })

  function submitQuestion(question?: string) {
    const text = (question ?? input.value).trim()
    if (!enabled || !text || chat.status.value !== 'ready') return
    chat.sendMessage({ text: text.slice(0, 500) })
    input.value = ''
  }

  return { enabled, input, submitQuestion, ...chat }
}
