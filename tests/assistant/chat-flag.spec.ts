import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { H3Event } from 'h3'

const streamTextMock = vi.fn()
const getAssistantRuntimeConfigMock = vi.fn()
const createAssistantModelMock = vi.fn()
const evaluateFlagMock = vi.fn()

vi.mock('ai', () => ({
  streamText: streamTextMock,
  convertToModelMessages: vi.fn(),
  createUIMessageStreamResponse: vi.fn(),
}))

vi.mock('../../server/assistant/provider', () => ({
  getAssistantRuntimeConfig: getAssistantRuntimeConfigMock,
  createAssistantModel: createAssistantModelMock,
}))

vi.mock('../../server/utils/flags', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../server/utils/flags')>()
  return {
    ...actual,
    evaluateFlag: (...args: Parameters<typeof actual.evaluateFlag>) => evaluateFlagMock(...args),
  }
})

function makeEvent(ip: string): H3Event {
  const headers = new Headers({ 'x-forwarded-for': ip })
  const socket = { remoteAddress: ip }
  return {
    node: { req: { headers, socket } },
    req: { headers, socket },
  } as unknown as H3Event
}

describe('server/assistant/chat feature flag gate', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getAssistantRuntimeConfigMock.mockReturnValue({
      aiApiKey: 'test-key',
      aiProvider: 'google',
      aiModel: 'gemini-2.5-flash',
    })
  })

  it('rejects with 404 and skips model/config when assistant-beta is false', async () => {
    evaluateFlagMock.mockResolvedValueOnce(false)
    const { default: handler } = await import('../../server/assistant/chat')

    await expect(handler(makeEvent('10.0.0.1'))).rejects.toMatchObject({
      statusCode: 404,
      statusMessage: 'Assistant is disabled',
    })

    expect(evaluateFlagMock).toHaveBeenCalledWith('assistant-beta', false)
    expect(getAssistantRuntimeConfigMock).not.toHaveBeenCalled()
    expect(streamTextMock).not.toHaveBeenCalled()
  })

  it('fails closed with 404 when flag evaluation falls back (offline/error)', async () => {
    const actualFlags = await vi.importActual<typeof import('../../server/utils/flags')>('../../server/utils/flags')
    evaluateFlagMock.mockImplementationOnce((key: string, defaultValue: boolean) =>
      actualFlags.evaluateFlag(key, defaultValue, undefined, {
        evaluate: vi.fn().mockRejectedValue(new Error('offline')),
        bulkEvaluate: vi.fn(),
        initialize: vi.fn(),
        shutdown: vi.fn(),
        getDatafile: vi.fn(),
        getFallbackDatafile: vi.fn(),
      }),
    )

    const { default: handler } = await import('../../server/assistant/chat')

    await expect(handler(makeEvent('10.0.0.2'))).rejects.toMatchObject({
      statusCode: 404,
      statusMessage: 'Assistant is disabled',
    })
    expect(streamTextMock).not.toHaveBeenCalled()
  })

  it('proceeds past the flag gate to the unconfigured 503 check when assistant-beta is true', async () => {
    evaluateFlagMock.mockResolvedValueOnce(true)
    getAssistantRuntimeConfigMock.mockReturnValueOnce({
      aiApiKey: '',
      aiProvider: 'google',
      aiModel: 'gemini-2.5-flash',
    })

    const { default: handler } = await import('../../server/assistant/chat')
    const result = await handler(makeEvent('10.0.0.3'))

    expect(evaluateFlagMock).toHaveBeenCalledWith('assistant-beta', false)
    expect(getAssistantRuntimeConfigMock).toHaveBeenCalledOnce()
    expect(result).toMatchObject({
      statusCode: 503,
      statusMessage: 'Assistant not configured',
    })
  })
})
