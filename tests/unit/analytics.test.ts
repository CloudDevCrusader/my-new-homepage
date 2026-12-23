import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const trackMock = vi.fn()

vi.mock('@vercel/analytics', () => ({
  track: (...args: unknown[]) => trackMock(...args),
}))

describe('trackEvent', () => {
  const originalWindow = globalThis.window

  beforeEach(() => {
    trackMock.mockReset()
  })

  afterEach(() => {
    if (originalWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window
    }
    else {
      Object.defineProperty(globalThis, 'window', {
        value: originalWindow,
        configurable: true,
        writable: true,
      })
    }
  })

  it('no-ops on the server when window is undefined', async () => {
    delete (globalThis as Record<string, unknown>).window
    const { trackEvent } = await import('../../app/utils/analytics')
    trackEvent('cv_download', { locale: 'en' })
    expect(trackMock).not.toHaveBeenCalled()
  })

  it('forwards event name and properties to @vercel/analytics in the browser', async () => {
    Object.defineProperty(globalThis, 'window', {
      value: {},
      configurable: true,
      writable: true,
    })
    const { trackEvent } = await import('../../app/utils/analytics')
    trackEvent('calendly_open', { source: 'fab' })
    expect(trackMock).toHaveBeenCalledTimes(1)
    expect(trackMock).toHaveBeenCalledWith('calendly_open', { source: 'fab' })
  })

  it('swallows unexpected tracker errors without throwing', async () => {
    Object.defineProperty(globalThis, 'window', {
      value: {},
      configurable: true,
      writable: true,
    })
    trackMock.mockImplementation(() => {
      throw new Error('blocked')
    })
    const { trackEvent } = await import('../../app/utils/analytics')
    expect(() => trackEvent('assistant_open')).not.toThrow()
  })
})
