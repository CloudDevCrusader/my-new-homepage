// Structured grounded answer generation for the assistant and eval Gate B.
// Uses the AI SDK output-object mode so callers get a validated
// GroundedAnswer (answer, grounded, language, citations) instead of raw text.
import { generateText } from 'ai'

import { groundedAnswerSchema, type GroundedAnswer } from '../../schemas/assistant'
import { buildSystemPrompt } from './prompt'
import { createAssistantModel, type AssistantRuntimeConfig } from './provider'

export interface GenerateGroundedAnswerOptions {
  question: string
  locale: 'en' | 'de'
  config: AssistantRuntimeConfig
}

export async function generateGroundedAnswer({
  question,
  locale,
  config,
}: GenerateGroundedAnswerOptions): Promise<GroundedAnswer> {
  const result = await generateText({
    model: createAssistantModel(config),
    system: buildSystemPrompt(locale),
    prompt: question,
    output: { schema: groundedAnswerSchema },
    temperature: 0.2,
    maxOutputTokens: 700,
  })

  return result.output
}
