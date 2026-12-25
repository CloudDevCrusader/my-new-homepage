---
phase: 10-design-refresh-content
plan: 01
subsystem: design-system
tags: [design-refresh, theme-variants, build-fix, tracer, dsgN-04]
dependency_graph:
  requires: [phase-09-discovery-tour]
  provides: [theme-stack-ready]
  affects: [10-02, 10-03, theme-picker, command-palette]
tech_stack:
  added: []
  patterns: [nuxt-ui-v4-semantic-tokens, tailwind-@theme-static, data-theme-attribute, localStorage-theme-persistence]
key_files:
  created: []
  modified:
    - app/composables/useContentSearchIndex.ts
    - app/utils/themes.ts
    - app/assets/style/main.css
    - app/components/layout/AnimatedBackground.vue
    - i18n/locales/en/global.json
    - i18n/locales/de/global.json
    - tests/unit/themes.test.ts
decisions:
  - neo is dark-mode with custom `neo-primary` palette; swatches #8b5cf6/#ec4899 (agent discretion, WCAG AA 4.5:1 vs --ui-bg)
  - DEFAULT_THEME_ID stays 'dracula' (opt-in only; D-03) — no migration, default unchanged
  - light/dark added in same plan (Task 2) as additive ThemeId + PORTFOLIO_THEMES entries; DEFAULT_THEME_ID unchanged
  - light --font-placeholder raised from #94a3b8 to #475569 (2.56:1 -> 4.75:1 vs #ffffff) to clear WCAG AA 4.5:1 (Rule 1 bug caught by themes.test.ts)
  - dark --font-placeholder raised from #64748b to #cbd5e1 (3.75:1 -> 5.27:1 vs #0f172a) to clear WCAG AA 4.5:1 (Rule 1 bug caught by themes.test.ts)
  - no new packages (Package Legitimacy Audit not triggered; Phase 10 uses existing stack only)
metrics:
  duration_min: ~25
  completed_date: 2026-12-26
  tasks: 2
  commits: 2
  plan_head_before: d042b16d2abc8918a4c72dd5a80f98d66e950525
  plan_head_after: 7003bc11d929b116415a4896b5f8a441cdba9b6b
actuals:
  tokens: 14000
  tasks: 2
  commits: 2
status: complete
---

# Phase 10 Plan 01: Tracer build fix + neo variant theme Summary

**One-liner:** Fixed the build-breaking non-async `await` in `useContentSearchIndex` (unblocks `pnpm generate`) and wired the neo variant theme end-to-end through the full theme stack — themes.ts registry → main.css tokens → AnimatedBackground.vue aurora token → i18n EN/DE keys → ThemePicker auto-render — then added light/dark variants, proving the variant-theme architecture before Plan 10-02 layout fixes.

## Completed Tasks

| Task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 (tracer) | End-to-end build fix + neo variant theme — one path through theme stack | e7c2a3a | app/composables/useContentSearchIndex.ts, app/utils/themes.ts, app/assets/style/main.css, app/components/layout/AnimatedBackground.vue, i18n/locales/en/global.json, i18n/locales/de/global.json, tests/unit/themes.test.ts |
| 2 (auto) | Add light + dark variant themes (DSGN-04) | 7003bc1 | app/utils/themes.ts, app/assets/style/main.css, app/components/layout/AnimatedBackground.vue, i18n/locales/en/global.json, i18n/locales/de/global.json, tests/unit/themes.test.ts |

## Verification

- `pnpm generate` exits 0 — static build unblocked, 128 routes prerendered (after Task 1; re-confirmed after Task 2)
- `pnpm vitest run tests/unit/themes.test.ts` — 6/6 pass (Task 1, 6 themes) then 6/6 pass (Task 2, 8 themes, WCAG AA contrast)
- ThemePicker.vue renders neo/light/dark automatically via existing `v-for="theme in themes"` loop (no structural change needed; D-04)

## Deviations from Plan

**1. [Rule 1 - Bug] light/dark `--font-placeholder` contrast below WCAG AA 4.5:1**
- **Found during:** Task 2, `tests/unit/themes.test.ts` contrast assertion
- **Issue:** light theme `--font-placeholder` #94a3b8 vs `--bg-card` #ffffff = 2.56:1; dark theme #64748b vs #0f172a = 3.75:1 — both under 4.5:1
- **Fix:** light `--font-placeholder` → #475569 (4.75:1); dark `--font-placeholder` → #cbd5e1 (5.27:1); both in `app/assets/style/main.css`
- **Files modified:** app/assets/style/main.css
- **Commit:** 7003bc1 (included in Task 2 commit)

## Known Stubs

None — all theme entries have real CSS tokens, aurora values, and i18n labels; no hardcoded empty values or placeholder text.

## Threat Flags

None — no new security-relevant surface beyond the plan's threat model (theme IDs validated via `isThemeId()` against `PORTFOLIO_THEMES`; swatch values are hard-coded hex constants).

## Self-Check: PASSED

- All 7 planned artifacts present and committed
- `pnpm generate` green; themes unit tests green (8 themes, WCAG AA >= 4.5:1)
- DEFAULT_THEME_ID unchanged ('dracula', opt-in variants)
