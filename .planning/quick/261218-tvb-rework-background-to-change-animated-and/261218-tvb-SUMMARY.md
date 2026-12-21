---
phase: quick-261218-tvb
plan: 01
subsystem: ui/layout
tags: [background, animation, css, themes, a11y, e2e]
status: complete
requires: [themes (html[data-theme]), DotPattern]
provides: [LayoutAnimatedBackground]
affects: [markuswagner.cloud/app/app.vue]
tech-stack:
  added: []
  patterns: [CSS-only transform keyframes, fixed 100lvh decorative layer, per-theme CSS custom properties]
key-files:
  created:
    - markuswagner.cloud/app/components/layout/AnimatedBackground.vue
    - markuswagner.cloud/tests/e2e/background.spec.ts
  modified:
    - markuswagner.cloud/app/app.vue
decisions:
  - "Aurora tokens (--theme-aurora-1/2/3, --theme-aurora-opacity) live in AnimatedBackground.vue's global <style>, keyed on the same selectors main.css uses (orchestrator override: main.css has unrelated staged user changes)"
  - "Plain html.dark shares the dracula palette as a fallback (same rule) so the layer is never empty"
metrics:
  duration: ~5min
  completed: 2026-12-18
actuals:
  tokens: 4200
  tasks: 2
  commits: 2
plan_head_before: 9268d5f25fe9e7e48491dcb5a7ebe60ba776b720
plan_head_after: 767c2f7b3a16a40feb1a3ca832e8ea2655c023d4
---

# Quick 261218-tvb: Animated, theme-aware background that covers every display — Summary

The old background was a single absolutely positioned DotPattern, one viewport tall. It is now a fixed `100lvh` decorative layer (`LayoutAnimatedBackground`): three CSS-only aurora blobs drift over the dot pattern, each theme has its own palette, it holds still under reduced-motion and is hidden in print.

## Commits
- `6672090` feat(quick-261218-tvb): fixed theme-aware animated aurora background (component, app.vue wiring, tracer spec)
- `767c2f7` test(quick-261218-tvb): background coverage across displays, themes, reduced-motion, print

## Verification
- `pnpm lint`, `pnpm typecheck`: passed
- `pnpm test` (Vitest): 150/150 passed
- `pnpm generate`: succeeded
- Playwright background + themes + motion specs: 76 passed, 34 skipped. All the skips come from existing per-project guards in motion.spec. background.spec passes on desktop and mobile: covers the viewport after scrolling on /en and /en/cv, 4 viewport sizes including 3440x1440 and 2560x1440@2x with no horizontal overflow, 5 distinct theme palettes, reduced-motion static, print `display:none`, and `elementFromPoint` never hits the layer.
- app.vue: `LayoutAnimatedBackground` count = 1, `<DotPattern` count = 0.

## Deviations from Plan
**1. [Orchestrator override] main.css not modified.** The per-theme aurora tokens are defined in AnimatedBackground.vue's non-scoped `<style>`, using the same theme selectors main.css uses, in the same order (`html.dark, html[data-theme="dracula"]`, emerald, nord, sunset, `html.light, html[data-theme="daylight"]`). As a result each commit has 3 files, not the 4 the plan expected.
**2. Two commits instead of one.** The plan's Task 2 asked for a single commit. The constraints asked for atomic commits per task, so Task 1 and Task 2 were committed separately.

No pre-existing staged or unstaged user changes were touched. Both commits used an explicit `-- <paths>` pathspec, and the index still holds the same 50 status entries as before.

## Threat mitigations
- T-01: animates transform only, uses gradient falloff instead of `filter: blur`, `contain: strict`, no JS loop, static under reduced-motion.
- T-02: `z-index:-10`, `pointer-events:none`, `aria-hidden`; covered by the elementFromPoint e2e test.
- T-SC: no package installs.

## Known Stubs
None.

## Self-Check: PASSED
- FOUND: AnimatedBackground.vue, background.spec.ts
- FOUND: 6672090, 767c2f7 (ancestors of HEAD)
