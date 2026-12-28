---
phase: 11-key-client-logos-live-sets-per-element-skeletons
plan: 05
subsystem: ui
tags: [vue, nuxt-ui, uskeleton, aos, accessibility, print, reduced-motion]
requires:
  - phase: 11-key-client-logos-live-sets-per-element-skeletons
    plan: 01
    provides: validated schema and deterministic Notion imports
  - phase: 11-key-client-logos-live-sets-per-element-skeletons
    plan: 02
    provides: global.section_loading EN/DE i18n keys
provides:
  - Inline geometry-matched <USkeleton> states for ImportedList, ExperienceTimeline (compact + full), ProjectDetail, cv.vue, About, and Certifications
  - Optional loading prop on ProjectDetail
  - Non-destructive v-show='!showSkeleton' mounting for [data-aos] nodes across Timeline, Detail, and Certifications
affects:
  - 11-06
tech-stack:
  added: []
  patterns:
    - "Non-destructive inline skeleton swap: v-if='showSkeleton' skeleton sibling paired with v-show='!showSkeleton' content sibling"
    - "Hydration-gated client navigation signal: status === 'pending' || (hydrated && routeLoading)"
    - "Timeline legacy mirror exception: ml-1.5 and size-3 solely mirroring Timeline.vue rail geometry"
key-files:
  created: []
  modified:
    - app/components/project/ImportedList.vue
    - app/components/experience/Timeline.vue
    - app/components/project/Detail.vue
    - app/pages/cv.vue
    - app/components/content/About.vue
    - app/components/about/Certifications.vue
decisions:
  - "Wrapped existing markup inside .portfolio-shell in Detail.vue and cv.vue with flex flex-col gap-6 (and print:gap-5 on cv.vue) to match .portfolio-shell gap geometry without shifting layout"
  - "Kept app/pages/cv.vue single unconditional root element (<div class='portfolio-shell print:m-0 print:max-w-none print:p-0'>) with skeleton/content siblings inside it to preserve Vue <Transition> and tests/unit/transitions.test.ts"
  - "Applied ml-1.5 and size-3 exclusively in ExperienceTimeline.vue skeleton rail per 11-UI-SPEC.md documented legacy mirror exception"
metrics:
  duration: 2 min
  completed: 2026-12-28
status: complete
plan_head_before: e9f44955ebb43ad6179979ac318b12ec124859d0
plan_head_after: a13bc6c26541cae7ec2f2de162cf89ab984f6a71
commits: 2
actuals:
  tokens: 14509
  tasks: 2
  commits: 2
---

# Phase 11 Plan 05: Secondary View Per-Element Skeletons Summary

**Non-destructive inline `<USkeleton>` loaders matching `11-UI-SPEC.md` geometry added across `ImportedList`, `ExperienceTimeline` (`compact` + full), `ProjectDetail`, `cv.vue`, `About`, and `Certifications`, keeping `[data-aos]` elements mounted via `v-show` and preserving `cv.vue`'s single unconditional root element.**

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Add non-destructive inline skeletons to ImportedList, ExperienceTimeline & ProjectDetail | `701c9f7` | `app/components/project/ImportedList.vue`, `app/components/experience/Timeline.vue`, `app/components/project/Detail.vue` |
| 2 | Add non-destructive inline skeletons to cv.vue, About.vue & Certifications.vue (preserving cv.vue single root) | `a13bc6c` | `app/pages/cv.vue`, `app/components/content/About.vue`, `app/components/about/Certifications.vue` |

## Decisions Made

- **Matched `.portfolio-shell` gap inside `v-show` wrappers:** Added `flex flex-col gap-6` (and `print:gap-5` in `cv.vue`) to the inner `v-show="!showSkeleton"` container in `Detail.vue` and `cv.vue` so the `1.5rem` vertical rhythm between sibling elements stays identical after wrapping.
- **Preserved `cv.vue` unconditional root invariant:** Placed both `section-skeleton-cv` (`v-if="showSkeleton"`) and the printable CV wrapper (`v-show="!showSkeleton"`) inside `<div class="portfolio-shell print:m-0 print:max-w-none print:p-0">` with no `v-if` on the root element.
- **Followed Wave 2 hydration-gated `routeLoading` pattern:** Reused `hydrated = ref(false)` set in `onMounted` with `useState<boolean>('route-loading', () => false)` and `status === 'pending'` so SSR/SSG and no-JS output never leak skeleton HTML, while keeping all top-level `await useAsyncData(...)` calls intact (zero `lazy: true`).
- **Auto-fixed ESLint indentation after wrapping:** Ran `pnpm exec eslint --fix` on the modified Vue templates after wrapping existing markup inside outer containers to keep `vue/html-indent` spotless.

## Deviations from Plan

None - plan executed exactly as written.

## Verification

- `pnpm typecheck` (`tsc --noEmit`): passed (exit 0) after Task 1 and Task 2.
- `pnpm vitest run tests/unit/transitions.test.ts`: passed (5/5 tests, including `app/pages/cv.vue` single unconditional root element check).
- `pnpm lint` (`eslint .`): passed (exit 0, 0 errors, 0 warnings).
- Pre-commit hooks (eslint + `pnpm -r typecheck` + infrastructure vitest unit tests 18/18): passed on both `701c9f7` and `a13bc6c`.
- Static invariant checks verified all 6 `data-testid="section-skeleton-*"` containers exist (`list`, `timeline`, `detail`, `cv`, `about`, `certifications`), zero `lazy: true` conversions, zero new off-scale `gap-3`/`space-y-3`/`p-3` classes (only pre-existing re-indented `print:p-3`/`print:p-3.5` lines in `cv.vue`), and `ml-1.5`/`size-3` used solely in `Timeline.vue`.

## Known Stubs

None.

## Self-Check: PASSED

- All 6 modified files exist and were committed across `701c9f7` and `a13bc6c`.
- `git merge-base --is-ancestor` verified for both commits against `HEAD`.
- All Task 1 and Task 2 acceptance criteria and verification commands passed with exit code 0.
- Pre-existing modified `.planning/STATE.md` / `.planning/state.json` and protected files (`server/api/flags.get.ts`, `app/composables/useFeatureFlags.ts`, `tests/server/flags.test.ts`, `app/plugins/route-loading.client.ts`) were left untouched.
