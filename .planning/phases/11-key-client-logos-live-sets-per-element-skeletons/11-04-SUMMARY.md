---
phase: 11-key-client-logos-live-sets-per-element-skeletons
plan: 04
subsystem: ui
tags: [nuxt, vue, skeletons, accessibility, aos, ssg]
requires:
  - phase: 11-key-client-logos-live-sets-per-element-skeletons
    provides: global.section_loading i18n key (11-02) and route-loading plugin baseline
provides:
  - Overlay-free app/app.vue preserving routeLoading state and standalone polite live region
  - Non-destructive inline <USkeleton> loading states for HomeIntro, HomeSkills, and HomeProjects
affects: [11-06-verification-gate, e2e-motion-specs]
tech-stack:
  added: []
  patterns:
    - Non-destructive v-if="showSkeleton" + v-show="!showSkeleton" sibling swap preserving [data-aos] mount state
    - Post-hydration routeLoading gating to prevent SSG/SSR/no-JS skeleton leaks
key_files:
  created: []
  modified:
    - app/app.vue
    - app/components/home/Intro.vue
    - app/components/home/Skills.vue
    - app/components/home/Projects.vue
decisions:
  - Kept useState<boolean>('route-loading') and app/plugins/route-loading.client.ts (SHOW_DELAY_MS = 150) unchanged while removing the blocking [data-route-mask] overlay.
  - Gated routeLoading-driven skeleton visibility behind hydrated ref flipped in onMounted so SSR/SSG/no-JS HTML always outputs full real content with zero skeleton leaks.
  - Used v-show="!showSkeleton" on content siblings instead of v-if="!showSkeleton" so [data-aos] sections remain mounted and never lose .aos-init/.aos-animate on aborted or failed slow navigations.
  - Added max-w-full on fixed-width skeleton bars (w-64, w-48, w-56) to guarantee zero horizontal overflow on narrow mobile viewports while preserving 11-UI-SPEC.md geometry.
metrics:
  duration: 85s
  completed: 2026-12-28
  tasks: 2
  files: 4
actuals:
  tokens: 4605
  tasks: 2
  commits: 2
plan_head_before: 5526587f8f9fa0a59b4e5f9b629fd0dbc12f6472
plan_head_after: 8d749ff14d220affc2be851def483359ab8713ec
commits: 2
status: complete
---

# Phase 11 Plan 04: Remove Route Mask & Home Inline Skeletons Summary

Removed the fixed full-screen `[data-route-mask]` / `[data-testid="route-loading-skeleton"]` overlay from `app/app.vue` and replaced it on Home (`HomeIntro`, `HomeSkills`, `HomeProjects`) with geometry-matched, accessible, zero-CLS, SSG-safe, AOS-resilient inline `<USkeleton>` loaders matching `11-UI-SPEC.md`.

## Tasks Completed

| Task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 | Remove `[data-route-mask]` and `[data-testid='route-loading-skeleton']` from `app/app.vue` | `8cf2509` | `app/app.vue` |
| 2 | Add non-destructive inline skeletons to `HomeIntro`, `HomeSkills` & `HomeProjects` | `8d749ff` | `app/components/home/Intro.vue`, `app/components/home/Skills.vue`, `app/components/home/Projects.vue` |

## Decisions Made

- Kept `useState<boolean>('route-loading', () => false)`, `app/plugins/route-loading.client.ts`, and the standalone `sr-only` `role="status" aria-live="polite"` announcement region untouched so delayed navigation signaling and screen-reader announcements continue working without a blocking overlay.
- Preserved top-level `await useAsyncData(...)` calls (never `lazy: true`) and gated `routeLoading` skeleton visibility on `hydrated.value && routeLoading.value` (plus `status.value === 'pending'`).
- Kept `[data-aos]` sections in `HomeSkills.vue` and `HomeProjects.vue` (and the hero block in `HomeIntro.vue`) mounted via `v-show="!showSkeleton"` alongside `v-if="showSkeleton"` skeleton siblings (`aria-busy="true"`, polite `sr-only` `t('global.section_loading')`, `bg-accented`, `motion-reduce:animate-none`, `print:hidden`).
- Added `max-w-full` guards alongside exact `w-64`, `w-48`, and `w-56` bar widths to prevent horizontal overflow on narrow mobile screens.

## Deviations from Plan

None - plan executed as written (with minor defensive `max-w-full` classes on `w-64`/`w-48`/`w-56` skeleton bars matching `11-UI-SPEC.md` overflow guidance).

## Verification

- `! grep -qE 'data-route-mask|route-loading-skeleton|space-y-3' app/app.vue` — PASSED
- `! grep -qE 'lazy:\s*true|gap-3|space-y-3|p-3' app/components/home/{Intro,Skills,Projects}.vue` — PASSED
- `pnpm vitest run tests/unit/transitions.test.ts` — PASSED (5/5 tests)
- `pnpm typecheck` (`tsc --noEmit`) — PASSED
- `pnpm lint` (`eslint .`) — PASSED
- Pre-commit hooks (eslint + typecheck + pulumi unit tests: 18/18) — PASSED on both commits
- Untouched files verified (`server/api/flags.get.ts`, `app/composables/useFeatureFlags.ts`, `tests/server/flags.test.ts`, `app/plugins/route-loading.client.ts`, `app/components/AssistantChatSkeleton.vue`, `app/components/ImageLightbox.vue`)
- Stub scan (`TODO|FIXME|placeholder|coming soon|not available`) — NO_STUBS

## Known Stubs

None.

## Self-Check: PASSED

- `app/app.vue` — FOUND
- `app/components/home/Intro.vue` — FOUND
- `app/components/home/Skills.vue` — FOUND
- `app/components/home/Projects.vue` — FOUND
- Commit `8cf2509` — FOUND (ancestor of HEAD)
- Commit `8d749ff` — FOUND (ancestor of HEAD)
