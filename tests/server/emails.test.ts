import type { H3Event } from 'h3'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const sendMock = vi.fn()
const readBodyMock = vi.fn()
const setResponseHeaderMock = vi.fn()

vi.mock('resend', () => ({
  Resend: class MockResend {
    emails = {
      send: sendMock,
    }

    constructor(apiKey?: string) {
      if (!apiKey)
        throw new Error('Missing API key')
    }
  },
}))

vi.mock('h3', async (importOriginal) => {
  const actual = await importOriginal<typeof import('h3')>()
  return {
    ...actual,
    readBody: (...args: unknown[]) => readBodyMock(...args),
    setResponseHeader: (event: H3Event, name: string, value: string) => {
      setResponseHeaderMock(event, name, value)
      actual.setResponseHeader(event, name, value)
    },
  }
})

interface MockBundle {
  event: H3Event
  responseHeaders: Headers
}

function makeEvent(ip: string): MockBundle {
  const reqHeaders = new Headers({ 'x-forwarded-for': ip })
  const responseHeaders = new Headers()
  const socket = { remoteAddress: ip }
  const event = {
    node: {
      req: { headers: { 'x-forwarded-for': ip }, socket },
      res: {
        setHeader(name: string, value: string | string[]) {
          responseHeaders.set(name, Array.isArray(value) ? value.join(', ') : value)
        },
      },
    },
    req: { headers: reqHeaders, socket },
    res: { headers: responseHeaders },
  } as unknown as H3Event
  return { event, responseHeaders }
}

const VALID_BODY = {
  fullname: 'Ada <Lovelace>',
  email: 'ada@example.com',
  phone: '+49 170 "1234567"',
  subject: 'Project & Inquiry',
  message: 'Hello <script>alert(1)</script>\nLine two.',
}

describe('POST /api/emails/send handler', () => {
  const g = globalThis as Record<string, unknown>
  let previousUseRuntimeConfig: unknown
  let previousEnvKey: string | undefined

  beforeEach(() => {
    vi.clearAllMocks()
    previousUseRuntimeConfig = g.useRuntimeConfig
    previousEnvKey = process.env.NUXT_PRIVATE_RESEND_API_KEY
    delete process.env.NUXT_PRIVATE_RESEND_API_KEY
    g.useRuntimeConfig = () => ({
      contactTo: 'jobsearch@markuswagner.cloud',
      contactFrom: 'Markus Wagner <jobsearch@markuswagner.cloud>',
      resendApiKey: 're_test_key',
    })
  })

  afterEach(() => {
    if (previousUseRuntimeConfig === undefined)
      delete g.useRuntimeConfig
    else
      g.useRuntimeConfig = previousUseRuntimeConfig

    if (previousEnvKey === undefined)
      delete process.env.NUXT_PRIVATE_RESEND_API_KEY
    else
      process.env.NUXT_PRIVATE_RESEND_API_KEY = previousEnvKey
  })

  it('returns 503 when Resend API key is not configured without crashing at import time', async () => {
    g.useRuntimeConfig = () => ({
      contactTo: 'jobsearch@markuswagner.cloud',
      contactFrom: 'Markus Wagner <jobsearch@markuswagner.cloud>',
      resendApiKey: '',
    })
    const { default: handler } = await import('../../server/emails/send')
    const { event } = makeEvent('198.51.100.1')

    await expect(handler(event)).rejects.toMatchObject({
      statusCode: 503,
      statusMessage: 'Contact service not configured',
    })
    expect(sendMock).not.toHaveBeenCalled()
  })

  it('rejects invalid payloads and CRLF header-injection attempts with 400', async () => {
    const { default: handler } = await import('../../server/emails/send')

    readBodyMock.mockResolvedValueOnce({
      fullname: 'A',
      email: 'not-an-email',
      subject: 'Hi',
      message: 'short',
    })
    await expect(handler(makeEvent('198.51.100.2').event)).rejects.toMatchObject({
      statusCode: 400,
    })

    readBodyMock.mockResolvedValueOnce({
      ...VALID_BODY,
      subject: 'Hello\r\nBcc: attacker@evil.test',
    })
    await expect(handler(makeEvent('198.51.100.3').event)).rejects.toMatchObject({
      statusCode: 400,
    })
    expect(sendMock).not.toHaveBeenCalled()
  })

  it('escapes HTML in all fields, forwards phone and replyTo, and returns email id on success', async () => {
    sendMock.mockResolvedValueOnce({ data: { id: 'em_123' }, error: null, headers: null })
    readBodyMock.mockResolvedValueOnce(VALID_BODY)

    const { default: handler } = await import('../../server/emails/send')
    const result = await handler(makeEvent('198.51.100.4').event)

    expect(result).toEqual({ id: 'em_123' })
    expect(sendMock).toHaveBeenCalledOnce()
    const payload = sendMock.mock.calls[0]?.[0] as {
      replyTo: string
      html: string
      text: string
    }
    expect(payload.replyTo).toBe('ada@example.com')
    expect(payload.html).toContain('Ada &lt;Lovelace&gt;')
    expect(payload.html).toContain('+49 170 &quot;1234567&quot;')
    expect(payload.html).toContain('Project &amp; Inquiry')
    expect(payload.html).toContain('Hello &lt;script&gt;alert(1)&lt;/script&gt;<br>Line two.')
    expect(payload.html).not.toContain('<script>')
    expect(payload.text).toContain('Phone: +49 170 "1234567"')
  })

  it('throws HTTP 502 when Resend returns an API error object instead of HTTP 200', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    sendMock.mockResolvedValueOnce({
      data: null,
      error: { name: 'validation_error', message: 'Bad domain', statusCode: 422 },
      headers: null,
    })
    readBodyMock.mockResolvedValueOnce(VALID_BODY)

    try {
      const { default: handler } = await import('../../server/emails/send')
      await expect(handler(makeEvent('198.51.100.5').event)).rejects.toMatchObject({
        statusCode: 502,
        statusMessage: 'Failed to send message',
      })
    }
    finally {
      errorSpy.mockRestore()
    }
  })

  it('throws HTTP 500 without leaking raw exception details on unexpected failure', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    sendMock.mockRejectedValueOnce(new Error('secret upstream stack detail'))
    readBodyMock.mockResolvedValueOnce(VALID_BODY)

    try {
      const { default: handler } = await import('../../server/emails/send')
      await expect(handler(makeEvent('198.51.100.6').event)).rejects.toMatchObject({
        statusCode: 500,
        statusMessage: 'Failed to send message',
      })
    }
    finally {
      errorSpy.mockRestore()
    }
  })

  it('rate-limits contact email bursts with HTTP 429 and Retry-After header', async () => {
    sendMock.mockResolvedValue({ data: { id: 'em_ok' }, error: null, headers: null })
    readBodyMock.mockResolvedValue(VALID_BODY)

    const { default: handler } = await import('../../server/emails/send')
    const bundle = makeEvent('198.51.100.7')

    await expect(handler(bundle.event)).resolves.toEqual({ id: 'em_ok' })
    await expect(handler(bundle.event)).resolves.toEqual({ id: 'em_ok' })
    await expect(handler(bundle.event)).rejects.toMatchObject({
      statusCode: 429,
      statusMessage: 'Too many requests',
    })
    expect(bundle.responseHeaders.get('Retry-After')).toBeDefined()
  })
})
