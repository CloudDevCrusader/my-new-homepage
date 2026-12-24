---
phase: 09
slug: discovery-tour
status: complete
audit_type: retroactive-6-pillar
created: 2026-12-24
baseline: 09-UI-SPEC.md
---

# Phase 09 — UI Review: Discovery Tour

## Score Summary

**Overall: 20/24**

| Pillar | Score | One-line summary |
|--------|-------|------------------|
| Copywriting | 4/4 | EN/DE copy matches the Copywriting Contract verbatim, polite-Sie German, full key parity |
| Visuals | 3/4 | Spotlight/dialog/trigger/toaster match the contract; two transient open-state artifacts found in captures |
| Color | 4/4 | Accent closed list respected; semantic tokens only; opaque `UCard variant="outline"` verified |
| Typography | 3/4 | Dialog type scale exact; toast title, tooltip, and buttons inherit Nuxt UI defaults that deviate from the spec |
| Spacing | 3/4 | Measured geometry is fully compliant (8/16px, clamping, clearance); one off-scale `gap-3` plus a transient collision |
| Experience Design | 3/4 | Complete non-blocking/dismissible/replayable flow with a11y hardening; mobile toast↔dialog overlap on Start |

## Methodology & Evidence

- **Baseline:** `.planning/phases/09-discovery-tour/09-UI-SPEC.md`, `09-CONTEXT.md` (D-01..D-06), `09-01`..`09-04` PLAN/SUMMARY.
- **Implementation inspected:** `app/components/tour/{Overlay,Trigger}.vue`, `app/composables/useDiscoveryTour.ts`, `app/utils/discoveryTour.ts`, `app/layouts/default.vue`, `app/app.vue`, `app/app.config.ts`, `i18n/locales/{en,de}/tour.json`.
- **Static Playwright captures (feasible, performed):** 16 capture runs passed (12 + 4) against the generated static build (`.output/public`, built 2026-12-24, contains the tour code) served by `scripts/serve-static.mjs`. Flag-on state was enabled with the project's own `tests/e2e/flag-helpers.ts` (`enableDiscoveryTourFlag`, `/api/flags` + `_payload.json` interception). Viewports: desktop 1280×800, mobile 375×812. `interaction_capture: false` → static captures only; no implementation files were changed (a temporary capture spec was created, used, and deleted).
- **Captures (ephemeral, `/tmp/phase09-ui-captures/`):** `flag-off-{desktop,mobile}.png`, `flag-on-invite-{desktop,mobile}.png`, `flag-on-tooltip-desktop.png`, `flag-on-dialog-step1-{desktop,mobile}.png`, `flag-on-dialog-step4-{desktop,mobile}.png`, `german-dialog-step2-{desktop,mobile}.png`, `spotlight-open-t0/t100/t500-{desktop,mobile}.png`. Key computed-style and geometry measurements are recorded below so this review is self-contained.
- **Not re-exercised interactively:** keyboard/focus-trap/reduced-motion/print/no-JS behavior was assessed from code and the 09-04 E2E evidence (35 passing project-runs), not by interactive capture.

## Pillar Assessments

### 1. Copywriting — 4/4

- Every Core Contract Element string in `i18n/locales/en/tour.json` and `i18n/locales/de/tour.json` matches `09-UI-SPEC.md` verbatim: `Start tour`/`Tour starten`, `Next step`/`Nächster Schritt`, `Finish tour`/`Tour beenden`, toast title/description, `Dismiss`/`Schließen`, trigger tooltip and `aria-label`, step counter with `{current}`/`{total}`, `Previous step`, `Skip tour`, `Close tour`, `Navigate`/`Close` kbd hints, and both empty-state strings.
- All six step titles/descriptions match the spec table verbatim in both languages; German consistently uses polite **Sie** form (`Wechseln Sie …`, `Buchen Sie …`, `Öffnen Sie …`).
- No guilt/urgency dark-pattern copy; dismissing/skipping is framed as non-destructive, matching the contract. EN/DE key parity is additionally locked by `tests/unit/discoveryTour.test.ts` (09-01).

### 2. Visuals — 3/4

Verified visually in captures and numerically in geometry probes:

- Spotlight: `ring-2 ring-primary rounded-xl`, 8px padding around target, `box-shadow: 0 0 0 9999px rgba(0,0,0,0.62)` inside `fixed inset-0 z-[80] overflow-hidden`. Measured step-1 desktop: nav rect `(382,9,515×44)` → spotlight `(374,1,531×60)` = exactly +8px on all sides.
- Dialog: opaque `UCard variant="outline"` + `shadow-2xl` at `z-[85]`, `w-[min(24rem,calc(100vw-2rem))]` → measured 384px desktop / 343px mobile; all nine `data-testid` contract hooks present.
- Trigger: compact 28×28 subtle neutral square compass button with working bottom tooltip (`sideOffset: 8`, tooltip measured at y=47 below the trigger); grouped with `SettingsThemePicker` at `left-3 top-2.5 z-[60] gap-2`, no navbar overlap (desktop trigger x=105 vs nav x=382; mobile trigger top-left, navbar bottom).
- Toaster: desktop invite toast measured `(16,654,384×130)` on 1280×800 → exactly bottom-left 16px; mobile `(16,562,279×170)` on 375×812 → `bottom-20` clearance above the bottom navbar (y=755) and clear of right FABs. Hero remains the focal point with the toast peripheral and undimmed.
- Tall-target behavior per spec: step 4 (projects) centers the dialog vertically (`y=286` = (800−229)/2 desktop; `y=308` mobile) while the spotlight wraps the tall section.
- **Deviations (findings F1, F2):** a transient invite-toast/dialog overlap on mobile when Start is clicked, and an initial spotlight grow-from-corner artifact. See Findings.

### 3. Color — 4/4

- Accent (`primary`) is used strictly within the closed list: spotlight ring, toast **Start tour** + dialog **Next/Finish** solid CTAs, `UProgress color="primary"`, toast compass icon. Every other control (`TourTrigger`, close `×`, `Dismiss`, `Skip tour`, `Previous step`, empty-state toast) is `color="neutral"`.
- All surfaces bind to semantic tokens only (`bg-default` via `UCard variant="outline"`, `ring-default`, `text-highlighted`/`text-toned`/`text-muted`, `ring-primary`) — no hard-coded theme values in tour components, so all 5 portfolio themes inherit correct mapping.
- Captures confirm the opaque card over the dimmed canvas in the default Dracula theme. Non-Dracula themes (incl. light `catppuccin-latte`) were verified at code level only — see finding F5 (optional extra capture).

### 4. Typography — 3/4

Dialog surfaces match the spec exactly (computed styles):

| Role | Spec | Measured |
|------|------|----------|
| Step counter | 12px / 600 | 12px / 600 ✓ |
| Dialog `<h2>` title | 16px / 600 | 16px / 600 ✓ |
| Description | 14px / 400 | 14px / 400 ✓ |
| Kbd hint labels | 12px / 600 | 12px / 600 ✓ |

Deviations (finding F3): the first-visit **toast title renders 14px / 500** (Nuxt UI default) instead of the spec's Heading role 16px / 600; the **tooltip text renders 12px / 400** instead of Label/Meta 12px / 600; and **all tour buttons render 12px / 500** (Nuxt UI `font-medium` default), introducing a third weight outside the spec's strict 400/600 scale. Heading-level invariants hold: `<h2>` only, no `<h1>`, counter uses `aria-live="polite"` without `role="status"`.

### 5. Spacing — 3/4

- Measured geometry is fully compliant: 8px spotlight padding and tooltip `sideOffset`, 16px target-to-card gap and viewport margins (dialog step 1 desktop `y=69` = nav bottom 53 + 16; mobile dialog `x=16`, bottom clearance ≥16px), 28px trigger, `gap-2` chrome grouping, `bottom-20` mobile toaster clearance, `flex-wrap gap-2` footer with clean EN and DE wrapping (German dialog step 2 mobile: `Tour überspringen` wraps to its own row, no overflow — `scrollWidth === clientWidth` at 375px and 1280px).
- **Deviations (findings F1, F4):** the mobile toast↔dialog transient collision (findings cross-listed) and a `gap-3` (12px) in the desktop kbd-hints row, which is outside the declared spacing set `{4, 8, 16, 24, 32, 48, 64}`. Cosmetic only: redundant `p-4 sm:p-4` on the `UCard` body.

### 6. Experience Design — 3/4

- Flow is complete and spec-compliant in code: non-blocking first-visit invite (`duration: 0`, `progress: false`, `type: 'background'`) shown at most once; versioned `localStorage` persistence (`dismissed`/`completed`) with silent resilient fallback; always-available replay trigger; dynamic 0/1/4–6 step resolution; empty-state notice without dialog/focus trap; Escape/ArrowLeft/ArrowRight/Tab focus trap with toast-safe focus restoration; route-change auto-close; live EN/DE toast locale sync; reduced-motion, print, and no-JS/SSR safety via `ClientOnly` + `print:hidden`; error screens isolated from the invite toast (09-04 Rule-1 fix).
- **Deviation (finding F1):** when Start tour is clicked from the invite toast on mobile, the toast's ~200ms leave transition overlaps the freshly opened dialog (both occupy the bottom region; toast `z-[100]` paints above dialog `z-[85]`). Captured in `spotlight-open-t0-mobile.png`. The spec expects the invite toast to be dismissed *before* the dialog renders.

## Findings

| # | Severity | Pillar | Finding | Evidence | Recommended fix |
|---|----------|--------|---------|----------|-----------------|
| F1 | Minor | Experience / Visuals / Spacing | On mobile, starting the tour from the invite toast shows the closing toast overlapping the opening dialog for ~200ms | `spotlight-open-t0-mobile.png`; `Overlay.vue` removes the toast in the same watcher that opens the dialog | Remove the invite toast and await its teardown (`toast.remove` + `nextTick`) before setting `isOpen`, or render the dialog above the toaster while the tour is active |
| F2 | Minor | Visuals | On tour open, the spotlight transitions from a 0×0 box at the viewport's top-left corner: first frames show full dim without a cutout and a stray ring fragment at the top-left | `spotlight-open-t0-desktop.png` vs `t100`; `spotlightStyle` null-rect fallback + `transition-[top,left,width,height]` | Measure the active target before the first backdrop paint and skip the transition on the first measure |
| F3 | Minor | Typography | Toast title 14px/500 (spec: 16px/600), tooltip 12px/400 (spec: 12px/600), tour buttons 12px/500 (spec scale: 400/600 only) | Computed-style probe in capture run; `Toast.vue`/`Tooltip.vue`/`UButton` defaults | Either pass `ui` overrides (toast title `text-base font-semibold`, tooltip/button `font-semibold`) or amend `09-UI-SPEC.md` to accept Nuxt UI default button/toast styles — **needs_human_review** |
| F4 | Trivial | Spacing | Kbd-hints row uses `gap-3` (12px), outside the declared spacing scale; redundant `p-4 sm:p-4` on `UCard` body | `Overlay.vue` template | Use `gap-2` or `gap-4`; drop the redundant `sm:p-4` |
| F5 | Info | Color | Only the Dracula theme was captured; other themes verified at code level | Capture set | Optional: one `catppuccin-latte` dialog capture for contrast sign-off |

## Top Fixes

1. **Eliminate the mobile invite-toast/dialog overlap on Start** (F1) — dismiss the toast before the dialog mounts.
2. **Resolve the typography contract deviation** (F3) — enforce the spec's type scale via `ui` overrides or explicitly amend the spec to accept Nuxt UI defaults (human decision).
3. **Remove the spotlight grow-from-corner artifact on tour open** (F2) — measure before first paint, no initial transition.
4. **Bring the kbd-hints `gap-3` back onto the spacing scale** (F4).

## needs_human_review

- **F3 (typography):** should the UI-SPEC's strict 3-size/2-weight scale be enforced on Nuxt UI default toast/tooltip/button styles, or should the spec be amended to accept the library defaults (toast title 14/500, buttons 12/500)? Product/brand decision.
- **F2 (spotlight open feel):** whether the 200ms grow-in could be kept deliberately (e.g., as a intentional reveal from the corner) or should be removed — visually it currently reads as an artifact.
- General: brand feel of the peripheral invite toast and dialog visual hierarchy was verified against the spec, not against external brand guidelines.

## Compliance Highlights (verified)

- Flag-off default: zero trigger, zero toast, zero dialog, zero storage mutation on `/en` and `/de` (capture assertions `trigger=0 dialog=0 toasts=0` on both viewports).
- Z-index ladder as specified: chrome 60, route mask 65, backdrop 80, dialog 85, toaster 100.
- Dialog semantics: `role="dialog"`, `aria-modal`, `aria-labelledby`/`aria-describedby`, `<h2>` title, single-`<h1>` and single-`role="status"` invariants preserved.
- Zero new dependencies; no third-party tour libraries (D-03).
