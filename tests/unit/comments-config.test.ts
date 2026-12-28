import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST_SLUG_REGEX } from '../../schemas/comment'

interface Handler {
  method: string
  route: string
  handler: string
}

interface NitroConfig {
  handlers?: Handler[]
}

interface NuxtConfigShape {
  runtimeConfig?: {
    postSlugs?: string[]
    public?: {
      commentsEnabled?: boolean
      authEnabled?: boolean
    }
  }
  hooks?: {
    'nitro:config'?: (config: NitroConfig) => void
  }
}

const ENV_KEYS = [
  'NITRO_PRESET',
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
  'KV_REST_API_URL',
  'KV_REST_API_TOKEN',
  'NUXT_PRIVATE_AUTH0_DOMAIN',
  'NUXT_PRIVATE_AUTH0_CLIENT_ID',
  'NUXT_PRIVATE_AUTH0_CLIENT_SECRET',
  'NUXT_PRIVATE_AUTH0_SESSION_SECRET',
  'NUXT_PRIVATE_RESEND_API_KEY',
  'NUXT_PRIVATE_AI_API_KEY',
] as const

const g = globalThis as Record<string, unknown>
let previousDefineNuxtConfig: unknown
let previousEnv: Record<string, string | undefined>

async function loadConfig(overrides: Record<string, string> = {}): Promise<{
  config: NuxtConfigShape
  handlers: Handler[]
}> {
  for (const key of ENV_KEYS)
    Reflect.deleteProperty(process.env, key)
  Object.assign(process.env, overrides)
  vi.resetModules()
  const mod = await import('../../nuxt.config')
  const config = mod.default as NuxtConfigShape
  const nitroConfig: NitroConfig = { handlers: [] }
  config.hooks?.['nitro:config']?.(nitroConfig)
  return { config, handlers: nitroConfig.handlers ?? [] }
}

function routes(handlers: Handler[]): string[] {
  return handlers.map(handler => `${handler.method.toUpperCase()} ${handler.route}`)
}

describe('Phase 12 conditional Nuxt comments/auth configuration', () => {
  beforeEach(() => {
    previousDefineNuxtConfig = g.defineNuxtConfig
    previousEnv = Object.fromEntries(ENV_KEYS.map(key => [key, process.env[key]]))
    g.defineNuxtConfig = (config: unknown) => config
  })

  afterEach(() => {
    for (const key of ENV_KEYS) {
      const value = previousEnv[key]
      if (value === undefined)
        Reflect.deleteProperty(process.env, key)
      else
        process.env[key] = value
    }
    if (previousDefineNuxtConfig === undefined)
      Reflect.deleteProperty(g, 'defineNuxtConfig')
    else
      g.defineNuxtConfig = previousDefineNuxtConfig
    vi.resetModules()
  })

  it('is disabled with zero handlers when all relevant env vars are unset', async () => {
    const { config, handlers } = await loadConfig()
    expect(config.runtimeConfig?.public?.commentsEnabled).toBe(false)
    expect(config.runtimeConfig?.public?.authEnabled).toBe(false)
    expect(handlers).toEqual([])
  })

  it('registers comments handlers for UPSTASH_REDIS_REST_* and exposes the slug allowlist', async () => {
    const { config, handlers } = await loadConfig({
      UPSTASH_REDIS_REST_URL: 'https://redis.example.com',
      UPSTASH_REDIS_REST_TOKEN: 'secret',
    })
    expect(config.runtimeConfig?.public?.commentsEnabled).toBe(true)
    expect(config.runtimeConfig?.public?.authEnabled).toBe(false)
    expect(routes(handlers)).toEqual([
      'GET /api/comments',
      'POST /api/comments',
      'GET /api/comments/stream',
    ])
    const slugs = config.runtimeConfig?.postSlugs ?? []
    expect(slugs).toEqual(expect.arrayContaining([
      'bilingual-static-portfolios-with-nuxt-content',
      'building-reliable-serverless-comments',
    ]))
    expect(slugs.every(slug => POST_SLUG_REGEX.test(slug))).toBe(true)
  })

  it('supports the KV_REST_API_* fallback', async () => {
    const { config, handlers } = await loadConfig({
      KV_REST_API_URL: 'https://kv.example.com',
      KV_REST_API_TOKEN: 'secret',
    })
    expect(config.runtimeConfig?.public?.commentsEnabled).toBe(true)
    expect(routes(handlers)).toContain('GET /api/comments')
    expect(routes(handlers)).toContain('POST /api/comments')
    expect(routes(handlers)).toContain('GET /api/comments/stream')
  })

  it('registers auth handlers for NUXT_PRIVATE_AUTH0_*', async () => {
    const { config, handlers } = await loadConfig({
      NUXT_PRIVATE_AUTH0_DOMAIN: 'tenant.auth0.com',
      NUXT_PRIVATE_AUTH0_CLIENT_ID: 'client',
      NUXT_PRIVATE_AUTH0_CLIENT_SECRET: 'client-secret',
      NUXT_PRIVATE_AUTH0_SESSION_SECRET: 'session-secret',
    })
    expect(config.runtimeConfig?.public?.authEnabled).toBe(true)
    expect(config.runtimeConfig?.public?.commentsEnabled).toBe(false)
    expect(routes(handlers)).toEqual([
      'GET /api/auth/login',
      'GET /api/auth/callback',
      'POST /api/auth/logout',
      'GET /api/auth/me',
    ])
  })

  it('forces both gates off and registers zero handlers on GitHub Pages even with all env vars set', async () => {
    const { config, handlers } = await loadConfig({
      NITRO_PRESET: 'github_pages',
      UPSTASH_REDIS_REST_URL: 'https://redis.example.com',
      UPSTASH_REDIS_REST_TOKEN: 'secret',
      KV_REST_API_URL: 'https://kv.example.com',
      KV_REST_API_TOKEN: 'secret',
      NUXT_PRIVATE_AUTH0_DOMAIN: 'tenant.auth0.com',
      NUXT_PRIVATE_AUTH0_CLIENT_ID: 'client',
      NUXT_PRIVATE_AUTH0_CLIENT_SECRET: 'client-secret',
      NUXT_PRIVATE_AUTH0_SESSION_SECRET: 'session-secret',
    })
    expect(config.runtimeConfig?.public?.commentsEnabled).toBe(false)
    expect(config.runtimeConfig?.public?.authEnabled).toBe(false)
    expect(handlers).toEqual([])
  })
})
