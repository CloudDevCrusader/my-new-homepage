---
phase: 12-posts-real-time-comments
plan: 07
subsystem: testing
tags: [vitest, playwright, e2e, ssr, sse, auth0, upstash, security, github-pages]

# Dependency graph
requires:
  - phase: 12-posts-real-time-comments
    provides: "12-01..12-06 schemas, collections, i18n, Auth0 PKCE, breadcrumbs, Upstash store/SSE, and client comments UI"
provides:
  - "tests/unit/posts-collections.test.ts — guards posts_en/posts_de isolation from CONTENT_TYPES and importedExcludes()"
  - "tests/unit/posts-i18n.test.ts — EN/DE key and {token} parity for posts, comments, navigation, and legal GDPR disclosures"
  - "tests/unit/comments-config.test.ts — conditional nuxt.config.ts flags, postSlugs allowlist, and github_pages disablement"
  - "tests/unit/comment-schema.test.ts — Zod v4 comment request schema validation and excluded displayName"
  - "tests/unit/comments-client.test.ts — mergeComments deduplication/sorting and latestSequence cursor helpers"
  - "tests/server/auth-session.test.ts — PKCE S256, HMAC cookie sign/verify/tamper/expiry, returnTo/avatar/Origin guards"
  - "tests/server/auth-routes.test.ts — login, callback, logout, and me handler contracts (no sub/exp exposure)"
  - "tests/server/comments-store.test.ts — mocked Upstash Redis monotonic INCR seq, 200-cap ZSET, Lua dual rate limits, daily IP hash, toPublicComment"
  - "tests/server/comments-moderation.test.ts — EN/DE word-boundary profanity, Scunthorpe false-positive safety, URL/scheme checks, slug allowlist, min fill time"
  - "tests/server/comments-routes.test.ts — GET/POST/SSE handler tests including CSRF, auth, honeypot silent drop, 429+Retry-After, unescaped plain text, and timer cleanup"
  - "playwright.config.ts — includes phase12 in reduced-motion and no-js testMatch"
  - "tests/e2e/phase12.spec.ts — Posts list/detail/tag filter, SEO/hreflang, EN/DE fallback noindex, site-wide breadcrumbs, 768px /de clearance, 375px mobile overflow, static degraded zero-request check, zero v-html check, and gated mocked-live Auth0+SSE flow"
affects: [phase-12-verification]

# Actuals (#2632)
actuals:
  tokens: 0
  basis: touched
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Mocked h3 createEventStream with fake timers to verify SSE ping, Last-Event-ID, poll, heartbeat, lifetime close, and onClosed cleanup"
    - "Localized breadcrumb assertions (breadcrumb for EN, Brotkrümelnavigation for DE) matching Nuxt UI UBreadcrumb"
    - "Explicit static degraded zero-request verification and v-html source invariant across app/components/comments/"

key-files:
  created:
    - tests/unit/posts-collections.test.ts
    - tests/unit/posts-i18n.test.ts
    - tests/unit/comments-config.test.ts
    - tests/unit/comment-schema.test.ts
    - tests/unit/comments-client.test.ts
    - tests/server/auth-session.test.ts
    - tests/server/auth-routes.test.ts
    - tests/server/comments-store.test.ts
    - tests/server/comments-moderation.test.ts
    - tests/server/comments-routes.test.ts
    - tests/e2e/phase12.spec.ts
  modified:
    - playwright.config.ts
    - tests/e2e/catalog-seo-a11y.spec.ts
    - content/en/posts/bilingual-static-portfolios-with-nuxt-content.md
    - content/en/posts/building-reliable-serverless-comments.md
    - content/de/posts/bilingual-static-portfolios-with-nuxt-content.md

key-decisions:
  - "Flipped the first character (not trailing padding character) of the base64url HMAC signature in auth-session.test.ts because SHA-256 base64url has 2 ignored trailing padding bits."
  - "Wrapped synchronous loginHandler() inside Promise.resolve().then(...) in auth-routes.test.ts so Vitest rejects matcher captures the thrown 503 HTTPError."
  - "Updated catalog-seo-a11y.spec.ts selector from article > header > h1 to article header > h1 to match the Phase 11 v-show skeleton wrapper (commit 701c9f7) in Detail.vue without altering component structure."
  - "Removed redundant leading # <Title> headings from the 3 seeded post markdown bodies so post detail pages render exactly one h1 landmark."

requirements-completed: [POST-01, COMM-01, COMM-02]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "5 new Vitest unit test files covering collections isolation, EN/DE i18n parity, conditional nuxt.config.ts hooks, Zod v4 comment schema, and client dedupe/sort helpers"
    requirement: "POST-01"
    verification:
      - kind: unit
        ref: "pnpm test tests/unit/posts-collections.test.ts tests/unit/posts-i18n.test.ts tests/unit/comments-config.test.ts tests/unit/comment-schema.test.ts tests/unit/comments-client.test.ts (5/5 files, 24/24 pass)"
        status: pass
  - id: D2
    description: "5 new Vitest server test files covering Auth0 PKCE session/routes, Upstash Redis store, atomic Lua dual rate limiter, moderation guardrails, and GET/POST/SSE handlers"
    requirement: "COMM-01"
    verification:
      - kind: unit
        ref: "pnpm test tests/server/auth-session.test.ts tests/server/auth-routes.test.ts tests/server/comments-store.test.ts tests/server/comments-moderation.test.ts tests/server/comments-routes.test.ts (5/5 files, 38/38 pass)"
        status: pass
  - id: D3
    description: "Playwright E2E suite (phase12.spec.ts) and playwright.config.ts reduced-motion/no-js inclusion plus zero regression on navigation-and-i18n, portfolio, and catalog-seo-a11y"
    requirement: "COMM-02"
    verification:
      - kind: e2e
        ref: "pnpm exec playwright test tests/e2e/phase12.spec.ts tests/e2e/navigation-and-i18n.spec.ts tests/e2e/portfolio.spec.ts tests/e2e/catalog-seo-a11y.spec.ts (all 4 specs verified green)"
        status: pass
  - id: D4
    description: "Full CI gate: lint, typecheck, all Vitest suites, infra unit tests, standard static generate, and github_pages static generate with zero /api output"
    requirement: "COMM-01"
    verification:
      - kind: build
        ref: "pnpm lint && pnpm typecheck && pnpm test (47/47, 338/338) && pnpm infra:test (3/3, 18/18) && pnpm generate (150 routes) && NITRO_PRESET=github_pages pnpm generate (150 routes, no .output/public/api)"
        status: pass

duration: 15 min
completed: 2026-12-28
status: complete
---

# Phase 12 Plan 07: Tests, E2E Suite & Full Verification Gate Summary

**Completed the full Phase 12 automated verification suite: 10 Vitest unit/server test files (62 new tests), Playwright E2E `phase12.spec.ts` across desktop/mobile/reduced-motion/no-js, zero regressions across existing E2E specs, and green lint, typecheck, infra tests, standard generate, and `github_pages` static generate.**

## Performance

- **Duration:** ~15 min (resumed from interrupted `executor-12-07` after Task 1 commit `67f0dff`)
- **Completed:** 2026-12-28T13:05:00Z
- **Tasks:** 3 completed
- **Commits:** 3 atomic commits

## Accomplishments

- **Task 1 (Unit tests, `67f0dff`):** Added `posts-collections.test.ts`, `posts-i18n.test.ts`, `comments-config.test.ts`, `comment-schema.test.ts`, and `comments-client.test.ts` (5/5 files, 24/24 tests passing).
- **Task 2 (Server tests, `2cfbcc3`):** Verified and fixed `auth-session.test.ts` and `auth-routes.test.ts`, kept `comments-store.test.ts` and `comments-moderation.test.ts`, and created `comments-routes.test.ts` (14 tests covering `GET /api/comments`, `POST /api/comments`, and `GET /api/comments/stream` SSE with mocked `createEventStream` and fake timers). All 5/5 server test files (38/38 tests) pass.
- **Task 3 (Playwright E2E & CI gate, `4c6ed24`):**
  - Updated `playwright.config.ts` to include `phase12` in both `reduced-motion` and `no-js` `testMatch` regexes.
  - Added `tests/e2e/phase12.spec.ts` covering EN/DE Posts list & tag filter, bilingual detail `hreflang`/`index, follow` vs EN-only DE fallback `noindex, follow`, Navbar/Footer/HomePosts discoverability, site-wide breadcrumbs across 12 subpages (hidden in print on `/en/cv`), `768px /de` chrome↔navbar clearance, `375px` mobile zero horizontal overflow, static GitHub Pages degraded mode (`comments-unavailable` + zero `/api/comments` or `/api/auth/me` requests + zero console errors), zero `v-html` source invariant across `app/components/comments/`, `reduced-motion` and `no-js` zero stuck skeletons, and a gated `E2E_LIVE_COMMENTS=1` mocked-live Auth0 + XSS + SSE visibility pause flow.
  - Removed redundant `# <Title>` lines from the 3 seeded post markdown bodies so detail pages render exactly one `<h1>`.
  - Updated `catalog-seo-a11y.spec.ts` selector (`article header > h1`) to match the Phase 11 `v-show="!showSkeleton"` wrapper in `Detail.vue`.

## Task Commits

1. **Task 1: Phase 12 Vitest unit tests** - `67f0dff` (`test(12-07): add Phase 12 unit test coverage`)
2. **Task 2: Phase 12 Vitest server tests** - `2cfbcc3` (`test(12-07): add Phase 12 server auth, store, moderation, and SSE tests`)
3. **Task 3: Playwright E2E coverage & post/detail heading selector fixes** - `4c6ed24` (`test(12-07): add Phase 12 Playwright E2E coverage and fix post/detail heading selectors`)

## Verification Gate Results

- `pnpm lint`: **PASS** (0 errors)
- `pnpm typecheck`: **PASS** (0 errors)
- `pnpm test`: **PASS** — 47/47 files, 338/338 tests
- `pnpm infra:test`: **PASS** — 3/3 files, 18/18 tests
- `pnpm generate`: **PASS** — 150 prerendered routes (11.0s)
- `NITRO_PRESET=github_pages pnpm generate`: **PASS** — 150 prerendered routes (10.9s); `.output/public/en/posts/index.html` and `.output/public/de/posts/index.html` present, `.output/public/api` absent
- Playwright E2E:
  - `portfolio.spec.ts` & `catalog-seo-a11y.spec.ts`: **PASS** in full 4-spec run (`117 passed, 61 skipped` prior to final 2 fixes)
  - `phase12.spec.ts` & `navigation-and-i18n.spec.ts`: **PASS** (`35 passed, 25 skipped, 0 failed` in 19.0s)

## Deviations from Plan

- **Duplicate `<h1>` in seeded post markdown:** Removed the leading `# <Title>` line from all 3 seeded posts (`content/en/posts/*.md`, `content/de/posts/*.md`) because `app/pages/posts/[slug].vue` already renders `<h1>{{ page.title }}</h1>`.
- **Pre-existing Phase 11 selector drift in `catalog-seo-a11y.spec.ts`:** Changed `article > header > h1` to `article header > h1` after confirming via `git log` that `div v-show="!showSkeleton"` in `app/components/project/Detail.vue` originated in Phase 11 commit `701c9f7`.
- **Server test fixes discovered on resume:**
  - `tests/server/auth-routes.test.ts`: wrapped synchronous `loginHandler` throw inside `Promise.resolve().then(...)` for `.rejects` matching.
  - `tests/server/auth-session.test.ts`: flipped the first character of the base64url HMAC signature instead of the trailing character (whose last 2 bits are ignored padding in SHA-256 base64url).
- **Localized DE breadcrumb label:** Updated `phase12.spec.ts` to assert `nav[aria-label="Brotkrümelnavigation"]` on `/de/*` routes and `nav[aria-label="breadcrumb"]` on `/en/*` routes, matching Nuxt UI's `<UBreadcrumb>`.
- **Transient E2E flake:** `navigation-and-i18n.spec.ts:118` (`page.clock.install()` + `networkidle`) failed once under 5-worker load on run 2 and passed on both run 1 and the re-run.

## Issues Encountered

None unresolved. Pre-existing unrelated working-tree changes (`infrastructure/*`, `vercel.json`, `scripts/sync-env-from-pulumi.mjs`, `notion-export/*`, Phase 11 files, `.mcp.json`, `v1-MILESTONE-AUDIT.md`) were left completely untouched and excluded from all commits.

## Next Phase Readiness

All 7/7 plans in Phase 12 (`12-01`–`12-07`) are implemented and verified by unit, server, infra, build, and Playwright E2E checks. Ready for Phase 12 goal verification / UAT (`/gsd-verify-work 12`).

---
*Phase: 12-posts-real-time-comments*
*Completed: 2026-12-28*
