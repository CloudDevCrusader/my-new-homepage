// Structured grounded answer generation for the assistant and eval Gate B.
// Uses AI SDK v7 Output.object so callers get a validated
// GroundedAnswer (answer, grounded, language, citations) instead of raw text.
import { generateText, Output } from 'ai'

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
    output: Output.object({ schema: groundedAnswerSchema }),
    temperature: 0.2,
    maxOutputTokens: 700,
  })

  if (!result.output) {
    throw new Error('Model did not produce a structured GroundedAnswer')
  }

  return result.output
}
