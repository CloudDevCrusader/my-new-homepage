---
phase: 12-posts-real-time-comments
plan: 01
subsystem: content
tags: [nuxt-content, zod, posts, upstash, redis, auth0, i18n, bilingual]

# Dependency graph
requires: []
provides:
  - Bilingual posts_en/posts_de Nuxt Content collections with shared Zod v4 schemas
  - Posts list and detail routes (/en/posts, /de/posts, /en/posts/[slug], /de/posts/[slug]) with EN/DE fallback parity
  - @upstash/redis@1.41.1 dependency for serverless comment store (D-02)
  - Conditional Nitro handler registration for server/comments/* and server/auth/* (D-03)
  - Build-time postSlugs allowlist and commentsEnabled/authEnabled runtime config gates
affects: [12-03, 12-04, 12-05, 12-06, 12-07]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
actuals:
  tokens: 220
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: [@upstash/redis 1.41.1]
  patterns: [posts collections outside CONTENT_TYPES, build-time slug allowlist, conditional nitro:config handlers, EN/DE fallback with noindex]

key-files:
  created:
    - schemas/post.ts
    - schemas/comment.ts
    - content/en/posts/bilingual-static-portfolios-with-nuxt-content.md
    - content/en/posts/building-reliable-serverless-comments.md
    - content/de/posts/bilingual-static-portfolios-with-nuxt-content.md
    - app/composables/usePosts.ts
    - app/components/post/List.vue
    - app/pages/posts/index.vue
    - app/pages/posts/[slug].vue
  modified:
    - content.config.ts
    - app/composables/useContentSearchIndex.ts
    - app/components/FolioMeta.vue
    - nuxt.config.ts
    - .env.example
    - package.json
    - pnpm-lock.yaml

key-decisions:
  - "Posts kept OUT of CONTENT_TYPES so the Notion importer never wipes hand-authored posts; posts_en/posts_de defined as separate collections with ${locale}/posts/** inside importedExcludes()"
  - "displayName excluded from untrusted comment POST body per D-06 — sourced strictly from verified Auth0 session"
  - "Build-time postSlugs allowlist via readdirSync in nuxt.config.ts so serverless functions never call fs.readdir at runtime"
  - "Conditional handler registration: server/comments/* and server/auth/* pushed via hooks['nitro:config'] only when !isGithubPages and env vars present"

patterns-established:
  - "Separate posts collections beside importedCollections, with posts/** excluded inside importedExcludes() helper to preserve literal exclude: [...importedExcludes('en')] test assertions"
  - "Build-time fs read in nuxt.config.ts for serverless-safe slug allowlist passed via runtimeConfig"
  - "Public boolean gates (commentsEnabled, authEnabled) short-circuit all client network calls on static builds"

requirements-completed: [POST-01, COMM-01]

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: "posts_en/posts_de Nuxt Content collections compile from content/{en,de}/posts/*.md without mutating CONTENT_TYPES"
    requirement: "POST-01"
    verification:
      - kind: unit
        ref: "tests/importer/collections.test.ts"
        status: pass
      - kind: unit
        ref: "tests/importer/schema.test.ts"
        status: pass
    human_judgment: false
  - id: D2
    description: "Shared Zod v4 schemas (schemas/post.ts, schemas/comment.ts) validate post frontmatter and comment requests"
    requirement: "POST-01"
    verification:
      - kind: unit
        ref: "pnpm -r typecheck (pre-commit hook)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Seed bilingual posts: EN+DE pair for translated DE (index,follow) and EN-only post for DE fallback (noindex,follow)"
    requirement: "POST-01"
    verification:
      - kind: unit
        ref: "tests/importer/phase4-sections.test.ts"
        status: pass
    human_judgment: false
  - id: D4
    description: "nuxt.config.ts preserves routeRules['/api/**'] as 'no-store' while adding conditional comments/auth handler registration"
    requirement: "COMM-01"
    verification:
      - kind: unit
        ref: "tests/unit/cache-rules.test.ts"
        status: pass
    human_judgment: false
  - id: D5
    description: "@upstash/redis@1.41.1 installed and pinned in package.json/pnpm-lock.yaml after T-12-SC human approval"
    requirement: "COMM-01"
    verification:
      - kind: other
        ref: "package.json contains \"@upstash/redis\": \"1.41.1\""
        status: pass
    human_judgment: false
  - id: D6
    description: "Posts list/detail pages render with tag filter, SEO/hreflang, EN/DE fallback parity, and Phase 11 skeleton contract"
    requirement: "POST-01"
    verification: []
    human_judgment: true
    rationale: "UI rendering and visual behavior require human browser verification; no automated test asserts the rendered pages at this stage."
  - id: D7
    description: "usePosts.ts composable provides allowlisted locale queries with EN fallback and sourceLocale/hasFallback metadata"
    requirement: "POST-01"
    verification: []
    human_judgment: true
    rationale: "Runtime query behavior against Nuxt Content collections requires integration testing or human verification."
  - id: D8
    description: "useContentSearchIndex.ts indexes posts with /posts/<slug> path mapping and navigation group"
    requirement: "POST-01"
    verification: []
    human_judgment: true
    rationale: "Search index behavior requires browser verification of the command palette/content search UI."

# Metrics
duration: 1min
completed: 2026-12-28
status: complete
---

# Phase 12 Plan 01: Posts Vertical Tracer Summary

**Bilingual posts_en/posts_de collections with shared Zod v4 schemas, seed EN/DE posts, /posts routes, @upstash/redis dependency, and conditional Nitro handler wiring for serverless comments**

## Performance

- **Duration:** 1 min
- **Started:** 2026-12-28T03:44:30Z
- **Completed:** 2026-12-28T03:45:49Z
- **Tasks:** 3 (Task 1 checkpoint pre-approved by orchestrator, Tasks 2-3 executed)
- **Files modified:** 16

## Accomplishments

- Created `schemas/post.ts` (Zod v4 post frontmatter schema) and `schemas/comment.ts` (comment request schema with no `displayName` from untrusted body per D-06)
- Added `posts_en`/`posts_de` collections to `content.config.ts` via `postsCollections`, keeping `CONTENT_TYPES` untouched and adding `${locale}/posts/**` inside `importedExcludes()`
- Seeded bilingual posts: EN+DE pair (`bilingual-static-portfolios-with-nuxt-content`) and EN-only post (`building-reliable-serverless-comments`) for DE fallback `noindex` testing
- Created `app/composables/usePosts.ts` mirroring `useImported.ts` with allowlisted locale resolution and EN fallback
- Extended `useContentSearchIndex.ts` with `'posts'` search type, path mapping, and navigation group
- Widened `FolioMeta.vue` page prop union to include `PostPage`
- Created `app/components/post/List.vue` with tag filter bar, TransitionGroup card grid, and Phase 11 skeleton contract
- Created `app/pages/posts/index.vue` and `app/pages/posts/[slug].vue` with SEO/fallback parity
- Installed `@upstash/redis@1.41.1` (approved at T-12-SC checkpoint)
- Wired `nuxt.config.ts`: build-time `postSlugs` allowlist, `commentsEnabled`/`authEnabled` public gates, server-only Upstash/Auth0 runtimeConfig keys, conditional `server/comments/*` and `server/auth/*` handler registration, `/en/posts` + `/de/posts` prerender routes
- Updated `.env.example` with Upstash Redis and Auth0 OIDC PKCE env var documentation

## Task Commits

Each task was committed atomically:

1. **Task 1: Verify @upstash/redis package legitimacy** — checkpoint pre-approved by orchestrator (package verified, user approved, `pnpm add @upstash/redis@1.41.1` already run)
2. **Task 2: Wire Posts vertical tracer** — `02afd41` (feat)
3. **Task 3: Install @upstash/redis, wire nuxt.config.ts conditional hooks & .env.example** — `fd57cc5` (feat)

**Plan metadata:** pending (this commit)

## Files Created/Modified

- `schemas/post.ts` - Zod v4 post frontmatter schema (dependency-free except zod)
- `schemas/comment.ts` - Shared comment request schema (postSlug regex, body bounds, control-char rejection, honeypot, startedAt; no displayName per D-06)
- `content.config.ts` - Added postsCollections with posts_en/posts_de, ${locale}/posts/** inside importedExcludes()
- `content/en/posts/bilingual-static-portfolios-with-nuxt-content.md` - EN seed post (bilingual pair)
- `content/de/posts/bilingual-static-portfolios-with-nuxt-content.md` - DE translation of same post
- `content/en/posts/building-reliable-serverless-comments.md` - EN-only post for DE fallback testing
- `app/composables/usePosts.ts` - Allowlisted post queries with EN fallback, sourceLocale/hasFallback metadata
- `app/composables/useContentSearchIndex.ts` - Extended with 'posts' search type and navigation group
- `app/components/FolioMeta.vue` - Widened page prop union to include PostPage
- `app/components/post/List.vue` - Post card grid with tag filter and Phase 11 skeleton
- `app/pages/posts/index.vue` - Bilingual posts list route with tag filter and SEO
- `app/pages/posts/[slug].vue` - Post detail route with FolioMeta, fallback alert, ContentRenderer, comment slot anchor
- `nuxt.config.ts` - Build-time postSlugs, commentsEnabled/authEnabled gates, conditional handler registration, prerender routes
- `.env.example` - Documented Upstash Redis and Auth0 OIDC PKCE env vars
- `package.json` / `pnpm-lock.yaml` - @upstash/redis@1.41.1 dependency

## Decisions Made

- Posts kept OUT of `CONTENT_TYPES` so the Notion importer never wipes hand-authored posts; separate `posts_en`/`posts_de` collections defined beside `importedCollections`
- `displayName` excluded from untrusted comment POST body per D-06 — sourced strictly from verified Auth0 session server-side
- Build-time `postSlugs` allowlist computed via `readdirSync` in `nuxt.config.ts` so serverless Vercel functions never call `fs.readdir` at runtime
- Conditional handler registration via `hooks['nitro:config']` only when `!isGithubPages` and required env vars present — handlers live under `server/comments/` and `server/auth/` (NOT `server/api/`) so GitHub Pages static builds never auto-register them

## Deviations from Plan

None - plan executed exactly as written. Note: Task 1 checkpoint was pre-approved by the orchestrator (package verified, user approved, installation already completed); Tasks 2-3 proceeded without re-asking for approval per the checkpoint context.

**Total deviations:** 0 auto-fixed. **Impact:** No deviations from plan scope.

## Issues Encountered

- The working tree contained pre-existing uncommitted changes to `nuxt.config.ts` and `.env.example` (Auth0 `NUXT_PUBLIC_AUTH0_*` public config from a separate effort). These were preserved and committed alongside the Task 3 changes since both files belong to Task 3's file list and the changes could not be separated at the hunk level without stashing (which is prohibited for sequential execution). The pre-existing changes use different env var names (`NUXT_PUBLIC_AUTH0_*` vs the plan's `NUXT_PRIVATE_AUTH0_*`) and coexist without conflict.
- A previous execution attempt had already created `schemas/post.ts`, `schemas/comment.ts`, `content.config.ts` modifications, seed posts, and `app/composables/usePosts.ts`. These were verified against the plan specification and retained.

## User Setup Required

None - no external service configuration required for this plan. Upstash Redis and Auth0 credentials are documented in `.env.example` but must be provisioned by the owner when ready for live comments (planned for Waves 3-4).

## Next Phase Readiness

- Posts vertical slice is complete: schemas, collections, seed content, composables, components, and routes are in place
- `nuxt.config.ts` conditionally wires `server/comments/*` and `server/auth/*` handlers — handler files will be created in plans 12-05 (comments) and 12-03 (Auth0)
- i18n keys for posts/comments/navigation were already in place from Plan 12-02
- Ready for Plan 12-03 (Auth0 OIDC PKCE handlers) and Plan 12-04 (breadcrumbs/nav links)

---
*Phase: 12-posts-real-time-comments*
*Plan: 01*
*Completed: 2026-12-28*
