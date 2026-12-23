# Nitro HTTP Caching Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Nitro HTTP `Cache-Control` headers via `routeRules` in `nuxt.config.ts` to cache static assets and prevent API caching without introducing a PWA service worker.

**Architecture:** Define top-level `routeRules` in `nuxt.config.ts` with lowercase `cache-control` headers per static asset directory prefix (`/_nuxt/**`, `/fonts/**`, `/css/**`, `/_ipx/**`, `/notion/**`, `/assets/**`, `/cv/**`) and `no-store` for `/api/**`. Nitro compiles these rules into `.vercel/output/config.json` for Vercel edge serving and applies them at runtime on Node servers, while GitHub Pages static generation continues unaffected.

**Tech Stack:** Nuxt 4.7, Nitro (`nitropack@2.14.0`), Vitest, ESLint (`@nuxt/eslint`), TypeScript.

**Spec:** `docs/superpowers/specs/2026-12-23-nitro-http-caching-design.md`

## Global Constraints

- Nuxt 4.7 (`nuxt.config.ts`) targeting both Vercel (`nuxt build`) and static GitHub Pages (`NITRO_PRESET=github_pages pnpm generate` with `NUXT_APP_BASE_URL`).
- GitHub Pages does not honor custom HTTP headers; `routeRules` headers apply on Vercel and Node (`nuxt preview` / `nuxt start`) and must not break static generation.
- `nuxt.config.ts` must pass `pnpm lint` (`@nuxt/eslint` stylistic rules) and `pnpm typecheck`.
- Do not install `@vite-pwa/nuxt`, register a service worker, modify `public/site.webmanifest`, or add aggressive `max-age` caching to HTML routes (`/en/**`, `/de/**`).
- Do not use `immutable` on unhashed static asset paths (`/fonts/**`, `/css/**`, `/_ipx/**`, `/notion/**`, `/assets/**`, `/cv/**`), and never cache `/api/**`.

## Review Focus

- **Unhashed static assets accidentally marked `immutable`**: `/fonts/**`, `/css/**`, `/_ipx/**`, `/notion/**`, `/assets/**`, and `/cv/**` use unhashed filenames and must never carry `immutable` (only `/_nuxt/**` may); pinned by `tests/unit/cache-rules.test.ts` (`does not mark unhashed asset paths as immutable`).
- **Prerendered HTML routes accidentally matched by cache rules**: `/`, `/en`, `/en/**`, `/de`, `/de/**`, and `/**` must not have `routeRules` cache headers that could serve stale HTML pointing to removed `_nuxt/` chunks after deploy; pinned by `tests/unit/cache-rules.test.ts` (`leaves HTML routes and wildcard root out of routeRules`).
- **Dynamic API routes cached by browser or CDN**: `/api/**` (`/api/flags`, `/api/assistant`, `/api/emails/send`) must explicitly return `no-store` without `public` or `max-age`; pinned by `tests/unit/cache-rules.test.ts` (`sets no-store on /api/**`).
- **Mixed header key casing in Nitro/Vercel output**: All rules must use lowercase `cache-control` so Nitro's `vercel` preset and runtime header matcher never emit duplicate `Cache-Control` / `cache-control` headers; pinned by `tests/unit/cache-rules.test.ts` (`uses lowercase cache-control header keys everywhere`) and the Vercel build output check.
- **GitHub Pages subpath static build compatibility**: Adding `routeRules` must not break `NITRO_PRESET=github_pages NUXT_APP_BASE_URL=/my-new-homepage/ pnpm generate` or omit required static artifacts (`.nojekyll`, `index.html`, `404.html`, `en/index.html`, `de/index.html`); pinned by Task 1 Step 6.

---

### Task 1: Add Nitro `routeRules` Caching Headers and Verify All Build Targets

**Files:**
- Create: `tests/unit/cache-rules.test.ts`
- Modify: `nuxt.config.ts`

**Interfaces:**
- Consumes: `defineNuxtConfig` configuration object in `nuxt.config.ts`
- Produces: Top-level `routeRules` map in `nuxt.config.ts` with 8 exact path patterns (`/_nuxt/**`, `/fonts/**`, `/css/**`, `/_ipx/**`, `/notion/**`, `/assets/**`, `/cv/**`, `/api/**`) each setting `headers: { 'cache-control': string }`

- [ ] **Step 1: Write the failing unit test in `tests/unit/cache-rules.test.ts`**

Load `nuxt.config.ts` with `globalThis.defineNuxtConfig` stubbed as an identity function (restoring/cleaning up `globalThis` in `afterAll`) and assert the exact spec table plus all Review Focus invariants:

```ts
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

interface RouteRule {
  headers?: Record<string, string>
}

interface NuxtConfigShape {
  routeRules?: Record<string, RouteRule>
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
  let previousDefineNuxtConfig: unknown

  beforeAll(async () => {
    const g = globalThis as Record<string, unknown>
    previousDefineNuxtConfig = g.defineNuxtConfig
    g.defineNuxtConfig = (config: unknown) => config
    const mod = await import('../../nuxt.config')
    routeRules = (mod.default as NuxtConfigShape).routeRules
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
})
```

- [ ] **Step 2: Run the unit test to verify it fails**

Run: `pnpm vitest run tests/unit/cache-rules.test.ts`
Expected: FAIL (`expected undefined to be defined` because `routeRules` is not configured in `nuxt.config.ts` yet).

- [ ] **Step 3: Add top-level `routeRules` to `nuxt.config.ts`**

Add `routeRules` directly inside `defineNuxtConfig({ ... })` in `nuxt.config.ts` (placed according to `@nuxt/eslint` key ordering, between `runtimeConfig` and `compatibilityDate`) with the 8 exact entries from the spec:

- `'/_nuxt/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } }`
- `'/fonts/**': { headers: { 'cache-control': 'public, max-age=2592000, stale-while-revalidate=86400' } }`
- `'/css/**': { headers: { 'cache-control': 'public, max-age=86400, stale-while-revalidate=604800' } }`
- `'/_ipx/**': { headers: { 'cache-control': 'public, max-age=604800, stale-while-revalidate=2592000' } }`
- `'/notion/**': { headers: { 'cache-control': 'public, max-age=604800, stale-while-revalidate=2592000' } }`
- `'/assets/**': { headers: { 'cache-control': 'public, max-age=604800, stale-while-revalidate=2592000' } }`
- `'/cv/**': { headers: { 'cache-control': 'public, max-age=3600, stale-while-revalidate=86400' } }`
- `'/api/**': { headers: { 'cache-control': 'no-store' } }`

- [ ] **Step 4: Run unit tests, lint, and typecheck**

Run: `pnpm vitest run tests/unit/cache-rules.test.ts && pnpm lint && pnpm typecheck && pnpm test`
Expected: All tests in `tests/unit/cache-rules.test.ts` PASS, `pnpm lint` exits 0, `pnpm typecheck` exits 0, and full `pnpm test` suite passes.

- [ ] **Step 5: Verify Vercel preset emits all 8 `routeRules` headers in `.vercel/output/config.json`**

Run: `NITRO_PRESET=vercel pnpm build` and inspect `.vercel/output/config.json` with Node to assert that `routes` contains `continue: true` header entries matching all 8 patterns (`/_nuxt`, `/fonts`, `/css`, `/_ipx`, `/notion`, `/assets`, `/cv`, `/api`) with their exact lowercase `cache-control` values.
Expected: Build exits 0 and all 8 header rules are present in `.vercel/output/config.json`.

- [ ] **Step 6: Verify GitHub Pages subpath static generation still succeeds**

Run: `NITRO_PRESET=github_pages NUXT_APP_BASE_URL=/my-new-homepage/ pnpm generate` and check that `.output/public/{.nojekyll,index.html,404.html,en/index.html,de/index.html}` all exist. Then run `pnpm generate` (default root base) to restore `.output/public` for local E2E / preview cleanliness.
Expected: Both `generate` runs exit 0 and all required static artifacts exist.

- [ ] **Step 7: Commit only the caching changes**

Note: Check `git status` first because the repository currently has unrelated staged changes in the index. Do not touch or commit unrelated files; either commit only `nuxt.config.ts`, `tests/unit/cache-rules.test.ts`, `docs/superpowers/specs/2026-12-23-nitro-http-caching-design.md`, and `docs/superpowers/plans/2026-12-23-nitro-http-caching.md` via `git commit --only` (or ask the user if they prefer keeping them unstaged alongside their current work).
