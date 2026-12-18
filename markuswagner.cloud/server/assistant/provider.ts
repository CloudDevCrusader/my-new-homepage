// Model-agnostic assistant model factory.
// Reads Nitro runtimeConfig and returns a Vercel AI SDK LanguageModel.
// Provider-specific imports are isolated here — zero provider-specific code
// leaks into route handlers or UI components.
import type { LanguageModel } from 'ai'
import { createGoogle } from '@ai-sdk/google'
// import { createMistral } from '@ai-sdk/mistral'
// import { createOpenAI } from '@ai-sdk/openai'
import type { H3Event } from 'h3'
import { createError } from 'h3'

export interface AssistantRuntimeConfig {
  aiApiKey: string
  aiProvider: string
  aiModel: string
}

export function createAssistantModel(config: AssistantRuntimeConfig): LanguageModel {
  if (!config.aiApiKey) {
    throw createError({ statusCode: 503, statusMessage: 'Assistant not configured' })
  }

  switch (config.aiProvider) {
    case 'google': {
      // @ai-sdk/google v7 exports `createGoogle`; v5–v6 used `createGoogleGenerativeAI`
      const google = createGoogle({ apiKey: config.aiApiKey })
      return google(config.aiModel || 'gemini-2.5-flash')
    }
    // Drop-in EU/DSGVO or fallback providers (uncomment once package is installed):
    // case 'mistral':
    //   return createMistral({ apiKey: config.aiApiKey })(config.aiModel || 'mistral-small-latest')
    // case 'openai':
    //   return createOpenAI({ apiKey: config.aiApiKey })(config.aiModel || 'gpt-4o-mini')
    default:
      throw createError({ statusCode: 500, statusMessage: `Unsupported AI provider: ${config.aiProvider}` })
  }
}

export function getAssistantRuntimeConfig(event: H3Event): AssistantRuntimeConfig {
  const config = useRuntimeConfig(event)
  return {
    aiApiKey: config.aiApiKey ?? '',
    aiProvider: config.aiProvider ?? 'google',
    aiModel: config.aiModel ?? 'gemini-2.5-flash',
  }
}
