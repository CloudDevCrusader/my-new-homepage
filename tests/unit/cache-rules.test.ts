import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

interface RouteRule {
  headers?: Record<string, string>
  redirect?: string
}

interface NuxtConfigShape {
  modules?: unknown[]
  routeRules?: Record<string, RouteRule>
  runtimeConfig?: {
    public?: {
      assistantRoutes?: unknown
    }
  }
}

const EXPECTED_CACHE_RULES: Record<string, string> = {
  '/_nuxt/**': 'public, max-age=31536000, immutable',
  '/fonts/**': 'public, max-age=2592000, stale-while-revalidate=86400',
  '/css/**': 'public, max-age=86400, stale-while-revalidate=604800',
  '/_ipx/**': 'public, max-age=604800, stale-while-revalidate=2592000',
  '/notion/**': 'public, max-age=604800, stale-while-revalidate=2592000',
  '/assets/**': 'public, max-age=604800, stale-while-revalidate=2592000',
  '/cv/**': 'public, max-age=3600, stale-while-revalidate=86400',
  '/api/**': 'no-store',
}

describe('nuxt.config.ts Nitro routeRules caching', () => {
  let routeRules: Record<string, RouteRule> | undefined
  let assistantRoutes: unknown
  let previousDefineNuxtConfig: unknown

  beforeAll(async () => {
    const g = globalThis as Record<string, unknown>
    previousDefineNuxtConfig = g.defineNuxtConfig
    g.defineNuxtConfig = (config: unknown) => config
    const mod = await import('../../nuxt.config')
    const cfg = mod.default as NuxtConfigShape
    routeRules = cfg.routeRules
    assistantRoutes = cfg.runtimeConfig?.public?.assistantRoutes
  })

  afterAll(() => {
    const g = globalThis as Record<string, unknown>
    if (previousDefineNuxtConfig === undefined) {
      delete g.defineNuxtConfig
    }
    else {
      g.defineNuxtConfig = previousDefineNuxtConfig
    }
  })

  it('defines exact Cache-Control headers for all configured static and API prefixes', () => {
    expect(routeRules).toBeDefined()
    for (const [pattern, expectedHeader] of Object.entries(EXPECTED_CACHE_RULES)) {
      expect(routeRules?.[pattern]?.headers?.['cache-control'], pattern).toBe(expectedHeader)
    }
  })

  it('uses lowercase cache-control header keys everywhere', () => {
    expect(routeRules).toBeDefined()
    for (const [pattern, rule] of Object.entries(routeRules ?? {})) {
      const headerKeys = Object.keys(rule.headers ?? {})
      for (const key of headerKeys) {
        if (key.toLowerCase() === 'cache-control') {
          expect(key, `${pattern} header key should be lowercase`).toBe('cache-control')
        }
      }
    }
  })

  it('does not mark unhashed asset paths as immutable', () => {
    const unhashedPaths = ['/fonts/**', '/css/**', '/_ipx/**', '/notion/**', '/assets/**', '/cv/**']
    for (const pattern of unhashedPaths) {
      const value = routeRules?.[pattern]?.headers?.['cache-control'] ?? ''
      expect(value, pattern).not.toContain('immutable')
    }
    expect(routeRules?.['/_nuxt/**']?.headers?.['cache-control']).toContain('immutable')
  })

  it('sets no-store on /api/** without public or max-age directives', () => {
    const apiCache = routeRules?.['/api/**']?.headers?.['cache-control'] ?? ''
    expect(apiCache).toBe('no-store')
    expect(apiCache).not.toContain('public')
    expect(apiCache).not.toContain('max-age')
  })

  it('leaves HTML routes and wildcard root out of routeRules', () => {
    const forbiddenHtmlPatterns = ['/', '/**', '/en', '/en/**', '/de', '/de/**']
    for (const pattern of forbiddenHtmlPatterns) {
      expect(routeRules?.[pattern], `unexpected rule for ${pattern}`).toBeUndefined()
    }
  })

  it('does not redirect standalone /works and /writing list routes to missing anchors', () => {
    const listRoutes = ['/works', '/writing', '/en/works', '/en/writing', '/de/works', '/de/writing']
    for (const pattern of listRoutes) {
      expect(routeRules?.[pattern]?.redirect, pattern).toBeUndefined()
    }
  })

  it('serializes runtimeConfig.public.assistantRoutes as flat route strings including contact', () => {
    expect(Array.isArray(assistantRoutes)).toBe(true)
    const routes = assistantRoutes as unknown[]
    expect(routes.length).toBeGreaterThan(0)
    expect(routes.every(entry => typeof entry === 'string')).toBe(true)
    expect(routes).toContain('/en/contact')
    expect(routes).toContain('/de/contact')
    expect(routes).toContain('/en/works/apollo-kpi-dashboard')
  })

  it('includes Vercel analytics and speed-insights on Vercel builds and omits them on GitHub Pages', async () => {
    const previousPreset = process.env.NITRO_PRESET
    try {
      delete process.env.NITRO_PRESET
      vi.resetModules()
      const vercelMod = await import('../../nuxt.config')
      const vercelModules = (vercelMod.default as NuxtConfigShape).modules ?? []
      expect(vercelModules).toContain('@vercel/analytics')
      expect(vercelModules).toContain('@vercel/speed-insights')
      expect(vercelModules).toContain('nuxt-studio')

      process.env.NITRO_PRESET = 'github_pages'
      vi.resetModules()
      const pagesMod = await import('../../nuxt.config')
      const pagesModules = (pagesMod.default as NuxtConfigShape).modules ?? []
      expect(pagesModules).not.toContain('@vercel/analytics')
      expect(pagesModules).not.toContain('@vercel/speed-insights')
      expect(pagesModules).not.toContain('nuxt-studio')
    }
    finally {
      if (previousPreset === undefined) {
        delete process.env.NITRO_PRESET
      }
      else {
        process.env.NITRO_PRESET = previousPreset
      }
      vi.resetModules()
    }
  })
})
