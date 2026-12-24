import { beforeEach, describe, expect, it, vi } from 'vitest'

const generateTextMock = vi.fn()
const outputObjectMock = vi.fn((opts: unknown) => ({ __outputSpec: 'object', ...opts as Record<string, unknown> }))
const createAssistantModelMock = vi.fn(() => 'mock-model')

vi.mock('ai', () => ({
  generateText: generateTextMock,
  Output: {
    object: outputObjectMock,
  },
}))

vi.mock('../../server/assistant/provider', () => ({
  createAssistantModel: createAssistantModelMock,
}))

describe('generateGroundedAnswer AI SDK v7 structured output contract', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('passes Output.object({ schema: groundedAnswerSchema }) to generateText and returns result.output', async () => {
    const expected = {
      answer: 'Markus holds AWS certifications.',
      grounded: true,
      language: 'en' as const,
      citations: [{ id: 'certifications', title: 'Certifications', path: '/en/cv' }],
    }
    generateTextMock.mockResolvedValueOnce({ output: expected })

    const { generateGroundedAnswer } = await import('../../server/assistant/generate')
    const { groundedAnswerSchema } = await import('../../schemas/assistant')

    const result = await generateGroundedAnswer({
      question: 'Which AWS certifications does Markus hold?',
      locale: 'en',
      config: {
        aiApiKey: 'test-key',
        aiProvider: 'google',
        aiModel: 'gemini-2.5-flash',
      },
    })

    expect(outputObjectMock).toHaveBeenCalledWith({ schema: groundedAnswerSchema })
    expect(generateTextMock).toHaveBeenCalledWith(expect.objectContaining({
      model: 'mock-model',
      prompt: 'Which AWS certifications does Markus hold?',
      output: { __outputSpec: 'object', schema: groundedAnswerSchema },
    }))
    expect(result).toEqual(expected)
  })

  it('throws an explicit error when generateText produces no structured output', async () => {
    generateTextMock.mockResolvedValueOnce({ output: undefined })
    const { generateGroundedAnswer } = await import('../../server/assistant/generate')

    await expect(generateGroundedAnswer({
      question: 'Test question',
      locale: 'en',
      config: {
        aiApiKey: 'test-key',
        aiProvider: 'google',
        aiModel: 'gemini-2.5-flash',
      },
    })).rejects.toThrowError(/structured GroundedAnswer/)
  })
})
