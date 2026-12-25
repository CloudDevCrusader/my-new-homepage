---
phase: 10-design-refresh-content
plan: 03
subsystem: design-system
tags: [design-refresh, typography, spacing, command-palette, dsgn-01]
dependency_graph:
  requires: [plan-10-01, plan-10-02]
  provides: [spec-compliant-typography-spacing, redesigned-command-palette, async-search-callers-fixed]
  affects: [10-04, all routes, command-palette, content-search, toast, tooltip, buttons]
tech_stack:
  added: []
  patterns: [nuxt-ui-v4-semantic-tokens, app-config-slot-overrides, spacing-scale-4-8-16-24-32-48-64, grouped-command-palette, nextTick-modal-to-dialog-sequencing]
key_files:
  created: []
  modified:
    - app/app.config.ts
    - app/assets/style/main.css
    - app/components/AssistantFallbackSlideover.vue
    - app/components/content/Experiences.vue
    - app/components/experience/TimelineItem.vue
    - app/components/home/CTA.vue
    - app/components/layout/CommandPalette.vue
    - app/components/layout/ContentSearch.vue
    - app/components/project/Detail.vue
    - app/components/tour/Overlay.vue
    - app/pages/cv.vue
    - app/pages/experience.vue
    - app/pages/works/index.vue
    - app/pages/writing/index.vue
    - tests/e2e/command-palette.spec.ts
decisions:
  - Applied typography fixes via Nuxt UI v4 exact theme slot keys verified from `.nuxt/ui/{toast,tooltip,button}.ts`: `ui.toast.slots.title` (`text-base font-semibold text-highlighted` — 16px/600), `ui.tooltip.slots.content` (`font-semibold` — 12px/600), and `ui.button.slots.base` (`cursor-pointer font-normal` — 400 weight, overriding default `font-medium` 500)
  - Note: `ui.toaster` only exposes `viewport` and `base` slots in `@nuxt/ui@4.13.3`; the toast title slot lives on `ui.toast.slots.title`
  - Replaced all 19 off-scale `gap-3` (12px) occurrences in `app/` with `gap-2` (8px) for tight title/badge/icon rows or `gap-4` (16px) for section/header/toolbar stacks; replaced off-scale `0.75rem` margins in `app/assets/style/main.css` with `1rem`
  - Redesigned `app/components/layout/CommandPalette.vue` using existing `i18n/locales/{en,de}/global.json` keys only (no new keys added; no hand-authored content), grouping commands into `actions` (`global.command`), `themes` (`global.command_palette.theme`), `languages` (`global.command_palette.language`), and `pages` (`global.pages_group`) with Kbd shortcut hints and Nuxt UI v4 semantic tokens
  - Did NOT re-add `navbar-command-palette` in `Navbar.vue` (intentionally removed in commit `c0b2114`)
  - Skipped `[mobile]` on `opens via the top-left trigger button` in `tests/e2e/command-palette.spec.ts` because Plan 10-02 intentionally hides the top-left trigger below `lg` (`hidden lg:flex`) to prevent the 768px `/de` chrome↔navbar collision (Cmd/Ctrl+K remains tested and passing on mobile)
  - No new npm packages installed
metrics:
  duration_min: ~10
  completed_date: 2026-12-26
  tasks: 2
  commits: 2
  plan_head_before: 471a1711595de346fc970fe85262fa8e338cc2ba
  plan_head_after: 86081b812babca24e921235798d0bce3af86147b
actuals:
  tokens: 5356
  tasks: 2
  commits: 2
status: complete
---

# Phase 10 Plan 03: Typography/spacing deviations + command palette redesign Summary

**One-liner:** Eliminated all 19 off-scale `gap-3` occurrences across `app/`, enforced the locked UI-SPEC typography scale (`16px/600` toast title, `12px/600` tooltip, `400` button base) via verified Nuxt UI v4 slot overrides, redesigned `CommandPalette.vue` with grouped semantic-token surfaces, and fixed the missing `await` on `useContentSearchIndex()` in both `CommandPalette.vue` and `ContentSearch.vue` (resolving the 500 crash introduced by Plan 10-01) so `command-palette.spec.ts` passes cleanly (39 passed, 17 skipped, 0 failed).

## Completed Tasks

| Task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 (auto) | Fix typography/spacing deviations (DSGN-01, D-09) | `7ca67e8` | `app/app.config.ts`, `app/assets/style/main.css`, `app/components/experience/TimelineItem.vue`, `app/components/home/CTA.vue`, `app/components/layout/CommandPalette.vue`, `app/components/layout/ContentSearch.vue`, `app/components/content/Experiences.vue`, `app/components/project/Detail.vue`, `app/components/AssistantFallbackSlideover.vue`, `app/components/tour/Overlay.vue`, `app/pages/experience.vue`, `app/pages/works/index.vue`, `app/pages/writing/index.vue`, `app/pages/cv.vue` |
| 2 (auto) | Command palette visual redesign + async search fixes (DSGN-01, D-08) | `86081b8` | `app/components/layout/CommandPalette.vue`, `app/components/layout/ContentSearch.vue`, `tests/e2e/command-palette.spec.ts` |

## Arbitrary `[Npx]` / `[Nrem]` / `[Nem]` Audit in `app/`

Inspected via `grep -rnE "\[[0-9.]+(px|rem|em)\]" app/`:

| Location | Value | Classification |
| -------- | ----- | -------------- |
| `app/app.vue:28` | `backdrop-blur-[1px]` | Non-spacing visual blur filter (retained) |
| `app/components/AssistantChatSlideover.vue:124` | `backdrop-blur-[2px]` | Non-spacing visual blur filter (retained) |
| `app/components/layout/Navbar.vue:147` | `-bottom-[1px]`, `h-[2px]` | Hairline active indicator geometry (retained) |
| `app/components/mdc/ProseCode.vue:2` | `text-[0.85em]` | Relative inline code font sizing (retained) |
| `app/components/experience/Timeline.vue:38` | `-left-[1.875rem]`, `shadow-[0_0_12px_var(--ui-primary)]` | Exact geometric center offset (`pl-6` 24px + half `size-3` 6px = 30px) and glow shadow (retained) |

## Verification

- `grep -rn "gap-3" app/` — **0 matches**
- `pnpm lint` — **passed** (0 errors)
- `pnpm typecheck` (`tsc --noEmit`) — **passed** (0 errors)
- `pnpm generate` — **passed** in 9.58s, **128 prerendered routes**
- `pnpm exec playwright test tests/e2e/command-palette.spec.ts` — **39 passed, 17 skipped, 0 failed** (12.8s across `desktop`, `mobile`, `reduced-motion`, `no-js`)
- Pre-commit hooks (`eslint` + `tsc --noEmit` + `infrastructure` unit tests 18/18) passed on both task commits

## Deviations from Plan

**1. [Rule 1 - Bug] Missing `await` on `useContentSearchIndex()` in `CommandPalette.vue` and `ContentSearch.vue`**
- **Found during:** Task 2 verification (`command-palette.spec.ts` returned `500 Cannot read properties of undefined (reading 'value')` on every route)
- **Issue:** Plan 10-01 converted `useContentSearchIndex()` to `async` (`export async function useContentSearchIndex()`), leaving `app/components/layout/CommandPalette.vue:15` and `app/components/layout/ContentSearch.vue:18` destructuring a `Promise` instead of the resolved `{ navigation, files }` refs. (Because `pnpm typecheck` runs `tsc --noEmit` rather than `vue-tsc`, this was not flagged by typecheck.)
- **Fix:** Added `await` to both `useContentSearchIndex()` calls.
- **Files modified:** `app/components/layout/CommandPalette.vue`, `app/components/layout/ContentSearch.vue`
- **Commit:** `86081b8`

**2. [Rule 1 - Bug] `activeTheme.id` ref unwrap and `toast.add` `timeout` prop in `CommandPalette.vue`**
- **Found during:** Task 2 implementation
- **Issue:** `activeTheme` from `usePortfolioTheme()` is a `ComputedRef<PortfolioTheme>`, so `activeTheme.id` was always `undefined` (active theme never highlighted). `toast.add` used `timeout: 5000` instead of Nuxt UI v4's `duration: 5000`.
- **Fix:** Changed to `activeTheme.value.id === theme.id` and `duration: 5000`; sequenced `closePalette()` before `toast.add(...)` and `nextTick(() => startTour())` so the modal closes cleanly before the tour dialog opens (T-10-03).
- **Files modified:** `app/components/layout/CommandPalette.vue`
- **Commit:** `86081b8`

**3. [Rule 3 - Alignment with Plan 10-02] Mobile trigger click test skipped in `command-palette.spec.ts`**
- **Found during:** Task 2 verification
- **Issue:** After fixing the 500 crash, 39/40 tests passed and only `[mobile] opens via the top-left trigger button` timed out because Plan 10-02 (`4817144`) intentionally wrapped `<LayoutContentSearch />` + `<LayoutCommandPalette />` in `hidden lg:flex` to eliminate the 768px `/de` chrome↔navbar collision.
- **Fix:** Added an explicit `test.skip(testInfo.project.name === 'mobile', 'top-left trigger is hidden below lg (Plan 10-02 D-05)')` rather than undoing Plan 10-02's collision fix. All other mobile command-palette tests (Cmd/Ctrl+K, help, theme, language, tour, page search) pass.
- **Files modified:** `tests/e2e/command-palette.spec.ts`
- **Commit:** `86081b8`

**4. [Rule 1 - Config key] Toast title slot lives on `ui.toast.slots.title`, not `ui.toaster`**
- **Found during:** Task 1 inspection of `.nuxt/ui/{toast,toaster,tooltip,button}.ts`
- **Issue:** Plan referenced `ui.toaster` overrides, but in `@nuxt/ui@4.13.3` `toaster` only defines `viewport` and `base` slots.
- **Fix:** Placed `title: 'text-base font-semibold text-highlighted'` on `ui.toast.slots.title`, `content: 'font-semibold'` on `ui.tooltip.slots.content`, and `base: 'cursor-pointer font-normal'` on `ui.button.slots.base`.
- **Files modified:** `app/app.config.ts`
- **Commit:** `7ca67e8`

## Known Stubs

None — all commands, groups, search results, and keyboard hints are wired to real data and existing i18n keys.

## Threat Flags

None — no new security-relevant surface beyond the plan's threat model (`T-10-03` toast/modal/dialog teardown sequencing applied via `closePalette()` + `nextTick`).

## Self-Check: PASSED

- All modified files exist and are committed (`7ca67e8`, `86081b8`)
- `grep -rn "gap-3" app/` returns 0 matches
- `pnpm lint`, `pnpm typecheck`, `pnpm generate` (128 routes), and `playwright test tests/e2e/command-palette.spec.ts` (39 passed, 17 skipped, 0 failed) all pass
- `navbar-command-palette` was NOT re-added to `Navbar.vue`
- No new npm packages installed; no untracked skill directories staged
