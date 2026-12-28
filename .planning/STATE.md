---
gsd_state_version: "1.0"
current_phase: 12
current_phase_name: Posts & Real-Time Comments
current_plan: 7
status: executing
stopped_at: Completed 12-07-PLAN.md
last_updated: "2026-12-28T13:05:30.000Z"
last_activity: 2026-12-28
last_activity_desc: Completed Phase 12 Plan 12-07; ready for Phase 12 verification
state_head: 4c6ed24
progress:
  total_phases: 13
  completed_phases: 9
  total_plans: 54
  completed_plans: 48
  percent: 96
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-12-06)

**Core value:** The Notion export is the single source of truth: running the import produces a complete, correctly structured portfolio/CV without hand-copying content.
**Current focus:** Phase 12 — Posts & Real-Time Comments

## Current Position

Phase: 12 (Posts & Real-Time Comments) — EXECUTING
Current Plan: 7
Total Plans in Phase: 7
Status: Ready for verification
Last activity: 2026-12-28 — Completed Phase 12 Plan 12-07; ready for Phase 12 verification

Progress: [█████████░] 96% (7/7 v1 phases complete)
Also planned: Phase 09 (Discovery Tour) — 4 plans; Phase 11 (Key Client Logos, Live Sets & Per-Element Skeletons) — 9 plans

## Performance Metrics

**Velocity:**
- Total plans completed: 15
- Average duration: - min
- Total execution time: 0.0 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1 | 4 | - | - |
| 2 | 3 | - | - |
| 3 | 3 | - | - |
| 04 | 5 | - | - |
**Per-Plan Metrics:**

| Plan | Duration | Tasks | Files |
|------|----------|-------|-------|
| Phase 4 P3 | ~6min | 2 tasks | 7 files |
| Phase 04 P04 | ~3min | 2 tasks | 7 files |
| Phase 04 P05 | ~3min | 2 tasks | 52 files |
| Phase 05 P01 | 4 | 2 tasks | 12 files |
| Phase 05 P02 | 8 | 2 tasks | 7 files |
| Phase 05 P03 | 7 | 2 tasks | 1 file |
| Phase 05 P02 | 8 | 2 tasks | 7 files |
| Phase 05 P03 | 7 | 2 tasks | 1 files |
| Phase 8 P01 | 19 min | 1 tasks | 8 files |
| Phase 08 P02 | 13 min | 1 tasks | 10 files |
| Phase 08-motion-design-polish P03 | 95 | 2 tasks | 13 files |
| Phase 09 P02 | 3 min | 2 tasks | 5 files |
| Phase 09 P03 | 6 min | 2 tasks | 3 files |
| Phase 09 P04 | 22 min | 2 tasks | 6 files |
| Phase 12 P01 | 1min | 3 tasks | 16 files |
| Phase 12 P03 | 4min | 3 tasks | 6 files |
| Phase 12 P04 | 3 min | 3 tasks | 15 files |
| Phase 12 P05 | 3 min | 3 tasks | 5 files |
| Phase 12 P06 | 6 min | 3 tasks | 6 files |
| Phase 12 P07 | ~15 min | 3 tasks | 16 files |

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
- [Phase 12]: Auth0 OIDC PKCE uses pure node:crypto with HMAC-SHA256 signed cookies and timing-safe verification.
- [Phase 12]: Auth handlers remain under server/auth/ and are registered conditionally so static GitHub Pages builds omit them.
- [Phase 12]: useAuth shares auth-user/auth-loaded/auth-loading state and deduplicates in-flight /api/auth/me refreshes.
- [Phase 12]: Federated logout navigation is restricted to the configured Auth0 host or *.auth0.com; local state is cleared on failure.
- [Phase 12]: PageBreadcrumb prepends the localized Home root and lucide:home item; callers pass only parent/current segments.
- [Phase 12]: HomePosts uses queryPosts(locale.value), limits the teaser to three rows, uses a ul list, and follows the Phase 11 skeleton contract.
- [Phase 12]: Navbar.vue required no edit because its default isActive branch already handles /posts and labels remain hidden below lg.
- [Phase 12]: Datenschutz renders the existing comments_auth keys as section 5 between contact_processing and external_links.
- [Phase 12]: Initialize Upstash lazily from runtime config with UPSTASH_REDIS_REST_* and KV_REST_API_* fallbacks, returning null when credentials are absent.
- [Phase 12]: Use monotonic INCR sequence scores in a 200-comment ZSET and atomic Lua INCR+EXPIRE rate-limit windows for both user-sub and daily-salted IP hashes.
- [Phase 12]: Construct public CommentRecord objects explicitly so authorSub and future internal fields cannot leak; store trimmed plain text rather than HTML-escaped content.
- [Phase 12]: Keep handlers under server/comments/ and use only the h3@1.15.11/h3@2.x-compatible createEventStream, object push, and eventStream.send() subset with 8s poll, 20s heartbeat, and 50s lifetime.
- [Phase 12]: Single useComments instance lives in Section.vue; Form.vue receives the submit function and error state as props so there is never a duplicate composable instance, duplicate load, or second EventSource. — Keeps one reactive comments state and one SSE lifecycle for the whole section.
- [Phase 12]: Section.vue invokes useAuth() only when commentsEnabled is true (build-time-static flag), guaranteeing ZERO API/auth/SSE calls in the unavailable branch even in mixed configurations where auth is enabled but comments are not. — Static GitHub Pages and unconfigured deployments must produce zero network calls.
- [Phase 12]: SSE reconnects are manual (close + timed reopen with after=lastSeq) rather than relying on EventSource auto-reconnect, so a bounded reconnect cap (5) can stop a failing stream from burning Upstash/Fluid Compute quota. — Free-tier quota protection requires executor control over reconnection.
- [Phase 12]: submit() uses ofetch retry: 0 explicitly; h3 error codes are read from the nested response body data.data.code and Retry-After from response headers. — A comment POST must never be auto-retried, and h3 nests custom error data under data.data.

### Roadmap Evolution

- Phase 11 added: Key Client Logos, Live Sets & Per-Element Skeletons
- Phase 12 added: Posts & Real-Time Comments

- [Roadmap]: 6 phases following REQUIREMENTS.md traceability; EN slice before DE
- [Roadmap]: Importer is offline with committed output, not a Nuxt build hook
- [Phase 4]: Timeline orders via queryImportedList (order ASC = newest first); limit prop reserved for the home teaser
- [Phase 4]: About renders profile_<locale> then Education/Certifications; Canvas picture/signature/stack dropped
- [Phase 04]: Home hero shows only the opening profile paragraph (minimark slice); the full bio stays on /about
- [Phase 04]: HomeSocial renders profile-frontmatter contact entries with a per-type scheme guard (mailto/tel/https)
- [Phase 04]: Featured projects = first 3 company + first 2 personal by order; no new frontmatter field
- [Phase 04]: Removed the unused stack collection + content/stack.json (no consumer after Canvas stack drop)
- [Phase 04]: Phase 4 gate excludes generated public/notion assets from the Phase 1 leftover grep (base64 +33 false positive); PII covered by pii.test.ts
- [Phase 04]: DE home/about wrappers reduced to thin component blocks; sitemap.loc corrected to /de and /de/about
- [Phase 05]: DE overrides are hand-edited outside generated content and merge by type/id over EN records
- [Phase 05]: Override identity is pinned to the matching EN record; unknown types and IDs fail loudly
- [Phase 05]: Imported DE fallback pages use noindex, follow; static DE content remains indexable
- [Phase 05]: Locale SEO metadata is emitted once from the default layout via useLocaleHead
- [Phase 8]: v-reveal adds reveal--pending only inside the first IntersectionObserver callback when the entry is not intersecting, and defines the transition on .reveal--in only, so SSR/above-the-fold content never starts hidden and never fades out
- [Phase 8]: Reduced-motion and no-js Playwright projects are scoped to motion.spec.ts via testMatch so the full suite stays green; desktop/mobile are unchanged
- [Phase 8]: The tracer test uses a 1280x700 viewport (width unchanged) because the Skills section starts at y~752 at 1280x800, which would still intersect the fold
- [Phase 08]: Global unlayered :where(:focus-visible) ring plus a .focus-inset-ring utility for clipped ancestors; hidden scroll-to-top uses tabindex -1 rather than visibility:hidden so the existing getByRole scroll-to-top assertion stays green
- [Phase 08]: usePreferredReducedMotion() is compared to 'reduce' because VueUse 14.4.0 returns a string union, not a boolean
- [Phase 08]: Hover/active e2e is skipped on mobile and the scroll-spy spec on no-js with explicit reasons, keeping assertions only where they are meaningful
- [Phase 08-motion-design-polish]: - Replaced self-referential --color-* aliases with real --bg-* surfaces and raised muted/placeholder to #a0a0a0/#9e9e9e with a computed 5.64/5.50:1 contrast matrix on #282828, plus light-theme and print placeholder tokens.
- Used font-newsreader for ProfilePicture/CTA because font-mona is not defined in the theme, avoiding a new utility.
- Kept the route mask and polite live region inside NuxtLayout after NuxtPage so the 404 error page stays inside Nuxt's error boundary; siblings produced uncaught pageerrors.
- Drove route loading with page:start/page:finish/app:error because Nuxt 4.7.0 has no before/after navigate hooks, and cleared the flag on app:error.
- Rendered Timeline's reveal=false as a disabled branch with the same list but no v-reveal, so the home teaser keeps its items and never nests a reveal.
- Skipped the Timeline section e2e only when the static build renders the /experience fallback (pre-existing content/SSR gap), with a human_judgment entry and rationale. — - Contrast values were computed from WCAG relative luminance rather than chosen by eye, and alias removal fixes a silent self-reference that no utility could resolve.
- The face already exists in the theme, so reusing it avoids adding an undefined utility and keeps the typography contract explicit.
- The 404 regression was confirmed against a hardlinked baseline worktree build that passed the same test, so the layout placement is the cause, not the test or environment.
- app:error clearing prevents a stuck mask on fatal route errors, and the plugin hooks are the only lifecycle available in Nuxt 4.7.0.
- A directive-level toggle would hide the list via v-if; a render branch keeps the list and skips only the animation.
- The skip is scoped to the one route affected by the pre-existing content gap and records the gap honestly instead of weakening the four passing section assertions.

### Quick Tasks Completed

| # | Description | Date | Commit | Status | Directory |
| --- | ------------- | ------ | -------- | -------- | ----------- |
| 1 | `20261214-primevue-scss-layout` · Integrated `@primevue/nuxt-module` (v5 Aura dark preset) + modular `sass-embedded` SCSS layout/token partials across shell, cards, tags, dividers, and pages (73/73 E2E green) | 2026-12-14 | — | complete ✓ | — |
| 261218-tk0 | add loading spinner | 2026-12-18 | 39e4420 | — | [261218-tk0-add-loading-spinner](./quick/261218-tk0-add-loading-spinner/) |
| 261218-tvb | Rework background: animated, works on every display | 2026-12-18 | 767c2f7 | — | [261218-tvb-rework-background-to-change-animated-and](./quick/261218-tvb-rework-background-to-change-animated-and/) |
| 261220-sp6 | Flatten folder hierarchy: move content of markuswagner.cloud to root folder | 2026-12-20 | b26d464 | complete | [261220-sp6-flatten-folder-hierarchy-move-content-of](./quick/261220-sp6-flatten-folder-hierarchy-move-content-of/) |
| 261221-5ap | add github pages deployment and rework README.md | 2026-12-21 | 1946c1b | complete | [261221-5ap-add-github-pages-deployment-and-rework-r](./quick/261221-5ap-add-github-pages-deployment-and-rework-r/) |
| 261223-6gm | update gray-matter. checkout translations. Improve wording and the german translation as well | 2026-12-23 | 3439119 | — | [261223-6gm-update-gray-matter-checkout-translations](./quick/261223-6gm-update-gray-matter-checkout-translations/) |
| 261223-671 | Fullscreen image lightbox with click-to-zoom full-quality originals and IPX WebP thumbnails | 2026-12-23 | 8abbf4b | complete | [261223-671-clicking-on-images-should-open-the-click](./quick/261223-671-clicking-on-images-should-open-the-click/) |
| 261223-6qw | use the skeletion loader from nuxt ui as loading spinner | 2026-12-23 | b8cfab2 | — | [261223-6qw-use-the-skeletion-loader-from-nuxt-ui-as](./quick/261223-6qw-use-the-skeletion-loader-from-nuxt-ui-as/) |
| 261223-7l3 | Remove unused auto-skeleton-vue dependency and dead root SkeletonAsyncLoader in favor of Nuxt UI USkeleton | 2026-12-23 | a4a0848 | complete | [261223-7l3-remove-unused-auto-skeleton-vue-dependen](./quick/261223-7l3-remove-unused-auto-skeleton-vue-dependen/) |
| 20261224-add-command-palette | Add commands to command palette: onboarding tour, theme switcher, language switcher (Cmd/Ctrl+K) | 2026-12-24 | f23d486 | complete ✓ | [20261224-add-command-palette](./quick/20261224-add-command-palette/) |
| 20261224-command-palette-help-pages-navbar | Extend palette: /help and /? commands, portfolio pages findable (headline + content), navbar toggle, own modal + Playwright E2E suite (command-palette.spec.ts, 40 tests) | 2026-12-24 | 2a4b769 | complete ✓ | [20261224-command-palette-help-pages-navbar](./quick/20261224-command-palette-help-pages-navbar/) |
| 261228-222 | fix index.html default en without the anchor link | 2026-12-28 | cd5cc50 | complete | [261228-222-fix-index-html-default-en-without-the-an](./quick/261228-222-fix-index-html-default-en-without-the-an/) |

### Pending Todos

None yet.

### Blockers/Concerns

- [Phase 3/4]: Work experience source conflict; research disagrees on whether the export has dated roles. Re-inspect the root page, else hand-author `experience.yml`
- [Phase 5]: DE translation source undecided (DE text is v2)
- [Phase 6]: Owner decisions: phone removal, email policy, `notion-export/` tracking, client logos/NDA
- [Phase 7]: PrimeVue removed due to license issues — AssistantDrawer uses Nuxt UI only; revert quick task `20261214-primevue-scss-layout` PrimeVue SCSS/layout partials
- Owner/legal clearance was not granted: stop-requirements selected for the exact all-eight logo inventory. Return to requirements planning; do not filter, prune, anonymize, or continue Plan 11-08.

## Deferred Items

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| v2 | DE translation content, tag filtering, contact form, open-to-work banner, photo | Deferred | 2026-12-06 | v1 |

## Session Continuity

Last session: 2026-12-28T13:05:30.000Z
Stopped at: Completed 12-07-PLAN.md
Resume file: None
