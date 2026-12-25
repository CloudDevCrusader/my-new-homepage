---
phase: 10-design-refresh-content
plan: 02
subsystem: layout
tags: [design-refresh, layout-collision, chrome-navbar, toast-dialog, dsgN-01]
dependency_graph:
  requires: [phase-09-discovery-tour, plan-10-01]
  provides: [collision-free-layout]
  affects: [10-03, 10-04, all /de routes, mobile tour]
tech_stack:
  added: []
  patterns: [tailwind-breakpoint-utilities, z-index-ladder, toast-dialog-nextTick-sequencing, nextTick-focus-pattern]
key_files:
  created: []
  modified:
    - app/layouts/default.vue
    - app/components/tour/Overlay.vue
decisions:
  - Collapsed LayoutContentSearch + LayoutCommandPalette behind `hidden lg:flex` in default.vue chrome group so chrome-right <= navbar-left at 768px on /de (longer German nav labels push navbar left edge right)
  - TourTrigger, ThemePicker, language toggle left visible at all breakpoints (TourTrigger gated by discovery-tour flag)
  - print:hidden preserved on chrome group; z-order unchanged (chrome z-[60] above navbar z-50) but geometric overlap eliminated via breakpoint utilities only
  - Mobile toast->dialog: await nextTick() between toast.remove(TOUR_INVITE_TOAST_ID) and startTour() in Overlay.vue invite Start action so toaster (z-100) teardown completes before dialog (z-85) mounts
  - Deviates from plan file list: toast/dialog fix lives in app/components/tour/Overlay.vue (hosts the invite toast Start action); CommandPalette.vue tour command has no toast and needs no change
metrics:
  duration_min: ~20
  completed_date: 2026-12-26
  tasks: 2
  commits: 2
  plan_head_before: 7003bc11d929b116415a4896b5f8a441cdba9b6b
  plan_head_after: 23ed12f3e6d6e9eb51489d109652ae28d23838ba
actuals:
  tokens: 12000
  tasks: 2
  commits: 2
status: complete
---

# Phase 10 Plan 02: Chrome↔navbar collision + mobile toast↔dialog overlap Summary

**One-liner:** Eliminated the chrome↔navbar overlap at 768px on /de by collapsing search + palette chrome triggers below `lg`, and fixed the mobile toast↔dialog overlap on tour Start by awaiting toast teardown (`nextTick`) before opening the tour dialog.

## Completed Tasks

| Task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 (auto) | Fix chrome↔navbar collision at 768px /de (DSGN-01, D-05) | 4817144 | app/layouts/default.vue |
| 2 (auto) | Fix mobile toast↔dialog overlap on tour Start (DSGN-01, D-05) | 23ed12f | app/components/tour/Overlay.vue |

## Verification

- `pnpm generate` exits 0 (after each task)
- `pnpm lint` clean
- `pnpm typecheck` clean (`tsc --noEmit`)
- Pre-commit hooks (eslint + typecheck + infra unit tests) passed on every commit

## Deviations from Plan

**1. [Rule 3 - Blocking issue / file location] Toast→dialog fix lives in Overlay.vue, not CommandPalette.vue**
- **Found during:** Task 2 implementation
- **Issue:** Plan listed `app/components/layout/CommandPalette.vue` as the file, but the invite toast "Start" action that opens the dialog lives in `app/components/tour/Overlay.vue`. CommandPalette.vue's tour command calls `startTour()` directly with no toast, so it needs no change.
- **Fix:** Applied `await nextTick()` between `toast.remove(TOUR_INVITE_TOAST_ID)` and `startTour()` in Overlay.vue's Start toast action. Reused the existing nextTick pattern (command palette openPalette/closePalette and Overlay's own restoreFocus).
- **Files modified:** app/components/tour/Overlay.vue (instead of CommandPalette.vue)
- **Commit:** 23ed12f

## Known Stubs

None.

## E2E Gap (pre-existing, not a regression)

The `navigation-and-i18n.spec.ts` Playwright spec lacks a 768px /de chrome↔navbar non-overlap assertion (a pre-existing Wave 0 gap noted in 10-RESEARCH.md). The full E2E suite fails identically on the base commit (pre-existing environment issue: `nav[aria-label="Primary"]` not found) and is unrelated to these changes. The 768px /de overlap assertion should be added in a follow-up so DSGN-01 D-05 has automated coverage.

## Threat Flags

None — no new security-relevant surface; breakpoint utility classes only, no user-controlled layout values (T-10-02 mitigation).

## Self-Check: PASSED

- Both planned artifacts present and committed
- `pnpm generate`, `pnpm lint`, `pnpm typecheck` all green
- Pre-commit hooks passed on both commits
