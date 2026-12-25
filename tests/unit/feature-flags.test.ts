import { describe, expect, it } from 'vitest'
import { isNuxtStudioEnabled } from '../../shared/featureFlags'

describe('isNuxtStudioEnabled', () => {
  it('is enabled in development', () => {
    expect(isNuxtStudioEnabled({ NODE_ENV: 'development' })).toBe(true)
    expect(isNuxtStudioEnabled({ VERCEL_ENV: 'development', NODE_ENV: 'production' })).toBe(true)
  })

  it('is disabled in production', () => {
    expect(isNuxtStudioEnabled({ NODE_ENV: 'production' })).toBe(false)
    expect(isNuxtStudioEnabled({ VERCEL_ENV: 'production', NODE_ENV: 'production' })).toBe(false)
    expect(isNuxtStudioEnabled({ VERCEL_ENV: 'preview', NODE_ENV: 'production' })).toBe(false)
  })

  it('honours the FEATURE_NUXT_STUDIO override', () => {
    expect(isNuxtStudioEnabled({ NODE_ENV: 'production', FEATURE_NUXT_STUDIO: 'true' })).toBe(true)
    expect(isNuxtStudioEnabled({ VERCEL_ENV: 'preview', FEATURE_NUXT_STUDIO: '1' })).toBe(true)
    expect(isNuxtStudioEnabled({ NODE_ENV: 'development', FEATURE_NUXT_STUDIO: 'off' })).toBe(false)
    expect(isNuxtStudioEnabled({ NODE_ENV: 'development', FEATURE_NUXT_STUDIO: 'garbage' })).toBe(true)
  })

  it('is always disabled for GitHub Pages builds', () => {
    expect(isNuxtStudioEnabled({ NITRO_PRESET: 'github_pages', NODE_ENV: 'development', FEATURE_NUXT_STUDIO: 'true' })).toBe(false)
    expect(isNuxtStudioEnabled({ NITRO_PRESET: 'github-pages' })).toBe(false)
  })
})
