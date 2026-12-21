import { describe, expect, it, vi } from 'vitest'
import type { EvaluationResult, FlagsClient, Value } from '@vercel/flags-core'

import { createFlagsClient, evaluateFlag, evaluateFlags, getFlagsClient } from '../../server/utils/flags'
import type { FlagEntities } from '../../server/utils/flags'

function makeMockClient(overrides: Partial<FlagsClient<FlagEntities>> = {}): FlagsClient<FlagEntities> {
  return {
    evaluate: vi.fn(),
    bulkEvaluate: vi.fn(),
    initialize: vi.fn(),
    shutdown: vi.fn(),
    getDatafile: vi.fn(),
    getFallbackDatafile: vi.fn(),
    ...overrides,
  }
}

function makeResult<T extends Value>(value: T): EvaluationResult<T> {
  return {
    value,
    variantId: null,
  } as EvaluationResult<T>
}

describe('server/utils/flags', () => {
  it('exposes a shared module-scope client without eager initialization', () => {
    const client = getFlagsClient()
    expect(client).toBeDefined()
    expect(typeof client.evaluate).toBe('function')
    expect(typeof client.bulkEvaluate).toBe('function')

    const custom = createFlagsClient({ stream: false, polling: false })
    expect(custom).toBeDefined()
    expect(custom).not.toBe(client)
  })

  it('evaluates a single flag and forwards key, defaultValue, and entities', async () => {
    const evaluate = vi.fn().mockResolvedValue(makeResult(true))
    const client = makeMockClient({ evaluate })
    const entities: FlagEntities = { user: { id: 'user-123' } }

    const value = await evaluateFlag('new-hero', false, entities, client)

    expect(value).toBe(true)
    expect(evaluate).toHaveBeenCalledOnce()
    expect(evaluate).toHaveBeenCalledWith('new-hero', false, entities)
  })

  it('falls back to defaultValue when evaluate returns undefined value', async () => {
    const evaluate = vi.fn().mockResolvedValue({ value: undefined, variantId: null })
    const client = makeMockClient({ evaluate })

    const value = await evaluateFlag('banner-copy', 'control', undefined, client)

    expect(value).toBe('control')
  })

  it('falls back to defaultValue when evaluate rejects', async () => {
    const evaluate = vi.fn().mockRejectedValue(new Error('network failure'))
    const client = makeMockClient({ evaluate })

    const value = await evaluateFlag('assistant-beta', false, undefined, client)

    expect(value).toBe(false)
  })

  it('evaluates multiple flags in one bulkEvaluate call', async () => {
    const bulkEvaluate = vi.fn().mockResolvedValue({
      'show-banner': makeResult(true),
      'hero-variant': makeResult('editorial'),
    })
    const client = makeMockClient({ bulkEvaluate })
    const entities: FlagEntities = { user: { id: 'u-1' } }

    const result = await evaluateFlags(
      {
        'show-banner': false,
        'hero-variant': 'control',
      },
      entities,
      client,
    )

    expect(result).toEqual({
      'show-banner': true,
      'hero-variant': 'editorial',
    })
    expect(bulkEvaluate).toHaveBeenCalledOnce()
    expect(bulkEvaluate).toHaveBeenCalledWith(
      [
        { key: 'show-banner', defaultValue: false },
        { key: 'hero-variant', defaultValue: 'control' },
      ],
      entities,
    )
  })

  it('falls back per key when bulkEvaluate omits a flag or rejects', async () => {
    const partialClient = makeMockClient({
      bulkEvaluate: vi.fn().mockResolvedValue({
        'flag-a': makeResult(true),
      }),
    })

    const partial = await evaluateFlags(
      { 'flag-a': false, 'flag-b': 'default-b' },
      undefined,
      partialClient,
    )
    expect(partial).toEqual({ 'flag-a': true, 'flag-b': 'default-b' })

    const failingClient = makeMockClient({
      bulkEvaluate: vi.fn().mockRejectedValue(new Error('offline')),
    })
    const fallback = await evaluateFlags(
      { 'flag-a': false, 'flag-b': 'default-b' },
      undefined,
      failingClient,
    )
    expect(fallback).toEqual({ 'flag-a': false, 'flag-b': 'default-b' })
  })

  it('skips bulkEvaluate when definitions map is empty', async () => {
    const bulkEvaluate = vi.fn()
    const client = makeMockClient({ bulkEvaluate })

    const result = await evaluateFlags({}, undefined, client)

    expect(result).toEqual({})
    expect(bulkEvaluate).not.toHaveBeenCalled()
  })
})
