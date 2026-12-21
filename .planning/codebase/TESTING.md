---
last_mapped_commit: 3c1402b356da8650a89e4dd4d4fcb46656c40a68
last_mapped_at: 2026-12-21
---
# Testing Patterns

**Analysis Date:** 2026-12-21

## Test Framework

**Runner:**
- **Unit & integration tests:** Vitest `5.1.2` (`environment: 'node'`)
  - Config: `vitest.config.ts`
- **End-to-end browser tests:** Playwright `@playwright/test` `^1.66.0` (Chromium across 4 projects: `desktop`, `mobile`, `reduced-motion`, `no-js`)
  - Config: `playwright.config.ts`
- **AI grounded-answer evals (Gate B, optional/API-key gated):** Promptfoo `^0.128.0`
  - Config: `evals/promptfooconfig.yaml`, provider: `evals/generate-grounded-answer.ts`, dataset: `evals/reference-dataset.yaml`
- **Build/phase verification shell gates:** Bash scripts under `scripts/check-*.sh`

**Assertion Library:**
- Vitest built-in `expect` (`import { describe, expect, it } from 'vitest'`) for unit/integration suites.
- Playwright built-in `expect` (`import { expect, test } from '@playwright/test'`) with web-first async matchers (`toBeVisible`, `toHaveURL`, `toHaveAttribute`, `toHaveCSS`, `toHaveClass`, `toHaveCount`, `expect.poll`) for E2E suites.

**Run Commands:**
```bash
pnpm test                  # Run all Vitest unit/integration tests (vitest run)
pnpm test:coverage         # Run Vitest with V8 coverage (@vitest/coverage-v8)
pnpm exec vitest           # Run Vitest in watch mode
pnpm generate && pnpm test:e2e   # Build static site (.output/public) and run Playwright E2E suite
pnpm check:idempotent      # Verify pnpm import:notion produces zero git diff or untracked files
NUXT_PRIVATE_AI_API_KEY=... pnpm exec promptfoo eval -c evals/promptfooconfig.yaml --fail-on-error  # Gate B AI evals
```

## Test File Organization

**Location:**
- Keep all automated tests in the dedicated top-level `tests/` directory, separated by domain rather than co-located with source files.
- Keep Promptfoo AI evaluation configs and reference datasets in `evals/`.
- Keep static-output verification shell scripts in `scripts/`.

**Naming:**
- `tests/importer/*.test.ts` — Vitest suites for importer pipeline, schema, overrides, PII, and composable behavior (`*.test.ts` matched by `vitest.config.ts`).
- `tests/assistant/*.test.ts` and `tests/assistant/*.spec.ts` — Vitest suites for assistant citations, guardrails, markdown sanitization, corpus budget/determinism, `llms.txt`, and PII scanning (both `tests/**/*.test.ts` and `tests/assistant/**/*.spec.ts` are included in `vitest.config.ts`).
- `tests/e2e/*.spec.ts` — Playwright browser tests (`playwright.config.ts` sets `testDir: './tests/e2e'`). Shared E2E helpers live in `tests/e2e/helpers.ts`. (Note: `tests/e2e/tmp-double.spec.ts` is an untracked/leftover debug harness with hardcoded local screenshot paths and should not be used as a template.)

**Structure:**
```
tests/
├── assistant/              # Vitest: AI assistant guardrails, citations, markdown, corpus, llms, PII
│   ├── citations.test.ts
│   ├── corpus.spec.ts
│   ├── guardrails.spec.ts
│   ├── llms.spec.ts
│   ├── markdown.spec.ts
│   └── pii.spec.ts
├── e2e/                    # Playwright: static site (.output/public) served by scripts/serve-static.mjs
│   ├── helpers.ts
│   ├── background.spec.ts
│   ├── catalog-seo-a11y.spec.ts
│   ├── journeys-and-interactions.spec.ts
│   ├── motion.spec.ts
│   ├── navigation-and-i18n.spec.ts
│   ├── phase6.spec.ts
│   ├── phase7.spec.ts
│   ├── portfolio.spec.ts
│   └── themes.spec.ts
└── importer/               # Vitest: Notion importer, schemas, DE overrides, collections, Phase 4 checks
    ├── collections.test.ts
    ├── csv.test.ts
    ├── experience.test.ts
    ├── importer.test.ts
    ├── integrity.test.ts
    ├── merge.test.ts
    ├── overrides.test.ts
    ├── phase4-composable.test.ts
    ├── phase4-experience.test.ts
    ├── phase4-projects.test.ts
    ├── phase4-sections.test.ts
    ├── pii.test.ts
    ├── profile.test.ts
    ├── report.test.ts
    └── schema.test.ts
```

## Test Structure

**Suite Organization (Vitest):**
```typescript
// tests/assistant/citations.test.ts
import { describe, expect, it } from 'vitest'

import { allowedRoutesFor, createCitationFilter, filterCitations, isAllowedCitationPath } from '../../server/assistant/citations'

const EN = allowedRoutesFor('en')

describe('citation allowlist filtering', () => {
  it('allows allowlisted portfolio routes', () => {
    expect(filterCitations('See [Apollo](/en/works/apollo-kpi-dashboard).', EN))
      .toBe('See [Apollo](/en/works/apollo-kpi-dashboard).')
  })

  it('handles links split across deltas', () => {
    const filter = createCitationFilter(EN)
    const out = [
      filter.push('m1', 'Read [Apollo](/en/works/'),
      filter.push('m1', 'apollo-kpi-dashboard) and [bad](https://evil.test/x).'),
    ].join('')
    expect(out).toBe('Read [Apollo](/en/works/apollo-kpi-dashboard) and bad.')
  })
})
```

**Suite Organization (Playwright E2E):**
```typescript
// tests/e2e/portfolio.spec.ts
import { expect, test } from '@playwright/test'
import { assertCleanRouteRender, attachPageDiagnostics } from './helpers'

const CORE_ROUTES = ['/en', '/en/experience', '/en/works', '/de', '/de/works']

test.describe('Core routes render cleanly with zero broken images or runtime errors', () => {
  for (const route of CORE_ROUTES) {
    test(`${route} loads without errors, overflow, raw URLs, or broken images`, async ({ page }) => {
      await assertCleanRouteRender(page, route)
    })
  }
})
```

**Patterns:**
- **Data-driven parameterization:** Loop over arrays of routes, themes, viewports, or catalog items discovered from `content/en/project/*.md` (`discoverImportedProjects()` in `tests/e2e/helpers.ts`) to register one test per item.
- **Project-scoped E2E guards:** Use `test.skip(testInfo.project.name !== 'desktop', 'reason')` or `test.skip(testInfo.project.name === 'no-js', 'reason')` when a test targets a specific Playwright project profile (`tests/e2e/motion.spec.ts`, `tests/e2e/catalog-seo-a11y.spec.ts`, `tests/e2e/themes.spec.ts`).
- **Diagnostic assertions on every E2E route:** Use `attachPageDiagnostics(page)` or `assertCleanRouteRender(page, route)` from `tests/e2e/helpers.ts` to fail on uncaught `pageerror`, `console.error`, HTTP `>= 400` local responses, broken/external `<img>` tags, horizontal overflow, raw URL link text, or broken title branding.
- **Custom assertion messages:** Supply the second argument to `expect(actual, 'contextual message')` in loops so failures identify the exact file, route, or field (`tests/importer/integrity.test.ts`, `tests/assistant/llms.spec.ts`, `tests/e2e/catalog-seo-a11y.spec.ts`).
- **Teardown:** Clean up temporary directories in `finally` blocks (`tests/assistant/corpus.spec.ts`), restore fake timers in `finally` (`tests/assistant/guardrails.spec.ts`), and delete global mocks in `afterAll` (`tests/importer/phase4-composable.test.ts`).

## Mocking

**Framework:** Vitest `vi` timers (`vi.useFakeTimers`, `vi.setSystemTime`, `vi.useRealTimers`), manual lightweight fakes/stubs, and Playwright route/DOM interception (`page.route`, `page.addInitScript`, `page.emulateMedia`).

**Patterns:**
- **Fake timers for time-window logic (`tests/assistant/guardrails.spec.ts`):**
  ```typescript
  vi.useFakeTimers()
  const start = Date.now()
  vi.setSystemTime(start)
  try {
    // advance time across burst & sliding windows
    vi.setSystemTime(start + 61_000)
    expect429(() => enforceRateLimit(event))
  }
  finally {
    vi.useRealTimers()
  }
  ```
- **Minimal H3 event stubs (`tests/assistant/guardrails.spec.ts`):**
  ```typescript
  function eventFor(ip: string): H3Event {
    const headers = new Headers({ 'x-forwarded-for': ip })
    const socket = { remoteAddress: ip }
    return {
      node: { req: { headers, socket } },
      req: { headers, socket },
    } as unknown as H3Event
  }
  ```
- **Testing Nuxt composables in plain Vitest (`tests/importer/phase4-composable.test.ts`):** Because `vitest.config.ts` runs in pure `node` without the Nuxt test harness, `phase4-composable.test.ts` bundles `app/composables/useImported.ts` in `beforeAll` via `esbuild.buildSync` (rewriting `~~/` aliases), assigns a stub `globalThis.queryCollection`, and deletes it in `afterAll`.
- **Network delay & browser API interception in Playwright (`tests/e2e/motion.spec.ts`, `tests/e2e/phase6.spec.ts`):** Use `page.route()` to hold route payloads for loading-mask visibility checks, `page.addInitScript()` to spy on `window.scrollTo` or `document.startViewTransition`, `page.evaluate()` to stub `window.print`, and `page.emulateMedia({ reducedMotion, media })` to verify reduced-motion and `@media print` behavior.

**What to Mock:**
- System time (`vi.useFakeTimers`) for rate-limit windows.
- Nuxt runtime globals (`queryCollection`) and `H3Event` objects in pure Node unit tests.
- Browser side effects (`window.print`) and artificial network latency (`page.route`) in Playwright specs.
- Third-party analytics scripts (`/_vercel/insights/script.js`, `/_vercel/speed-insights/script.js`), stubbed with empty 200 JS responses by `scripts/serve-static.mjs` during E2E runs.

**What NOT to Mock:**
- The Notion importer filesystem pipeline: run `runImport()` against the real `notion-export/` directory (or a `fs.cpSync` copy in `os.tmpdir()`) rather than mocking `node:fs`.
- Markdown/AST sanitization: run the real `@nuxtjs/mdc` parser (`parseAssistantMarkdown`) in `tests/assistant/markdown.spec.ts`.
- Zod validation schemas: test real `frontmatterSchema` and `assistantRequestSchema` parsing directly.
- Static site rendering in E2E: always test against the real prerendered `.output/public` served by `scripts/serve-static.mjs`.

## Fixtures and Factories

**Test Data:**
- **Real export fixture:** Importer tests read directly from `notion-export/` (`const INPUT = path.resolve(__dirname, '../../notion-export')`) and write outputs to isolated temporary directories via `fs.mkdtempSync(path.join(os.tmpdir(), 'prefix-'))`. For destructive/negative tests (broken links, missing images), clone `notion-export/` with `fs.cpSync` via a `tmpCopy()` factory (`tests/importer/integrity.test.ts`):
  ```typescript
  function tmpCopy(): { input: string, out: string } {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'integrity-'))
    const input = path.join(base, 'export')
    fs.cpSync(INPUT, input, { recursive: true })
    return { input, out: path.join(base, 'out') }
  }
  ```
- **Inline factory builders:** Small domain objects (`samplePages: PageOut[]` in `tests/assistant/corpus.spec.ts`, `eventFor(ip)` in `tests/assistant/guardrails.spec.ts`, crafted `MDCRoot` ASTs in `tests/assistant/markdown.spec.ts`) are defined inline at the top of each test file.
- **Generated artifact assertions:** `tests/assistant/llms.spec.ts`, `tests/assistant/pii.spec.ts`, and `tests/assistant/corpus.spec.ts` read committed generated artifacts (`public/llms.txt`, `public/llms-full.txt`, `server/assistant/corpus.generated.ts`, `content/en/**`) directly to enforce invariants.
- **E2E catalog discovery:** `discoverImportedProjects()` in `tests/e2e/helpers.ts` parses `content/en/project/*.md` with `gray-matter` so E2E catalog tests stay synchronized with imported Notion records automatically.
- **AI eval dataset:** `evals/reference-dataset.yaml` stores structured EN/DE evaluation prompts and assertions for Promptfoo Gate B.

**Location:**
- No dedicated `tests/fixtures/` folder exists; use `notion-export/`, committed `content/` + `public/` artifacts, inline builders, and `tests/e2e/helpers.ts`.

## Coverage

**Requirements:** None enforced in `vitest.config.ts` or CI (`.github/workflows/deploy.yml` runs `pnpm test`, not `pnpm test:coverage`).

**View Coverage:**
```bash
pnpm test:coverage
```
Uses `@vitest/coverage-v8` (`5.1.2`); output writes to `coverage/` (ignored in `eslint.config.mjs`).

## Test Types

**Unit Tests (Vitest — `tests/importer/`, `tests/assistant/`):**
- Pure functions, parsers, slugs, CSV parsing, markdown/AST sanitization, citation filtering, Zod schemas, rate-limiting guardrails, PII regex scanners, and static source-code hygiene checks (e.g., asserting `importer/` has zero network calls in `tests/importer/importer.test.ts` and `schemas/content-frontmatter.ts` imports only `zod` in `tests/importer/schema.test.ts`).

**Integration Tests (Vitest — `tests/importer/`, `tests/assistant/`):**
- Full offline importer execution (`runImport`), byte-for-byte determinism across two temp runs, DE override merging, generated `corpus.generated.ts` budget (< 40 KB) and route coverage, and `useImported` composable behavior via `esbuild` bundling.

**E2E Tests (Playwright — `tests/e2e/`):**
- Configured in `playwright.config.ts` with `fullyParallel: true`, `forbidOnly: !!process.env.CI`, `retries: process.env.CI ? 1 : 0`, `reporter: 'list'`, and `trace: 'on-first-retry'`.
- Automatically spawns `scripts/serve-static.mjs` against `.output/public` on `http://127.0.0.1:4173` (overridable via `E2E_PORT`).
- Four browser profiles:
  - `desktop` (`1280x800` Chromium)
  - `mobile` (`375x812` Chromium with `hasTouch: true`, `isMobile: true`)
  - `reduced-motion` (`1280x800`, `reducedMotion: 'reduce'`, runs `motion.spec.ts` only)
  - `no-js` (`1280x800`, `javaScriptEnabled: false`, runs `motion.spec.ts` only)
- Covers core route rendering, full EN/DE project catalog, SEO (`robots.txt`, sitemaps, `hreflang`, `noindex` policy), accessibility landmarks & focus rings, AOS scroll reveals & View Transitions, multi-theme switching & persistence, animated background viewports, printable CV & PDF artifact headers, legal pages, `llms.txt` content-type, and unconfigured AI assistant fallback.

**AI Evaluation Tests (Promptfoo — `evals/`):**
- Offline-optional Gate B suite (`evals/promptfooconfig.yaml`) invoking `generateGroundedAnswer()` via `evals/generate-grounded-answer.ts`. Combines deterministic JS assertions (zero PII, allowlisted internal links, EN/DE language match) with 6 `llm-rubric` judges.

**Static Build & Idempotency Shell Gates (`scripts/check-*.sh`):**
- `scripts/check-idempotent.sh` (`pnpm check:idempotent`): re-runs `pnpm import:notion` and asserts clean `git diff --exit-code` and zero untracked files.
- `scripts/check-leftovers.sh`, `scripts/check-phase4.sh`, `scripts/check-phase5.sh`, `scripts/check-phase6.sh`: verify `.output/public` static HTML and repo invariants against template leftovers, route coverage, and SEO rules.

## Common Patterns

**Async Testing:**
```typescript
// Vitest async parsing (tests/assistant/markdown.spec.ts)
it('keeps allowlisted relative and same-host links as normalized internal anchors', async () => {
  const md = 'See [Apollo](/en/works/apollo-kpi-dashboard?ref=1) and [CV](https://markuswagner.cloud/en/cv#top).'
  const ast = await parseAssistantMarkdown(md, EN, { highlight: false })
  const links = collectElements(ast.children, 'a')

  expect(links).toHaveLength(2)
  expect(links[0]?.props?.href).toBe('/en/works/apollo-kpi-dashboard')
})

// Playwright async polling for CSS/animation state (tests/e2e/motion.spec.ts)
await section.scrollIntoViewIfNeeded()
await expect(section).toHaveClass(/aos-animate/)
await expect.poll(
  () => section.evaluate(el => Number.parseFloat(getComputedStyle(el).opacity)),
  { timeout: 5_000 },
).toBe(1)
```

**Error Testing:**
```typescript
// Synchronous error matching (tests/importer/integrity.test.ts, tests/assistant/guardrails.spec.ts)
expect(() => runImport(t)).toThrow(/unresolved Images ref nope\/missing\.jpg/)
expect(() => trimAndValidateMessages([{ role: 'user', content: 'hello\u0000world' }]))
  .toThrowError(/control characters/)

// Inspecting structured h3 HTTP errors (tests/assistant/guardrails.spec.ts)
function expect429(fn: () => void) {
  try {
    fn()
    throw new Error('expected 429')
  }
  catch (err: unknown) {
    const e = err as { statusCode?: number, headers?: Record<string, string>, cause?: { headers?: Record<string, string> } }
    expect(e.statusCode).toBe(429)
    const headers = (e.headers ?? e.cause?.headers) as unknown
    const retryAfter = headers instanceof Headers
      ? headers.get('Retry-After')
      : (headers as Record<string, string> | undefined)?.['Retry-After']
    expect(retryAfter).toBeDefined()
  }
}
```

---

*Testing analysis: 2026-12-21*
