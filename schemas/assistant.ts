// Zod v4 schemas for the AI Portfolio Assistant.
// Compatible with `ai >= 5` and `zod@^4.6.7`.
import { z } from 'zod'

export const assistantRequestSchema = z.object({
  messages: z.array(z.unknown()).min(1).max(20),
  locale: z.enum(['en', 'de']).default('en'),
})

export type AssistantRequest = z.infer<typeof assistantRequestSchema>

export const citationSchema = z.object({
  id: z.string().min(1).describe('Imported record slug, e.g. apollo-kpi-dashboard'),
  title: z.string().min(1).describe('Human-readable page or project title'),
  path: z.string().regex(/^\/(en|de)(\/[a-z0-9-]+)*$/).describe('Internal localized route path'),
})

export type Citation = z.infer<typeof citationSchema>

export const groundedAnswerSchema = z.object({
  answer: z.string().min(1).max(2000).describe('Concise, grounded Markdown answer'),
  grounded: z.boolean().describe('True only if every claim is backed by <portfolio_corpus>'),
  language: z.enum(['en', 'de']),
  citations: z.array(citationSchema).max(5).describe('Only routes from <allowed_routes>'),
})

export type GroundedAnswer = z.infer<typeof groundedAnswerSchema>
