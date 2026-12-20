// Promptfoo custom provider: targets generateGroundedAnswer() with the
// structured output schema, so every eval item is validated by the same Zod
// schema as the production endpoint.
import type { ApiProvider, CallApiContextParams, ProviderOptions, ProviderResponse } from 'promptfoo'

import { generateGroundedAnswer } from '../server/assistant/generate'
import type { AssistantRuntimeConfig } from '../server/assistant/provider'

export default class GenerateGroundedAnswerProvider implements ApiProvider {
  protected providerId: string

  constructor(options: ProviderOptions) {
    // The caller may override the provider ID (e.g. when running several models).
    this.providerId = options.id || 'generate-grounded-answer'
  }

  id(): string {
    return this.providerId
  }

  async callApi(prompt: string, context?: CallApiContextParams): Promise<ProviderResponse> {
    const vars = context?.vars ?? {}
    const question = String(prompt || vars.question || '')
    const locale = vars.locale === 'de' ? 'de' : 'en'

    const config: AssistantRuntimeConfig = {
      aiApiKey: process.env.NUXT_PRIVATE_AI_API_KEY ?? '',
      aiProvider: process.env.NUXT_PRIVATE_AI_PROVIDER ?? 'google',
      aiModel: process.env.NUXT_PRIVATE_AI_MODEL ?? 'gemini-2.5-flash',
    }

    const answer = await generateGroundedAnswer({ question, locale, config })
    return { output: JSON.stringify(answer) }
  }
}
