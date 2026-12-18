---
phase: 08-motion-design-polish
plan: 01
subsystem: ui
tags: [reveal, intersection-observer, playwright, reduced-motion, no-js, css]

# Dependency graph
requires:
  - phase: 07-ai-portfolio-assistant
    provides: Static Nuxt 4 site, existing Playwright desktop/mobile projects and e2e helpers
provides:
  - SSR-safe v-reveal directive with progressive pending/in states
  - Universal Nuxt plugin registering v-reveal
  - motion.css reveal states plus reduced-motion and print guards
  - Deleted dead animation.css scaffold with no remaining import or consumers
  - motion.spec.ts tracer and reduced-motion/no-js Playwright projects
affects:
  - 08-02 focus/keyboard/motion-guards/i18n work (extends motion.spec.ts)
  - 08-03 token pass and section-level reveal applications (extends motion.spec.ts and motion.css)

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 3253    # chars/4 over the 8-file commit (13012 chars)
  tasks: 1
  commits: 1

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Progressive-enhancement scroll reveal: SSR-visible by default, reveal--pending only after an IntersectionObserver callback proves the element is below the fold"
    - "One IntersectionObserver per element in a WeakMap, disconnected on unmounted"
    - "Reduced-motion and print media queries force the visible state; transitions limited to opacity and transform"

key-files:
  created:
    - markuswagner.cloud/app/directives/reveal.ts
    - markuswagner.cloud/app/plugins/reveal.ts
    - markuswagner.cloud/app/assets/style/motion.css
    - markuswagner.cloud/tests/e2e/motion.spec.ts
  modified:
    - markuswagner.cloud/app/assets/style/main.css
    - markuswagner.cloud/app/components/home/Skills.vue
    - markuswagner.cloud/playwright.config.ts
  deleted:
    - markuswagner.cloud/app/assets/style/animation.css

key-decisions:
  - "Apply the pending class only inside the first IntersectionObserver callback when the entry is not intersecting, so SSR/above-the-fold content never starts hidden"
  - "Define the transition on .reveal--in only, so adding the pending class snaps to hidden without a fade-out from the SSR-visible state"
  - "Scope the reduced-motion and no-js Playwright projects to motion.spec.ts via testMatch so the full suite stays green; the no-js profile cannot run JS-dependent specs and the reduced-motion profile must not re-run desktop layout assumptions"
  - "Keep the tracer section as the single v-reveal consumer; section-wide applications stay in 08-03 Task 4"

patterns-established:
  - "Pattern 1: v-reveal directive + WeakMap observer registry + motion.css pending/in contract, with reduced-motion/print guards"
  - "Pattern 7: motion.spec.ts is extended by later plans; generate precedes every e2e gate"

requirements-completed:
  - ANIM-01

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: "SSR-safe v-reveal directive: optional numeric/object delay and threshold binding, reduced-motion early return, --reveal-delay custom property, one observer per element in a WeakMap, disconnected on unmounted, pending class only after a below-fold callback"
    requirement: ANIM-01
    verification:
      - kind: e2e
        ref: "tests/e2e/motion.spec.ts#below-the-fold Skills section stays visible-until-scrolled then reveals without layout shift"
        status: pass
    human_judgment: false
  - id: D2
    description: "Universal Nuxt plugin registering v-reveal plus motion.css pending/in states, reduced-motion block and print override, imported from main.css"
    requirement: ANIM-01
    verification:
      - kind: e2e
        ref: "tests/e2e/motion.spec.ts#reduced-motion project shows the Skills section visible and untransformed from first paint"
        status: pass
    human_judgment: false
  - id: D3
    description: "SSR/no-JS visibility: no pending class and opacity 1/transform none with JavaScript disabled, and no hidden below-the-fold content in initial HTML"
    requirement: ANIM-01
    verification:
      - kind: e2e
        ref: "tests/e2e/motion.spec.ts#no-JS project renders the Skills section text visible at opacity 1"
        status: pass
    human_judgment: false
  - id: D4
    description: "Single tracer usage in home/Skills.vue, animation.css deletion, its import removed from main.css, and zero data-animate/signature/list consumers"
    requirement: ANIM-01
    verification:
      - kind: other
        ref: "grep -rq 'v-reveal' app/components/home/Skills.vue (exit 0); test ! -e app/assets/style/animation.css (exit 0); grep -rq 'animation.css' app/assets/style/main.css (exit 1); grep -rnE 'data-animate|\.signature|\.list(-|$)' app/components app/composables (exit 1, zero matches); full pnpm test:e2e (200 instances, 155 passed, 45 skipped, 0 failed)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Print override forcing opacity 1, transform none and no transition with !important"
    verification: []
    human_judgment: true
    rationale: "Print/PDF rendering is asserted by the phase gate and 08-03 print assertions, not by an automated print test in this plan; the block exists in motion.css but its visual output needs a print/PDF check."

# Metrics
duration: 19 min
completed: 2026-12-18
status: complete
plan_head_before: a5b9069d74d9e6f2c2f53b738219f3034a25134b
plan_head_after: 5b913531ac437246eb7b1d6cfff85d68129d00e9
commits: 1
---

# Phase 08 Plan 01: Tracer — Progressive-Enhancement Scroll Reveal Summary

**SSR-safe v-reveal directive, universal plugin, motion.css states, one tracer section (home/Skills.vue), and a desktop/reduced-motion/no-js Playwright proof, with the dead animation.css scaffold deleted.**

## Performance

- **Duration:** 19 min
- **Started:** 2026-12-18T05:15:00Z
- **Completed:** 2026-12-18T05:34:00Z
- **Tasks:** 1/1
- **Files modified:** 8 (7 created/modified, 1 deleted)

## Accomplishments

- v-reveal directive is progressive and SSR-safe: content is visible in the prerendered HTML, the pending class is added only after the first IntersectionObserver callback proves the element is below the fold, above-the-fold content never flashes, and reduced-motion returns before observing.
- Reveal uses only opacity and transform over 300/400ms with a per-element `--reveal-delay`, skips entirely under `prefers-reduced-motion: reduce`, and forces the visible state in print with `!important`.
- The tracer is proven end to end on home/Skills.vue: below the fold at opacity 0 with a 12px translate, scrolled into view to opacity 1 with an unchanged document-space box and no layout shift.
- animation.css is deleted after a combined grep over app/components and app/composables returned zero matches, its import is gone from main.css, and the same grep still returns zero matches after deletion.
- motion.spec.ts passes on desktop, reduced-motion and no-js projects (3 passed, 6 project-conditional skips), and the full Playwright suite stays green (200 instances, 155 passed, 45 skipped, 0 failed).

## Task Commits

1. **Task 1: Tracer — progressive-enhancement scroll reveal, one section, e2e proof** - `5b91353` (feat)

**Plan metadata:** `docs(08-01): complete 08-01 plan` (final metadata commit)

_Note: single-task plan; no TDD commits._

## Files Created/Modified

- `markuswagner.cloud/app/directives/reveal.ts` — SSR-safe v-reveal directive (typed delay/threshold binding, reduced-motion early return, `--reveal-delay`, WeakMap observer registry, cleanup on unmounted, pending only after a below-fold callback)
- `markuswagner.cloud/app/plugins/reveal.ts` — universal Nuxt plugin registering `v-reveal` on the Vue app
- `markuswagner.cloud/app/assets/style/motion.css` — pending/in states (opacity + translateY), 300/400ms opacity/transform transition with delay, reduced-motion and print overrides
- `markuswagner.cloud/tests/e2e/motion.spec.ts` — desktop reveal/no-layout-shift test, reduced-motion first-paint test, no-JS visibility test
- `markuswagner.cloud/app/assets/style/main.css` — imports motion.css (replacing the deleted animation.css import)
- `markuswagner.cloud/app/components/home/Skills.vue` — the only v-reveal usage, on the Skills section element
- `markuswagner.cloud/playwright.config.ts` — reduced-motion and no-js projects (scoped to motion.spec.ts) alongside unchanged desktop/mobile
- `markuswagner.cloud/app/assets/style/animation.css` — deleted (dead data-animate/signature/list scaffold)

## Decisions Made

- Pending is applied only inside the first observer callback when the entry is not intersecting; the element is shown immediately when it already intersects, so SSR HTML and above-the-fold content never start hidden.
- The transition is defined on `.reveal--in` rather than on both states, so adding `.reveal--pending` snaps to hidden instead of fading the SSR-visible element out.
- The reduced-motion and no-js projects are limited to motion.spec.ts: the no-js profile cannot execute JS-dependent specs (18 existing failures otherwise), and the reduced-motion profile must not re-run desktop-layout assumptions such as the mobile navbar-placement test.
- The tracer test narrows its own viewport height to 700px at 1280px width because the hero ends at y≈752 at that width; the desktop/mobile project definitions stay unchanged.
- Section-wide reveal applications are explicitly out of scope and belong to 08-03 Task 4.

## Deviations from Plan

**1. [Rule 2 - Missing Critical] Playwright projects scoped to motion.spec.ts**
- **Found during:** Task 1 (full-suite verification)
- **Issue:** Adding unrestricted reduced-motion/no-js projects made `pnpm test:e2e` run all 186 pre-existing specs under no-JS (18 failures) and under a non-desktop reduced-motion profile (1 desktop-layout navbar failure).
- **Fix:** Added `testMatch: /motion\.spec\.ts/` to both new projects; desktop/mobile remain unchanged and the full suite returns to 0 failures.
- **Files modified:** markuswagner.cloud/playwright.config.ts
- **Verification:** `pnpm test:e2e` → 200 instances, 155 passed, 45 skipped, 0 failed; motion.spec.ts passes on desktop/reduced-motion/no-js.
- **Committed in:** 5b91353 (part of task commit)

**2. [Rule 2 - Missing Critical] Tracer test viewport height**
- **Found during:** Task 1 (acceptance criterion: below-the-fold precondition)
- **Issue:** At the desktop project's 1280×800 viewport the Skills section starts at y≈752, so it still intersects the fold and could not satisfy the required not-in-viewport precondition.
- **Fix:** The reveal test sets its own viewport to 1280×700 and reloads, keeping the width and all project definitions unchanged; the precondition is then asserted explicitly (box y > 700).
- **Files modified:** markuswagner.cloud/tests/e2e/motion.spec.ts
- **Verification:** The test asserts `before.y > 700` before the opacity-0 check and passes on desktop.
- **Committed in:** 5b91353 (part of task commit)

---

**Total deviations:** 2 auto-fixed (2 missing critical/verification adaptations, no rule 1 bugs, no rule 3/4 escalations)
**Impact on plan:** Both adaptations were required to satisfy the plan's own acceptance criteria and keep the full suite green; no scope creep and no committed Phase 7 behaviour was changed.

## Issues Encountered

- `pnpm lint` initially failed on 5 stylistic errors (missing EOF newlines in three new files, arrow-parens in two callbacks) — fixed with `pnpm lint:fix`; lint re-run clean.
- A first attempt to comment out the motion.css import using `//` broke the Tailwind build (`CssSyntaxError: Invalid declaration`); abandoned in favour of temporarily renaming the pending selector to prove the assertion discriminates, then restored the valid import.
- The fail-before check was run twice: first with the tracer element absent (3 failed), then with the pending class present but no opacity rule (desktop failed at `toHaveCSS('opacity', '0')`, received "1"), confirming the assertion discriminates rather than passes vacuously.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 08-02 can extend motion.spec.ts with focus/hover/reduced-motion/scroll-to-top assertions and add the focus-token layer in main.css; motion.css and the directive contract are in place.
- 08-03 can apply v-reveal to the remaining below-the-fold sections per its section inventory and add print/PDF assertions; the print override already exists in motion.css.
- ANIM-01 remains unchecked in REQUIREMENTS.md by the shared-ID gate (#2388): 08-03 also declares ANIM-01, so it flips to Complete only when the last declaring plan (08-03) produces its SUMMARY.
- No blockers; the full suite is green and the dead scaffold is gone.

---

*Phase: 08-motion-design-polish*
*Completed: 2026-12-18*

## Self-Check: PASSED

All 8 key files exist on disk; commit 5b91353 is an ancestor of HEAD; the plan verification chain (lint, typecheck, 139/139 Vitest, generate, motion.spec.ts on desktop/reduced-motion/no-js, and the three deletion/grep acceptance greps) passed; the tracer fails before the mechanism is wired and passes after it.