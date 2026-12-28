---
phase: 12-posts-real-time-comments
plan: 06
subsystem: comments
tags: [nuxt, vue, sse, intersection-observer, visibility-api, xss-safe, auth0, i18n, comments]

# Dependency graph
requires:
  - phase: 12-01
    provides: [comment schemas, posts routes, commentsEnabled/authEnabled runtime gates]
  - phase: 12-03
    provides: [useAuth composable with authEnabled gating and safe login URLs]
  - phase: 12-04
    provides: [LayoutPageBreadcrumb component]
  - phase: 12-05
    provides: [/api/comments GET/POST and /api/comments/stream SSE handler contracts]
provides:
  - Client Comments experience: useComments composable with pure dedupe helpers and viewport/visibility-gated SSE lifecycle
  - Four modular comment components (AuthBar, Item, Form, Section) with strict plain-text XSS safety and Phase 11 skeletons
  - Posts detail page wiring: LayoutPageBreadcrumb + CommentsSection with static unavailable fallback
affects: [12-07]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
actuals:
  tokens: 6558
  tasks: 3
  commits: 3
  plan_head_before: c2ed2c2a3e9ac67c6ebef1f6d5ae69d2175d980b
  plan_head_after: afd43161a9044124f3c029a33a7b39b9f41dd786

# Tech tracking
tech-stack:
  added: []
  patterns: [commentsEnabled runtime gate short-circuiting all client fetch/EventSource calls, IntersectionObserver + visibilitychange SSE lifecycle with bounded reconnect cap, immediate POST-response merge deduplicated against later SSE copies, strict mustache-only plain-text rendering]

key-files:
  created:
    - app/composables/useComments.ts
    - app/components/comments/AuthBar.vue
    - app/components/comments/Item.vue
    - app/components/comments/Form.vue
    - app/components/comments/Section.vue
  modified:
    - app/pages/posts/[slug].vue

key-decisions:
  - "Single useComments instance lives in Section.vue; Form.vue receives the submit function and error state as props so there is never a duplicate composable instance, duplicate load, or second EventSource."
  - "Section.vue invokes useAuth() only when commentsEnabled is true (build-time-static flag), guaranteeing ZERO API/auth/SSE calls in the unavailable branch even in mixed configurations where auth is enabled but comments are not."
  - "SSE reconnects are manual (close + timed reopen with after=lastSeq) rather than relying on EventSource auto-reconnect, so a bounded reconnect cap can stop a failing stream from burning Upstash/Fluid Compute quota."
  - "submit() uses ofetch retry: 0 explicitly; h3 error codes are read from the nested response body data.data.code and Retry-After from response headers."

patterns-established:
  - "Pure mergeComments/latestSequence helpers exported from a composable for later unit testing (plan 12-07)"
  - "Phase 11 USkeleton contract reused verbatim for the comments loading state (loading defaults false; client-gated fetch so SSR/no-js render zero stuck skeletons)"
  - "Conditional composable invocation for zero-call static degradation"

requirements-completed: [COMM-01, COMM-02]

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: "useComments.ts composable: pure mergeComments/latestSequence dedupe helpers, commentsEnabled gate short-circuiting all network calls, IntersectionObserver + visibilitychange SSE lifecycle with reconnect cap, and immediate poster POST merge"
    requirement: "COMM-01"
    verification:
      - kind: other
        ref: "pnpm lint && pnpm typecheck"
        status: pass
    human_judgment: true
    rationale: "SSE viewport/visibility gating, reconnect, and dedupe runtime behavior require the browser E2E and unit suites planned in 12-07; only static checks pass at this stage."
  - id: D2
    description: "Four comment components (AuthBar, Item, Form, Section) with strict plain-text mustache-only XSS-safe rendering, https-only avatars, honeypot form, Phase 11 skeletons, and EN/DE unavailable fallback"
    requirement: "COMM-02"
    verification:
      - kind: other
        ref: "grep -rn \"v-html\" app/components/comments/ (zero matches)"
        status: pass
      - kind: other
        ref: "pnpm lint && pnpm typecheck"
        status: pass
    human_judgment: true
    rationale: "Visual rendering, skeleton contract, localized error feedback, and the unavailable fallback require browser review; prerendered HTML was inspected and contains the unavailable alert with zero skeletons."
  - id: D3
    description: "posts/[slug].vue wires LayoutPageBreadcrumb (Home › Posts › Title) above the header and CommentsSection below the prose with a print-hidden separator"
    requirement: "COMM-01"
    verification:
      - kind: other
        ref: "pnpm generate (static prerender succeeded; post HTML contains breadcrumb, comments-section, comments-unavailable alert, zero skeletons)"
        status: pass
    human_judgment: true
    rationale: "Breadcrumb trail visuals and 375px back-link responsive wrapping require browser verification in the 12-07 E2E suite."

# Metrics
duration: 6min
completed: 2026-12-28
status: complete
---

# Phase 12 Plan 06: Client Comments Experience Summary

**Viewport/visibility-gated real-time comments composable with strict plain-text XSS-safe components and graceful static-build degradation**

## Performance

- **Duration:** 6 min
- **Started:** 2026-12-28T04:06:00Z
- **Completed:** 2026-12-28T04:12:30Z
- **Tasks:** 3
- **Files modified:** 6 production files

## Accomplishments

- Created `app/composables/useComments.ts` exporting pure `mergeComments`/`latestSequence` helpers and `useComments(slug)` with a `commentsEnabled` runtime gate that short-circuits ALL `fetch`/`EventSource` calls when disabled (zero 404s/console errors on GitHub Pages)
- Implemented the SSE lifecycle: `EventSource` opens only when the section is intersecting (`IntersectionObserver`, `rootMargin: 120px`) AND `document.visibilityState === 'visible'`, pauses immediately when hidden or scrolled away, reconnects with `after=lastSeq`, caps idle reconnects at 5, and cleans up on unmount/slug change
- `submit()` immediately merges the poster's own `201` POST response (deduped against later SSE copies), handles the `202` honeypot silent drop without errors, and maps `401`/`429`(+`Retry-After`)/`400` moderation codes/`503`/network failures to localized error codes
- Created the four comment components: `AuthBar.vue` (Auth0 sign-in/signed-in bar via `useAuth`, https-only avatar with initials fallback), `Item.vue` (strict mustache-only plain-text rendering, zero raw-HTML injection, localized `<time>` timestamps), `Form.vue` (Zod v4 `createCommentSchema` UX validation, hidden honeypot, `startedAt` fill-time tracking, char counter, inline localized error alerts, success toast), and `Section.vue` (unavailable `<UAlert>`, Phase 11 `USkeleton`, stream status badge, auth bar, conditional form, empty state/list)
- Wired `app/pages/posts/[slug].vue`: `<LayoutPageBreadcrumb>` (Home › Posts › Title) above the `<header>` keeping single-`h1` semantics, plus `<USeparator class="print:hidden" />` and `<CommentsSection :post-slug="slug" />` below the prose

## Task Commits

Each task was committed atomically:

1. **Task 1: Create `useComments.ts` with pure dedupe/sort helpers and viewport/visibility-gated SSE** — `400c620` (feat)
2. **Task 2: Create `AuthBar.vue`, `Item.vue`, `Form.vue`, `Section.vue`** — `020fd89` (feat)
3. **Task 3: Wire `LayoutPageBreadcrumb` and `CommentsSection` into `posts/[slug].vue`** — `afd4316` (feat)

**Plan metadata:** this SUMMARY commit

## Files Created/Modified

- `app/composables/useComments.ts` - Pure merge/dedupe helpers + `useComments(slug)` with commentsEnabled gate, IntersectionObserver + visibilitychange SSE lifecycle, immediate POST merge, and localized error mapping
- `app/components/comments/AuthBar.vue` - Auth0 sign-in / signed-in user + sign-out bar using `useAuth`, print-hidden
- `app/components/comments/Item.vue` - Strict plain-text comment renderer (mustache only, https-only avatar with initials fallback, localized timestamp)
- `app/components/comments/Form.vue` - Zod v4 comment form with hidden honeypot, `startedAt`, character counter, inline localized server-error alerts, success toast, print-hidden
- `app/components/comments/Section.vue` - Complete Comments section: static unavailable fallback, Phase 11 skeleton, stream status badge, AuthBar, conditional Form, UEmpty/list, container ref attached to the SSE lifecycle
- `app/pages/posts/[slug].vue` - Adds LayoutPageBreadcrumb above the header and CommentsSection below the post prose

## Decisions Made

- Single `useComments` instance lives in `Section.vue`; `Form.vue` receives the `submit` function and error state as props, avoiding duplicate composable instances, duplicate loads, or a second EventSource
- `Section.vue` invokes `useAuth()` only when `commentsEnabled` is true (a build-time-static flag), guaranteeing zero API/auth/SSE calls in the unavailable branch even in mixed configurations (auth enabled, comments disabled)
- SSE reconnects are manual (close + timed reopen with `after=lastSeq`) instead of relying on EventSource auto-reconnect, so the bounded reconnect cap (5) can stop a failing stream from burning Upstash/Fluid Compute quota; visibility/viewport pauses reset the budget on resume
- `submit()` sets ofetch `retry: 0` explicitly (POST must never be auto-retried); h3 error codes are read from the nested response body `data.data.code` and `Retry-After` from response headers
- The comments section heading is an `h2` to preserve the single-`h1` `article > header > h1` semantics required by `catalog-seo-a11y.spec.ts`

## Deviations from Plan

None - plan executed exactly as written.

**Total deviations:** 0 auto-fixed. **Impact:** No scope, architectural, or dependency changes.

## Issues Encountered

- The first Task 1 commit was blocked by the pre-commit hook on a stylistic `@stylistic/operator-linebreak` error in the `CommentErrorCode` union type; auto-fixed with `eslint --fix`, re-ran lint + typecheck, and the commit succeeded on retry (no `--no-verify`).
- The `Item.vue` XSS-safety comment originally quoted the literal strings `v-html`/`innerHTML`, which would have made the plan-level `grep -rn "v-html" app/components/comments/` verification fail; the comment was reworded so the grep returns zero matches. No code change.
- An initial SSR inspection used `grep -o … | head -1`, whose pipeline exit code masked grep's result and produced a false "skeleton present" warning; re-verified with `grep -c` (0 skeletons in prerendered HTML) and confirmed the breadcrumb via its lowercase `aria-label="breadcrumb"`.
- No live Upstash/Auth0 credentials were available, so live POST/SSE flows remain for the 12-07 integration/E2E suite; static degradation was verified through `pnpm generate` output inspection.

## Authentication Gates

None - no external CLI or service authentication gate was encountered during implementation or verification.

## User Setup Required

None - no USER-SETUP.md was generated and no secrets were used. Live Upstash Redis and Auth0 credentials must be provisioned by the owner for non-static deployments (documented in `.env.example` from Plan 12-01).

## Next Phase Readiness

- Ready for Plan 12-07 (Vitest unit/server tests for `mergeComments`/handlers, Playwright `phase12.spec.ts`, full CI/build/GitHub Pages gate)
- `COMM-01` and `COMM-02` remain shared/pending: `requirements.ready-ids` returned `ready: []`, `blocked: [COMM-01, COMM-02]` because Plan 12-07 also declares them and has no SUMMARY yet; `REQUIREMENTS.md` was not changed
- Browser verification of the live comments UX (SSE live/paused badge, form error states, 375px breadcrumb/back-link wrapping) remains for the 12-07 E2E suite

## Self-Check: PASSED

- All 6 production files exist on disk.
- Commits `400c620`, `020fd89`, and `afd4316` are ancestors of HEAD.
- `pnpm lint && pnpm typecheck` passed; `pnpm test` passed 37 files / 276 tests.
- `pnpm generate` succeeded; prerendered post HTML contains `comments-section`, the `comments-unavailable` alert, and the breadcrumb, with zero stuck skeletons.
- `grep -rn "v-html" app/components/comments/` returns zero matches.
- `gsd_run check evaluation-scope --plan 12-06 --commits-only --raw` resolved all three task commits.
- Task-level acceptance criteria verified per task (exports, commentsEnabled gates, SSE visible+intersecting condition, immediate POST merge, zero raw-HTML injection, https-only avatars, Phase 11 skeleton contract, honeypot attributes, single `h1`).

---
*Phase: 12-posts-real-time-comments*
*Plan: 06*
*Completed: 2026-12-28*
