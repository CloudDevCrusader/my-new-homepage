---
phase: 08-motion-design-polish
plan: 02
subsystem: ui
tags: [focus-visible, keyboard, reduced-motion, i18n, playwright, tailwind, a11y]

# Dependency graph
requires:
  - phase: 08-01
    provides: motion.css reveal tokens, motion.spec.ts scaffold, reduced-motion/no-js Playwright projects
provides:
  - Global focus-visible contract (2px ring, offset, forced-colors Highlight, scroll-padding-block, inset-ring utility)
  - ImportedList card inset ring and translated project-link accessible name
  - ScrollToTop hidden from tab order when hidden and reduced-motion-aware instant/smooth scroll at the call site
  - LanguageToggle focus/hover-paused auto-hide, aria-controls, Escape-to-close, visible rings, translated open/close and language-name labels
  - Navbar aria-current="page" and targeted transitions instead of transition-all
  - motion-safe/motion-reduce guards on the Availability ping and SpotlightButton spinner with a non-layout hover
  - Seven-key en/de global.json inventory (scroll_to_top, language_open, language_close, language_english, language_german, social_go_to, project_link)
  - Five behavioral motion.spec.ts specs (focus rings, obscured focus, hover/active, motion guards, scroll-to-top preference)
affects:
  - 08-03 token pass and section reveals (consumes main.css tokens, extends motion.spec.ts, applies global.social_go_to in Social.vue)

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 6793    # chars/4 over the 10-file commit (27171-char patch)
  tasks: 1
  commits: 1

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Global unlayered :where(:focus-visible) ring plus a .focus-inset-ring utility for overflow-hidden ancestors; forced-colors Highlight block; html scroll-padding-block"
    - "Call-site reduced-motion decision with VueUse usePreferredReducedMotion() (resolves to 'reduce' | 'no-preference') instead of a CSS-only smooth scroll"
    - "Focus/hover-paused auto-hide timer with focusout/mouseleave restart, aria-controls + Escape-to-close returning focus to the trigger"
    - "motion-safe:animate-* plus motion-reduce:animate-none on infinite animations; targeted transition properties only (no transition-all, no height hover)"

key-files:
  created: []
  modified:
    - markuswagner.cloud/app/assets/style/main.css
    - markuswagner.cloud/app/components/project/ImportedList.vue
    - markuswagner.cloud/app/components/layout/ScrollToTop.vue
    - markuswagner.cloud/app/components/settings/LanguageToggle.vue
    - markuswagner.cloud/app/components/layout/Navbar.vue
    - markuswagner.cloud/app/components/settings/Availability.vue
    - markuswagner.cloud/app/components/SpotlightButton.vue
    - markuswagner.cloud/i18n/locales/en/global.json
    - markuswagner.cloud/i18n/locales/de/global.json
    - markuswagner.cloud/tests/e2e/motion.spec.ts

key-decisions:
  - "Use one unlayered :where(:focus-visible) rule so it cannot be clipped away by a component utility, with a .focus-inset-ring class (outline-offset: -2px) on cards, nav links and menu links that sit inside overflow-hidden spotlights"
  - "ScrollToTop hides with tabindex=-1 plus opacity-0/pointer-events-none rather than visibility:hidden: visibility:hidden removes the button from the accessibility tree and breaks the existing getByRole('button', { name: 'scroll to top button' }) assertion in navigation-and-i18n.spec.ts, which the plan requires to stay green"
  - "Compare usePreferredReducedMotion() to 'reduce' because VueUse 14.4.0 returns the string 'reduce' | 'no-preference', not a boolean (the plan's research snippet assumed a boolean ref)"
  - "Pause the language auto-hide on focusin/mouseenter and restart it on focusout/mouseleave only when the menu is closed, so the menu can never collapse while focused or hovered"
  - "Skip the hover/active e2e on mobile (hover utilities are gated behind (hover: hover) under touch emulation) and the scroll-to-top spy test on no-js (needs JS), matching the established mobile-only skip pattern"

patterns-established:
  - "Pattern 3 (extended): global focus-visible contract + component inset rings for clipped ancestors + forced-colors + scroll-padding"
  - "Pattern 2 (extended): call-site reduced-motion decisions with VueUse's string-returning usePreferredReducedMotion"
  - "Pattern 6 (new): focus/hover-paused auto-hide with focusout/mouseleave restart and Escape returning focus to the trigger"

requirements-completed:
  - ANIM-02

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: "Global focus-visible contract in main.css: :where() 2px solid ring with 2px offset from --focus-ring, forced-colors 3px Highlight block, scroll-padding-block 6rem, and the .focus-inset-ring utility for clipped ancestors"
    requirement: ANIM-02
    verification:
      - kind: e2e
        ref: "tests/e2e/motion.spec.ts#keyboard focus shows a 2px ring on nav, card, button and footer controls"
        status: pass
    human_judgment: false
  - id: D2
    description: "ImportedList replaces the removed focus-visible:outline-none with a focus-inset-ring card link and a translated global.project_link accessible name"
    requirement: ANIM-02
    verification:
      - kind: e2e
        ref: "tests/e2e/motion.spec.ts#keyboard focus shows a 2px ring on nav, card, button and footer controls (card offset -2px)"
        status: pass
    human_judgment: false
  - id: D3
    description: "ScrollToTop leaves the tab order when hidden (tabindex -1, opacity 0, pointer-events none) and chooses instant vs smooth at the click handler from the reduced-motion preference"
    requirement: ANIM-02
    verification:
      - kind: e2e
        ref: "tests/e2e/motion.spec.ts#scroll-to-top leaves the tab order when hidden and chooses instant or smooth from the preference"
        status: pass
    human_judgment: false
  - id: D4
    description: "LanguageToggle auto-collapse still fires after 3s, uses the translated Open/Close language menu labels and keeps aria-expanded correct"
    requirement: ANIM-02
    verification:
      - kind: e2e
        ref: "tests/e2e/navigation-and-i18n.spec.ts#shows flag selector on launch, collapses after 3s behind chevron menu, and sets i18n cookie on switch"
        status: pass
    human_judgment: false
  - id: D5
    description: "LanguageToggle pauses/clears the auto-hide timer on focus within and hover, exposes aria-controls, closes on Escape and returns focus to the trigger, and gives the trigger/menu visible rings"
    requirement: ANIM-02
    verification: []
    human_judgment: true
    rationale: "Focus-paused auto-hide, aria-controls, Escape-to-close and the menu rings are not asserted by any e2e in this plan; they are covered by the plan's manual keyboard matrix (tab through the switch, open/close, confirm no focus is lost). The 3s collapse and labels are covered by D4."
  - id: D6
    description: "Navbar exposes aria-current=\"page\" on the active item and replaces transition-all with targeted transitions, with inset rings on the links inside the overflow-hidden SpotlightButton"
    requirement: ANIM-02
    verification:
      - kind: other
        ref: "grep -rq aria-current app/components/layout/Navbar.vue (exit 0); tests/e2e/navigation-and-i18n.spec.ts#clicking through primary navbar items ... updates active state"
        status: pass
    human_judgment: false
  - id: D7
    description: "Availability ping and SpotlightButton spinner use motion-safe:animate-* plus motion-reduce:animate-none, and the SpotlightButton hover uses opacity/transform instead of height"
    requirement: ANIM-02
    verification:
      - kind: e2e
        ref: "tests/e2e/motion.spec.ts#the availability ping and spotlight spinner are motion-guarded (reduced-motion project: animationName none)"
        status: pass
    human_judgment: false
  - id: D8
    description: "en/de global.json carry the seven new accessibility keys with matching key sets and the exact English strings the e2e queries"
    requirement: ANIM-02
    verification:
      - kind: other
        ref: "jq key-set diff of i18n/locales/en/global.json vs de/global.json (KEY_SETS_MATCH) and per-key value check (scroll_to_top='scroll to top button', language_open='Open language menu', language_close='Close language menu')"
        status: pass
    human_judgment: false
  - id: D9
    description: "motion.spec.ts gains five behavioral specs: focus rings on nav/card/button/footer, obscured focus vs the fixed navbar, hover/active colour without layout shift, motion guards, and the scroll-to-top spy under both preferences"
    requirement: ANIM-02
    verification:
      - kind: e2e
        ref: "tests/e2e/motion.spec.ts (5 new tests) plus pnpm test:e2e: 170 passed, 50 skipped, 0 failed across desktop/mobile/reduced-motion/no-js"
        status: pass
    human_judgment: false
  - id: D10
    description: "Manual accessibility matrix: keyboard-only tab-through of nav, cards, buttons, social links, footer, language switch and scroll-to-top; no focus lost when the language menu opens/closes; nothing obscured by the fixed navbar; forced-colors and reduced-motion visuals"
    requirement: ANIM-02
    verification: []
    human_judgment: true
    rationale: "The plan's human-check is a manual keyboard/visual tour; automated e2e cannot judge ring visibility against adjacent colors, forced-colors rendering or screen-reader announcements. Requires human sign-off in the phase UAT."

# Metrics
duration: 13 min
completed: 2026-12-18
status: complete
plan_head_before: b1e53c9f03b726b70babd4cc61f77f0030152a76
plan_head_after: a68fe64a03ad34b849a2e99125bf1e2a135d6ef7
commits: 1
---

# Phase 08 Plan 02: Accessible Interactive States Summary

**One accessible interactive-state contract across the portfolio: global 2px focus rings with inset variants for clipped ancestors, a tab-order-hidden reduced-motion-aware scroll-to-top, a focus-safe language toggle with aria-controls/Escape and translated labels, navbar aria-current, motion-safe ping/spin guards, and the seven-key en/de inventory — with five new behavioral e2e specs and all existing suites green.**

## Task Status

| Task | Status | Files changed | Tests run | Residual risk |
|---|---|---|---|---|
| Task 2: Accessible interactive states — focus rings, keyboard behaviour, motion guards, i18n labels | complete | 10 (7 app, 2 locales, 1 spec) | lint, typecheck, 139/139 Vitest, generate, 4-spec desktop+reduced-motion run (39 passed / 4 skipped), full suite (170 passed / 50 skipped / 0 failed), 4 mutation checks | Manual keyboard/visual matrix and forced-colors/print/zoom/screen-reader checks remain for the phase UAT (D10); focus-pause/Escape/aria-controls are not e2e-asserted (D5) |

## Performance

- **Duration:** 13 min
- **Started:** 2026-12-18T05:52:00Z
- **Completed:** 2026-12-18T06:05:00Z
- **Tasks:** 1/1
- **Files modified:** 10 (7 app components/styles, 2 locales, 1 e2e spec)

## Accomplishments

- Added one global focus contract in main.css: an unlayered `:where(a, button, input, select, textarea, summary, [tabindex]):focus-visible` 2px solid outline with 2px offset from the new `--focus-ring` token, a `forced-colors: active` block using the system `Highlight` colour, `scroll-padding-block: 6rem` on html so the fixed navbar/floating toggle never obscure a focused element, and a `.focus-inset-ring` utility (outline-offset: -2px) for focusables inside overflow-hidden spotlights.
- Replaced the single `focus-visible:outline-none` in ImportedList.vue with `focus-inset-ring` and a translated `global.project_link` accessible name (`"{title} project link"`), keeping the existing accessible-name structure.
- ScrollToTop now hides with `tabindex="-1"` + `opacity-0` + `pointer-events-none` (leaving the tab order while keeping the e2e's opacity/pointer-events behaviour), reads `usePreferredReducedMotion()` at the call site and passes `behavior: 'auto'` under `reduce` vs `'smooth'` otherwise, and uses the translated `global.scroll_to_top` label (EN exactly "scroll to top button").
- LanguageToggle pauses/clears the 3s hide timer on focusin/mouseenter and restarts it on focusout/mouseleave only when closed, adds `aria-controls` + Escape-to-close (focus returns to the trigger), gives the trigger and menu links visible rings (outer for the trigger, inset for the overflow-hidden menu), and uses new EN/DE keys for the open/close labels and the English/Deutsch titles.
- Navbar adds `:aria-current="isActive(item.to) ? 'page' : undefined"` and replaces both `transition-all` utilities with targeted properties (`transition-[height,padding,gap]` and `transition-[background-color,border-color,color]`), plus inset rings on the links inside SpotlightButton's overflow-hidden container.
- Availability's ping and SpotlightButton's spinner use `motion-safe:animate-ping/animate-spin` plus `motion-reduce:animate-none` (static dot/spinner still conveys status), and the SpotlightButton hover bar grows with `scale-y-125`/`opacity` instead of `h-2/3` (no layout animation).
- Added the seven keys to en/de with matching key sets; EN values are exactly "scroll to top button", "Open language menu", "Close language menu", "English", "Deutsch", "Go to {label}" and "{title} project link".
- Extended motion.spec.ts with five behavioral specs: 2px rings on nav/card/button/footer (card/nav inset, others offset 2), a focused control scrolled clear of the fixed navbar on desktop and mobile, hover/active colour changes with unchanged width/height/padding/font-size, motion-guarded ping/spin under both preferences, and a scrollTo spy asserting 'auto' under reduce and 'smooth' under the default (tab-order and hidden-state assertions included).
- Verified discrimination with four mutations: removing the card inset ring fails the focus test (offset 2px vs -2px), removing `motion-safe:` from the ping fails the reduced-motion guard test (animationName "ping"), replacing the ternary with always-smooth fails the reduced-motion scroll test (expected auto, received smooth), and changing the EN scroll label fails the scroll test (element not found).

## Task Commits

1. **Task 2: Accessible interactive states — focus rings, keyboard behaviour, motion guards, i18n labels** - `a68fe64` (feat)

**Plan metadata:** `docs(08-02): complete 08-02 plan` (final metadata commit, includes this SUMMARY, STATE.md, ROADMAP.md and REQUIREMENTS.md)

## Files Created/Modified

- `markuswagner.cloud/app/assets/style/main.css` — `--focus-ring` token, global focus-visible/forced-colors/scroll-padding contract, `.focus-inset-ring` utility
- `markuswagner.cloud/app/components/project/ImportedList.vue` — inset ring replaces the outline removal; translated project-link aria-label
- `markuswagner.cloud/app/components/layout/ScrollToTop.vue` — tabindex -1 when hidden, call-site auto/smooth from `usePreferredReducedMotion`, translated label, `data-testid="scroll-to-top"`
- `markuswagner.cloud/app/components/settings/LanguageToggle.vue` — focus/hover-paused timer, aria-controls, Escape + focus return, rings, translated labels/titles, targeted menu transition
- `markuswagner.cloud/app/components/layout/Navbar.vue` — aria-current="page", inset rings, targeted transitions
- `markuswagner.cloud/app/components/settings/Availability.vue` — motion-safe/motion-reduce ping, decorative aria-hidden, `data-testid="availability-ping"`
- `markuswagner.cloud/app/components/SpotlightButton.vue` — motion-safe/motion-reduce spinner, opacity/transform hover instead of height, `data-testid="spotlight-spinner"`
- `markuswagner.cloud/i18n/locales/en/global.json` — seven new EN keys with the exact strings the e2e queries
- `markuswagner.cloud/i18n/locales/de/global.json` — the same seven keys in German, matching key set
- `markuswagner.cloud/tests/e2e/motion.spec.ts` — five new behavioral specs plus the Locator helper

## Decisions Made

- Unlayered `:where()` global rule plus a dedicated inset-ring utility: the global ring cannot be defeated by a component utility, and clipped ancestors get an inside-out ring that cannot be cut off.
- `tabindex="-1"` rather than `visibility:hidden` for the hidden scroll-to-top: the plan asked for visibility:hidden, but that removes the button from the accessibility tree and breaks the existing `getByRole` scroll-to-top assertion, which the plan's own acceptance criteria require to stay green. The control is still out of the tab order and not clickable when hidden.
- `usePreferredReducedMotion() === 'reduce'` instead of a truthiness check: VueUse 14.4.0 returns a string union, so the plan's boolean-style ternary would always choose 'smooth'.
- Auto-hide pause/resume keyed on focusin/focusout and mouseenter/mouseleave, with restarts suppressed while the menu is open, so focus is never discarded and the menu cannot collapse while open.
- Mobile/no-js test skips: hover utilities are behind `(hover: hover)` under the touch-emulated mobile project, and the scroll spy/tab-order check needs JavaScript; both are recorded rather than weakening the assertions.

## Deviations from Plan

**1. [Rule 1 - Bug] `usePreferredReducedMotion()` returns a string, not a boolean**
- **Found during:** Task 2 (ScrollToTop scroll-behavior verification)
- **Issue:** The plan's research snippet used `prefersReducedMotion.value ? 'auto' : 'smooth'`, but @vueuse/core 14.4.0 implements `usePreferredReducedMotion` as a computed of `"reduce" | "no-preference"`; truthiness always selected 'auto', so the scroll-to-top was instant even under the default preference.
- **Fix:** Compare explicitly to `'reduce'` and pass `'auto'` only then.
- **Files modified:** markuswagner.cloud/app/components/layout/ScrollToTop.vue
- **Verification:** The scrollTo spy records 'auto' under reducedMotion 'reduce' and 'smooth' under the default, in both the desktop and reduced-motion Playwright projects.
- **Committed in:** a68fe64 (part of task commit)

**2. [Rule 2 - Missing Critical] Hidden scroll-to-top uses tabindex -1 instead of visibility:hidden**
- **Found during:** Task 2 (existing navigation-and-i18n scroll-to-top assertion)
- **Issue:** The plan asked for `visibility-hidden` on the hidden state, but `visibility: hidden` removes the button from the accessibility tree, so the existing `page.getByRole('button', { name: 'scroll to top button' })` in navigation-and-i18n.spec.ts can no longer resolve it and that committed spec fails — directly violating the plan's requirement that the existing opacity/pointer-events assertions keep passing.
- **Fix:** Keep the button in the a11y tree but out of the tab order with `:tabindex="isScrolling ? undefined : -1"`, preserving opacity 0 and pointer-events none; the new e2e asserts tabindex -1, opacity 0, pointer-events none and that the first Tab skips the control.
- **Files modified:** markuswagner.cloud/app/components/layout/ScrollToTop.vue, markuswagner.cloud/tests/e2e/motion.spec.ts
- **Verification:** Existing navigation-and-i18n.spec.ts scroll test passes; new scroll test asserts the hidden control is skipped by Tab and has tabindex -1.
- **Committed in:** a68fe64 (part of task commit)

**3. [Rule 2 - Missing Critical] Mobile hover/active and no-js scroll-spy test adaptations**
- **Found during:** Task 2 (full-suite verification)
- **Issue:** The hover/active spec fails on the touch-emulated mobile project because Tailwind's hover utilities are gated behind `(hover: hover)` and do not apply there (`:hover` matches but the colour does not change); the scroll-spy/tab-order spec cannot run with JavaScript disabled (the language toggle is ClientOnly-rendered).
- **Fix:** Skip the hover/active spec on mobile and the scroll-spy spec on no-js with explicit reasons, keeping both assertions on the projects where they are meaningful; all other new specs run on every applicable project.
- **Files modified:** markuswagner.cloud/tests/e2e/motion.spec.ts
- **Verification:** Full `pnpm test:e2e` → 170 passed, 50 skipped, 0 failed; the four-spec desktop+reduced-motion verification → 39 passed, 4 skipped, 0 failed.
- **Committed in:** a68fe64 (part of task commit)


**Total deviations:** 3 auto-fixed (1 bug, 2 missing-critical test/behaviour adaptations, no rule 3/4 escalations)
**Impact on plan:** All three were required to satisfy the plan's own acceptance criteria (green existing suites, behavioral reduced-motion test, passing full suite) without weakening product behaviour; no scope creep and no committed Phase 7 behaviour was reverted.

## Issues Encountered

- A stale `scripts/serve-static.mjs` server from an earlier run was reused by Playwright (`reuseExistingServer`), serving a pre-change build and producing a misleading "element not found" for the new `data-testid`; killed the stale server, regenerated, and re-ran. Final runs used a fresh server and the current build.
- The first scroll-to-top spy passed `(options, undefined)` to the native `scrollTo`, selecting the two-argument overload and scrolling to NaN; the wrapper now calls the one-argument form when `y` is undefined. This was a test-harness bug, not product behaviour.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 08-03 can apply the main.css token pass, the section-level v-reveal applications, the loading masks and the Social.vue `global.social_go_to` usage; that key already exists in both locales with a matching key set.
- ANIM-02 is complete and marked in REQUIREMENTS.md; ANIM-01/03/04 remain with 08-03 (ANIM-01 is shared with 08-03, so it stays blocked until that plan's SUMMARY exists per the shared-ID gate).
- No blockers; the full suite is green and the dead animation.css scaffold remains deleted.

---

*Phase: 08-motion-design-polish*
*Completed: 2026-12-18*

## Self-Check: PASSED