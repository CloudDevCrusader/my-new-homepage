import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  classifyClientError,
  createErrorDeduplicator,
  isChunkLoadError,
  isIgnorableRouterError,
} from '../../app/utils/errorHandling'

const ROOT = path.resolve(import.meta.dirname, '../..')

describe('isChunkLoadError', () => {
  it('matches known dynamic-import and chunk failure signatures', () => {
    const chunkErr = new Error('Loading chunk 42 failed')
    chunkErr.name = 'ChunkLoadError'
    expect(isChunkLoadError(chunkErr)).toBe(true)
    expect(isChunkLoadError(new Error('Failed to fetch dynamically imported module: https://example.com/_nuxt/app.js'))).toBe(true)
    expect(isChunkLoadError(new Error('Importing a module script failed.'))).toBe(true)
    expect(isChunkLoadError(new Error('error loading dynamically imported module: /_nuxt/page.js'))).toBe(true)
    expect(isChunkLoadError(new Error('Loading chunk 42 failed.'))).toBe(true)
    expect(isChunkLoadError(new Error('Unable to preload CSS for /_nuxt/entry.css'))).toBe(true)
  })

  it('returns false for ordinary errors and non-error values', () => {
    expect(isChunkLoadError(new Error('boom'))).toBe(false)
    expect(isChunkLoadError(null)).toBe(false)
    expect(isChunkLoadError(undefined)).toBe(false)
    expect(isChunkLoadError('ordinary error')).toBe(false)
  })
})

describe('isIgnorableRouterError', () => {
  it('returns true for Vue Router cancelled (8) and duplicated (16) navigation failures', () => {
    expect(isIgnorableRouterError({ type: 8, to: { fullPath: '/en' }, from: { fullPath: '/de' } })).toBe(true)
    expect(isIgnorableRouterError({ type: 16, to: { fullPath: '/en' }, from: { fullPath: '/en' } })).toBe(true)
  })

  it('returns false for aborted (4) navigation failures and ordinary errors', () => {
    expect(isIgnorableRouterError({ type: 4, to: { fullPath: '/en' }, from: { fullPath: '/de' } })).toBe(false)
    expect(isIgnorableRouterError(new Error('Router crashed'))).toBe(false)
    expect(isIgnorableRouterError(null)).toBe(false)
  })
})

describe('classifyClientError', () => {
  it('classifies chunk source and chunk-shaped errors across sources as fatal', () => {
    expect(classifyClientError(new Error('Module missing'), 'chunk')).toMatchObject({
      kind: 'fatal',
      isChunkError: true,
    })

    for (const source of ['router', 'rejection', 'vue'] as const) {
      expect(
        classifyClientError(new Error('Failed to fetch dynamically imported module: /_nuxt/x.js'), source),
      ).toMatchObject({
        kind: 'fatal',
        isChunkError: true,
      })
    }
  })

  it('ignores 404 app/router errors and cancelled/duplicated router failures', () => {
    expect(classifyClientError({ statusCode: 404, statusMessage: 'Page not found' }, 'app').kind).toBe('ignore')
    expect(classifyClientError({ statusCode: 404 }, 'router').kind).toBe('ignore')
    expect(classifyClientError({ statusCode: 404, statusMessage: 'Page not found', __nuxt_error: true }, 'vue').kind).toBe('ignore')
    expect(classifyClientError({ statusCode: 404, message: 'API endpoint missing' }, 'vue').kind).toBe('recoverable')
    expect(classifyClientError({ statusCode: 404, message: 'API endpoint missing' }, 'rejection').kind).toBe('recoverable')
    expect(classifyClientError({ type: 8, to: {}, from: {} }, 'router').kind).toBe('ignore')
    expect(classifyClientError({ type: 16, to: {}, from: {} }, 'router').kind).toBe('ignore')
  })

  it('classifies app errors, 5xx errors, and fatal-flagged errors as fatal', () => {
    expect(classifyClientError({ statusCode: 500, message: 'Server exploded' }, 'app')).toMatchObject({
      kind: 'fatal',
      isChunkError: false,
      message: 'Server exploded',
    })
    expect(classifyClientError({ fatal: true, message: 'Unrecoverable state' }, 'vue')).toMatchObject({
      kind: 'fatal',
      isChunkError: false,
      message: 'Unrecoverable state',
    })
    expect(classifyClientError(new Error('Unexpected crash'), 'app')).toMatchObject({
      kind: 'fatal',
      isChunkError: false,
      message: 'Unexpected crash',
    })
  })

  it('classifies ordinary vue and rejection errors as recoverable and sanitizes messages', () => {
    expect(classifyClientError(new Error('Widget failed'), 'vue')).toMatchObject({
      kind: 'recoverable',
      isChunkError: false,
      message: 'Widget failed',
    })
    expect(classifyClientError(new Error('Network hiccup\n    at foo.ts:1:1'), 'rejection')).toMatchObject({
      kind: 'recoverable',
      isChunkError: false,
      message: 'Network hiccup',
    })

    const longMessage = 'x'.repeat(240)
    const classified = classifyClientError(new Error(longMessage), 'vue')
    expect(classified.message.length).toBeLessThanOrEqual(180)
  })

  it('handles non-Error values safely without throwing', () => {
    expect(classifyClientError('Plain failure', 'rejection')).toMatchObject({
      kind: 'recoverable',
      isChunkError: false,
      message: 'Plain failure',
    })

    for (const value of [null, undefined, {}, 123]) {
      const result = classifyClientError(value, 'rejection')
      expect(result.kind).toBe('recoverable')
      expect(result.key.length).toBeGreaterThan(0)
      expect(result.message).toBe('')
    }
  })
})

describe('createErrorDeduplicator', () => {
  it('suppresses duplicate keys within the time window and allows them again after expiry or reset', () => {
    const dedupe = createErrorDeduplicator(2000)

    expect(dedupe.shouldReport('k1', 1000)).toBe(true)
    expect(dedupe.shouldReport('k1', 2500)).toBe(false)
    expect(dedupe.shouldReport('k2', 1500)).toBe(true)
    expect(dedupe.shouldReport('k1', 3001)).toBe(true)

    dedupe.reset()
    expect(dedupe.shouldReport('k1', 3002)).toBe(true)
  })
})

describe('global error i18n parity', () => {
  const EXPECTED_ERROR_KEYS = [
    'title',
    'fatal_title',
    'chunk_title',
    'default_message',
    'fatal_message',
    'chunk_message',
    'reload',
    'copy_failed',
    'page_not_found',
    'not_found_title',
    'go_back_home',
    'go_back',
    'unexpected_title',
    'unexpected_message',
  ]

  it('defines matching non-empty en and de error keys in global.json', () => {
    for (const locale of ['en', 'de'] as const) {
      const json = JSON.parse(fs.readFileSync(path.join(ROOT, `i18n/locales/${locale}/global.json`), 'utf8'))
      expect(json.errors, `missing errors object in ${locale}/global.json`).toBeDefined()
      expect(Object.keys(json.errors).sort()).toEqual([...EXPECTED_ERROR_KEYS].sort())
      for (const key of EXPECTED_ERROR_KEYS) {
        expect(typeof json.errors[key]).toBe('string')
        expect(json.errors[key].trim().length, `empty global.errors.${key} in ${locale}`).toBeGreaterThan(0)
      }
    }
  })
})
