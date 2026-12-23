---
phase: quick-261223-6qw
plan: 01
subsystem: ui-loading-states
tags: [nuxt-ui, uskeleton, loading-states, accessibility, assistant]
requires:
  - phase: quick-261223-671
    provides: fullscreen image lightbox and route-loading mask
provides:
  - USkeleton pulse indicator replacing the lucide loader in LoadingSpinner
  - Page-shaped route-mask skeleton splash and image-shaped lightbox placeholder
  - Decorative assistant chat skeleton for the submitted state
  - Audited async loading states (useAsyncData/useFetch) across pages and components
affects: [ui, accessibility, assistant, loading-states]
actuals:
  tasks: 3
  commits: 3
  files: 5

tech-stack:
  added: []
  patterns: [Nuxt UI USkeleton, decorative skeleton semantics, explicit-pathspec commits]

key-files:
  created:
    - app/components/AssistantChatSkeleton.vue
  modified:
    - app/components/LoadingSpinner.vue
    - app/app.vue
    - app/components/ImageLightbox.vue
    - app/components/AssistantChatSlideover.vue

key-decisions:
  - "USkeleton instances use as=\"span\", role=\"presentation\" and aria-hidden=\"true\" to suppress built-in role=alert/aria-live announcements; existing live regions remain the sole announcement source"
  - "Route mask skeleton splash preserves [data-route-mask], opacity toggling, pointer-events-none, and the separate polite live region; first span is an animated avatar skeleton"
  - "All useAsyncData/useFetch calls are awaited in setup; SSR blocks and the router-guard route mask covers client navigation, so no per-section pending UI was added"
  - "AssistantChatSlideover concurrent toast change was committed by another session in 1b9f2b7 before Task 3; the file was clean at Task 3 start so no staged isolation was needed"

requirements-completed: [QUICK-261223-6qw]

duration: ~6min
completed: 2026-12-23
status: complete
---

# Quick 261223-6qw Summary

**Replaced spinner-only loading UI with Nuxt UI USkeleton placeholders (pulse indicator, route splash, lightbox placeholder, assistant bubble) while preserving motion/print guards, accessibility semantics, and the concurrent working tree.**

## Performance

- **Tasks:** 3/3
- **Commits:** 3
- **Files changed:** 5 (1 created, 4 modified)

## Accomplishments

- **Task 1:** `app/components/LoadingSpinner.vue` now renders a `<USkeleton as="span">` pulse dot instead of `<UIcon name="lucide:loader">`. Removed `useAppConfig`/`iconName`; kept `size`/`color`/`label`/`decorative` API, wrapper status/live semantics, and `SIZE_CLASSES`. `COLOR_CLASSES` now uses `bg-primary`/`bg-secondary`/`bg-elevated`/`bg-muted`/`bg-inverted`. Added `inline-block`, `rounded-full`, `animate-pulse`, `motion-reduce:animate-none`, `print:animate-none`, `role="presentation"`, `aria-hidden="true"`.
- **Task 2:** `app/app.vue` route mask now shows a centered `data-testid="route-loading-skeleton"` card with an avatar skeleton (first span in `[data-route-mask]`), heading/eyebrow bars, three body lines, and the visual `routeLoading` label. Preserved all mask attributes/classes, opacity toggling, and the external `role="status" aria-live="polite"` live region. Removed `LoadingSpinner` usage from `app.vue`. `app/components/ImageLightbox.vue` removed the centered spinner and added a decorative image-shaped `USkeleton` (`data-testid="image-lightbox-skeleton"`, `col-start-1 row-start-1`, `pointer-events-none`, motion/print guards) sharing a `grid place-items-center` cell with the existing `<img>`; preserved `isLoading` watcher, fade classes, close button, backdrop click, Escape, and `figcaption`.
- **Task 3:** Created `app/components/AssistantChatSkeleton.vue` with a decorative assistant bubble (`data-testid="assistant-chat-skeleton"`, `aria-hidden="true"`) and three `bg-accented` USkeleton lines with motion/print guards. Updated only the template in `app/components/AssistantChatSlideover.vue`: `status === 'submitted'` mask now uses `<AssistantChatSkeleton />` with `flex items-start justify-start p-3`; kept the mask attributes/classes, inline `LoadingSpinner` streaming indicator, and external polite live region. Script and toast code untouched.

## Async loading-state audit (`useAsyncData`/`useFetch`)

Verified every `useAsyncData`/`useFetch` call in `app/`:

- `app/pages/[...slug].vue`, `app/pages/cv.vue`, `app/pages/experience.vue`, `app/pages/works/index.vue`, `app/pages/works/[slug].vue`, `app/pages/writing/index.vue`, `app/pages/writing/[slug].vue` — all `await useAsyncData(...)` in setup.
- `app/components/content/About.vue`, `app/components/about/Certifications.vue`, `app/components/experience/Timeline.vue`, `app/components/home/Skills.vue`, `app/components/home/Projects.vue`, `app/components/home/Intro.vue`, `app/components/project/ImportedList.vue` — all `await useAsyncData(...)` in setup.
- `app/composables/useFeatureFlags.ts` — `await useFetch('/api/flags')` in setup.
- `app/components/content/Contact.vue` — `$fetch('/api/emails/send')` only inside form submit, already represented by `UButton :loading`.

Finding: because all data calls are awaited in setup, SSR waits for data and client-side navigation is suspended by Nuxt's page Suspense while the router-guard route mask (`app/plugins/route-loading.client.ts`, 150ms show delay) displays the new skeleton splash. No local `pending`/blank region exists on any page/component, so no additional skeleton fallbacks were added; doing so would require converting awaited calls to lazy/pending patterns and risk existing E2E contracts. `AssistantMessage.vue` already renders raw text while markdown parses; `AssistantDrawer.vue` lazy slideovers have no separate pending region. Assistant chat skeleton is implemented (file was clean at Task 3 start).

## Task Commits

1. **Task 1:** `a011a12` — `feat(quick-261223-6qw): replace loading spinner icon with USkeleton pulse`
2. **Task 2:** `0289605` — `feat(quick-261223-6qw): use skeleton splash and lightbox placeholder`
3. **Task 3:** `0100261` — `feat(quick-261223-6qw): add assistant chat skeleton for submitted state`

## Files Changed

- `app/components/LoadingSpinner.vue` — USkeleton pulse indicator, background color utilities, preserved API/guards.
- `app/app.vue` — route mask skeleton splash with animated first span and external live region preserved.
- `app/components/ImageLightbox.vue` — image-shaped skeleton placeholder in shared grid cell; spinner removed.
- `app/components/AssistantChatSkeleton.vue` — new decorative assistant bubble skeleton.
- `app/components/AssistantChatSlideover.vue` — submitted-state mask uses `AssistantChatSkeleton`; template-only change.

## Deviations from Plan

- **Concurrent toast change timing:** At plan start `AssistantChatSlideover.vue` had only the expected staged toast diff and no unstaged diff. Between Task 1 and Task 2, a concurrent session committed the staged toast change (plus other staged work) as `1b9f2b7 feat: add global Nuxt UI error toasts and fatal page reload recovery`. At Task 3 safety re-check the file was clean (`git status --short`, `git diff --cached`, `git diff` all empty) and HEAD already contained the toast change. Per the plan's clean-file branch, Task 3 proceeded normally with an explicit-pathspec commit. The toast change remains intact in HEAD; at completion `git diff --cached -- app/components/AssistantChatSlideover.vue` and `git diff -- app/components/AssistantChatSlideover.vue` are both empty because the toast change is now committed by that concurrent session (not by our task commits).
- **ImageLightbox skeleton element:** Added `as="span"` to the lightbox `USkeleton` for consistency with other skeletons; no test contract changed.
- **Generate process hang:** `pnpm generate` completed the build (`Build complete in 18.5s`, 128 routes prerendered, `.output/public` generated) but the Node process stayed alive on 2 timers with warning `@vercel/flags-core: Stream initialization timeout, falling back while continuing to connect in the background`. The background process was terminated after output completion. No assertion or test was modified.

## Verification Results

- Task 1: `pnpm lint && pnpm typecheck && pnpm test` passed (28 test files, 192 tests).
- Task 2: `pnpm lint && pnpm typecheck && pnpm test` passed (28 test files, 192 tests).
- Task 3: `pnpm lint && pnpm typecheck && pnpm test` passed (28 test files, 192 tests).
- `pnpm generate`: build succeeded, 128 routes prerendered; process hung on 2 timers after build completion and was terminated.
- `pnpm exec playwright test tests/e2e/motion.spec.ts tests/e2e/image-lightbox.spec.ts tests/e2e/phase7.spec.ts`:
  - Run 1: 73 passed, 36 skipped, 3 failed under parallel load — `route mask is visible while a navigation is in flight` (fast-nav mask flash), `Timeline carries one reveal` (AOS pending state), mobile `scroll-to-top leaves the tab order` (scrollY 583 < 800).
  - Each failing test passed individually with `--workers=1`: route mask, Timeline, and scroll-to-top all passed.
  - Run 2 (full targeted suite): 74 passed, 36 skipped, 2 failed — scroll-to-top (desktop) and Timeline (desktop), both passing individually; consistent with parallel-load flakiness and unrelated concurrent AOS/scroll changes, not the skeleton edits.
  - All `image-lightbox.spec.ts` and `phase7.spec.ts` tests passed in both runs; no existing E2E assertions were weakened or edited.

## Working-Tree Hygiene

- Commits used explicit pathspecs only; no `git add -A`/`git add .` and no bare `git commit`.
- Unrelated concurrent dirty/staged/untracked files were not modified or committed by this task.
- `app/components/AssistantChatSlideover.vue` toast change is preserved (committed in `1b9f2b7`); our task commit `0100261` contains only `AssistantChatSkeleton.vue` and the template-only slideover change.
- PLAN.md and SUMMARY.md were left uncommitted for the orchestrator.
