---
phase: 09
slug: discovery-tour
status: complete
audit_type: retroactive-6-pillar
created: 2026-12-24
baseline: 09-UI-SPEC.md
previous_review: "2026-12-24 (20/24, commit df5aa81)"
overall_score: 18/24
---

# Phase 09 — UI Review: Discovery Tour (Re-Audit)

## Score Summary

**Overall: 18/24** (previous: 20/24)

| Pillar | Score | Previous | One-line summary |
|--------|-------|----------|------------------|
| Copywriting | 4/4 | 4/4 | EN/DE copy unchanged and verbatim against the Copywriting Contract; polite-Sie German confirmed in fresh captures |
| Visuals | 2/4 | 3/4 | Tour UI geometry exact, but the new 4-button top-left chrome group collides with the centered navbar at 768px (/de measured); F1/F2 artifacts persist |
| Color | 4/4 | 4/4 | Accent closed list respected; semantic tokens only; new `ui.modal` z-70/75 slots layer cleanly below tour layers |
| Typography | 3/4 | 3/4 | Dialog type scale exact; toast title, tooltip, and button deviations from the spec scale re-measured and unchanged |
| Spacing | 3/4 | 3/4 | Tour-internal geometry fully compliant (8/16px, clamping, no overflow); off-scale `gap-3` persists; chrome↔navbar collision cross-listed |
| Experience Design | 2/4 | 3/4 | Complete flow in code, but mobile toast↔dialog overlap on Start persists (re-captured) and the replay trigger is visually collided with the navbar at tablet widths |

## What Changed Since the Previous Review (df5aa81 → HEAD)

- **`df6cdaa` (02:40, content search):** `LayoutContentSearch` added to the top-left chrome group in `app/layouts/default.vue`; `app/app.config.ts` gained `ui.modal.slots` (`overlay: z-[70]`, `content: z-[75]`).
- **`9d1efa9` (02:46, hashbang scrolling):** no tour-UI impact.
- **`8982e4b` (03:03, command palette):** `CommandPalette` added to the top-left chrome group; palette includes a flag-gated `/tour` command (`disabled` when `flags['discovery-tour']` is false).
- **`2a4b769` (03:21, palette extension):** help commands, page search, navbar toggle — and a **build-breaking `await`** in `app/composables/useContentSearchIndex.ts` (finding F6).
- **Tour code is byte-identical to the 20/24-reviewed state:** `git diff df5aa81 HEAD -- app/components/tour/ app/composables/useDiscoveryTour.ts app/utils/discoveryTour.ts app/app.vue i18n/locales/{en,de}/tour.json` is empty. All tour-component findings (F1–F4) therefore persist by construction and were re-confirmed where captures allowed.

## Methodology & Evidence

- **Baseline:** `09-UI-SPEC.md`, `09-CONTEXT.md` (D-01..D-06), `09-01`..`09-04` PLAN/SUMMARY, previous `09-UI-REVIEW.md` (20/24).
- **Implementation inspected:** `app/components/tour/{Overlay,Trigger}.vue`, `app/composables/useDiscoveryTour.ts`, `app/utils/discoveryTour.ts`, `app/layouts/default.vue`, `app/app.vue`, `app/app.config.ts`, `app/error.vue`, `app/components/layout/{Navbar,ContentSearch,CommandPalette}.vue`, `app/components/settings/ThemePicker.vue`, `i18n/locales/{en,de}/tour.json`, `i18n/locales/messages.ts`.
- **Build provenance caveat (important):** `pnpm generate` at HEAD **fails** — `[builtin:vite-transform] await is only allowed within async functions and at the top levels of modules` at `app/composables/useContentSearchIndex.ts:87:20` (`const { data } = await useAsyncData(` inside the non-async `export function useContentSearchIndex()`), introduced by commit `2a4b769` (finding F6). Fresh captures of the current 4-button chrome group were therefore **not possible without modifying implementation files** (prohibited). Captures ran against the last good static build (`.output/public`, built 2026-12-24 02:51), which contains tour code byte-identical to HEAD plus `LayoutContentSearch`, but **not** `CommandPalette` or the navbar palette toggle. All tour-UI geometry/typography measurements remain valid (tour code unchanged); the extent of F7 on current code is extrapolated and flagged `needs_human_review`.
- **Static Playwright captures (feasible, performed with caveat):** 18/18 temporary capture tests passed (desktop 1280×800 + mobile 375×812) against that build via `scripts/serve-static.mjs`, with flag-on state enabled by the project's own `tests/e2e/flag-helpers.ts` (`enableDiscoveryTourFlag`). A temporary spec (`tests/e2e/zz-ui-audit-capture.spec.ts`) was created, used, and deleted; no implementation files were changed. `interaction_capture: false` → static captures only.
- **Captures (ephemeral, `/tmp/phase09-ui-captures-v2/`):** `flag-off-{desktop,mobile}.png`, `flag-on-invite-{desktop,mobile}.png`, `flag-on-tooltip-desktop.png`, `flag-on-dialog-step1-{desktop,mobile}.png`, `german-dialog-step2-mobile.png`, `dialog-open-t0-{desktop,mobile}.png`, `overlap-768-de-flag-on.png`. Note: same-named desktop/mobile captures collided (mobile project wrote last); all retained images are 375×812 except the 768×800 overlap shot — desktop evidence is the numeric geometry log below, which is self-contained.
- **Not re-exercised interactively:** keyboard/focus-trap/reduced-motion/print/no-JS behavior was assessed from code (tour code unchanged since the 09-04 E2E evidence: 35 passing project-runs), not by interactive capture.

## Key Measurements (fresh, self-contained)

| Measurement | Desktop 1280×800 | Mobile 375×812 |
|---|---|---|
| Invite toast box | `(16, 654, 384×130)` — bottom-left 16px exact | `(16, 562, 279×170)` — `bottom-20` (80px) clearance above bottom navbar (y=755), clear of right FABs |
| Dialog step 1 box | `(448, 69, 384×229)` — 384px wide, y=69 = nav bottom (53) + 16px gap | `(16, 542.5, 343×196.5)` — 343px = `min(24rem, 100vw-2rem)`, x=16 margin |
| Spotlight vs target | nav `(382.4, 9, 515.3×44)` → spotlight `(374.3, 1, 531.3×60)` = exactly +8px all sides | nav `(71, 755, 233×48)` → spotlight `(63, 747, 249×64)` = exactly +8px all sides |
| Replay trigger | `28×28` at `(141.2, 10.5)`; tooltip below at y=47 (`sideOffset: 8`) | `28×28` at `(92, 10.5)` |
| Horizontal overflow | — | `scrollWidth = clientWidth = 375` (EN and DE) |
| Dialog computed styles | counter 12px/600 ✓, h2 16px/600 ✓, description 14px/400 ✓, kbd labels 12px/600 ✓ | same |
| Deviating styles (F3) | toast title 14px/**500** (spec 16/600); tooltip 12px/**400** (spec 12/600); tour buttons 12px/**500** (spec 400/600 scale) | same |
| Kbd hints row gap (F4) | **12px** (`gap-3`) — off the declared {4, 8, 16, 24, 32, 48, 64} scale | hidden (`sm:flex`) |

**Chrome-group vs navbar overlap matrix (flag on, capture build with 3-button group):**

| Viewport | Path | Chrome right edge | Nav left edge | Result |
|----------|------|------------------|---------------|--------|
| 768px | `/en` | 120px | 126.4px | Clear by only 6.4px |
| 768px | `/de` | 120px | **97.8px** | **OVERLAP 22.2px** (`overlap-768-de-flag-on.png`: tour-trigger compass collides with navbar pill left edge/avatar) |
| 1024px | `/en`, `/de` | 120px | 254.4 / 225.8px | Clear |
| 1280px | `/en`, `/de` | 169.2px | 382.4 / 353.8px | Clear |

Current code adds `CommandPalette` (~+36px at <xl widths) and a wider navbar (palette toggle, `2a4b769`) → at 768px the collision worsens to an extrapolated ~30px on `/en` and ~58px on `/de` (**needs_human_review**, blocked from capture by F6).

## Pillar Assessments

### 1. Copywriting — 4/4

- `i18n/locales/en/tour.json` and `de/tour.json` are byte-identical to the 4/4-reviewed state; every Core Contract Element string matches `09-UI-SPEC.md` verbatim (`Start tour`/`Tour starten`, `Next step`, `Finish tour`, toast title/description, `Dismiss`/`Schließen`, trigger tooltip/`aria-label`, step counter with `{current}`/`{total}`, `Previous step`, `Skip tour`, `Close tour`, kbd hints, both empty-state strings).
- All six step titles/descriptions match the spec table verbatim; German consistently uses polite **Sie** form. Fresh German capture (`german-dialog-step2-mobile.png`: `Schritt 2 von 5`, `Farbdesigns`, `Tour überspringen`, `Vorheriger Schritt`, `Nächster Schritt`) renders correctly with clean wrapping at 375px.
- The new command-palette `/tour` command uses its own `command_palette.*` i18n keys (outside the tour namespace) and is flag-gated — no Copywriting Contract impact.

### 2. Visuals — 2/4

Tour UI itself verified exact in fresh captures (spotlight +8px on all sides both viewports, opaque `UCard variant="outline"` 384px/343px, 28×28 trigger, tooltip `sideOffset: 8`, bottom-left toast with mobile clearance). Deviations:

- **F7 (new, major):** the top-left chrome group now overlaps the centered navbar at 768px on `/de` — measured 22.2px overlap in the capture build, visible in `overlap-768-de-flag-on.png` (tour-trigger compass drawn over the navbar pill's left edge/avatar; chrome z-60 paints above navbar z-50). The current 4-button group and wider navbar make it worse (extrapolated). This violates the UI-SPEC Fixed Chrome Placement non-overlap guarantee at 768px; 1024/1280 remain clear in the capture build.
- **F1 (persisting):** `dialog-open-t0-mobile.png` re-confirms the invite toast (z-100) overlapping the freshly opened dialog (z-85) for ~200ms when Start is clicked on mobile.
- **F2 (persisting, code-identical):** spotlight null-rect 0×0 top-left fallback plus `transition-[top,left,width,height] duration-200` produces the grow-from-corner artifact on open.

### 3. Color — 4/4

- Accent (`primary`) remains strictly within the closed list (spotlight ring, Start tour / Next / Finish solid CTAs, `UProgress color="primary"`, toast compass icon); all other tour controls are `color="neutral"`. Surfaces bind semantic tokens only — no hard-coded theme values.
- The new `ui.modal.slots` (`overlay: z-[70]`, `content: z-[75]`) layers the command-palette modal **below** the tour backdrop (80) and dialog (85) and **above** the route mask (65) — consistent with the z-index ladder, no tour-layer conflict introduced (the palette's `/tour` command closes the palette as the tour opens).
- Captures confirm the opaque card over the dimmed canvas in Dracula. Non-Dracula themes (incl. light `catppuccin-latte`) remain code-verified only (F5, info).

### 4. Typography — 3/4

Dialog surfaces match the spec exactly (re-measured): counter 12px/600, `<h2>` 16px/600, description 14px/400, kbd hint labels 12px/600. Deviations (F3) re-measured unchanged: first-visit **toast title 14px/500** (spec Heading role 16px/600), **tooltip 12px/400** (spec Label/Meta 12px/600), **all tour buttons 12px/500** (Nuxt UI `font-medium` default — a third weight outside the spec's strict 400/600 scale). Heading-level invariants hold: `<h2>` only, no `<h1>`; counter uses `aria-live="polite"` without `role="status"`.

### 5. Spacing — 3/4

- Tour-internal geometry fully compliant: 8px spotlight padding and tooltip offset, 16px target-to-card gap and viewport margins, 28px trigger, `gap-2` chrome grouping, `bottom-20` mobile toaster clearance, `flex-wrap gap-2` footer with clean EN and DE wrapping, zero horizontal overflow at 375px in both languages.
- **F4 (persisting, re-measured):** kbd-hints row uses `gap-3` (**12px**), outside the declared spacing set; redundant `p-4 sm:p-4` on the `UCard` body.
- **F7 cross-listed:** the chrome-group↔navbar collision at 768px is a layout-composition spacing failure of the spec's non-overlap guarantee (caused by the shared chrome group, not tour-internal spacing).

### 6. Experience Design — 2/4

- Flow complete and spec-compliant in code: non-blocking first-visit invite (`duration: 0`, `progress: false`, `type: 'background'`) shown at most once; versioned `localStorage` persistence with silent resilient fallback; always-available replay trigger; dynamic 0/1/4–6 step resolution; empty-state notice without dialog/focus trap; Escape/ArrowLeft/ArrowRight/Tab focus trap with toast-safe focus restoration; route-change auto-close; live EN/DE toast locale sync; reduced-motion, print, and no-JS/SSR safety via `ClientOnly` + `print:hidden`; error screens isolated from the invite toast (`error.vue` removes `TOUR_INVITE_TOAST_ID`).
- **F1 (persisting):** mobile Start-from-toast overlaps the closing toast with the opening dialog (re-captured in `dialog-open-t0-mobile.png`).
- **F7 (new):** at tablet widths the replay trigger — the tour's always-available entry point per D-02 — is visually collided with the navbar (measured on `/de` at 768px), degrading usability and obscuring the navbar avatar.
- **Positive (new):** the command palette adds a flag-gated `/tour` command entry point, reinforcing the D-02 replay goal; its modal layers sit cleanly below the tour dialog.

## Findings

| # | Severity | Pillar | Finding | Evidence | Recommended fix |
|---|----------|--------|---------|----------|-----------------|
| F6 | Blocker (build) | Verification (cross-phase) | HEAD does not build: `await useAsyncData(` inside non-async `useContentSearchIndex()` at `app/composables/useContentSearchIndex.ts:87` (introduced in `2a4b769`); breaks `nuxt generate`/`build`/`dev` and prevents capturing the current 4-button chrome group | `pnpm generate` error output; `git show 2a4b769` | Make `useContentSearchIndex()` async (or move the `await useAsyncData` into an async context), then re-run breakpoint captures/E2E. Not a phase-09 tour-code defect, but it blocks verification of the new layout |
| F7 | Major | Visuals / Experience / Spacing | Top-left chrome group overlaps the centered navbar at 768px on `/de` (measured 22.2px in capture build; current 4-button group + wider navbar extrapolated worse: ~30px `/en`, ~58px `/de`); violates UI-SPEC non-overlap guarantee | `overlap-768-de-flag-on.png`; overlap matrix measurements above | Collapse/hide `LayoutContentSearch` + `CommandPalette` triggers below `md`/`lg`, relocate `TourTrigger` into the navbar, or otherwise guarantee chrome-right ≤ nav-left at 768px on `/de`; re-add breakpoint non-overlap E2E coverage (last run predates the content-search/palette commits) — **needs_human_review** for current-build extent |
| F1 | Minor | Experience / Visuals | On mobile, starting the tour from the invite toast shows the closing toast overlapping the opening dialog for ~200ms | `dialog-open-t0-mobile.png` (fresh); `Overlay.vue` removes the toast in the same handler that opens the dialog | Remove the invite toast and await its teardown (`toast.remove` + `nextTick`) before setting `isOpen`, or render the dialog above the toaster while the tour is active |
| F2 | Minor | Visuals | On tour open, the spotlight transitions from a 0×0 box at the viewport's top-left corner: first frames show full dim without a cutout and a stray ring fragment | `spotlightStyle` null-rect fallback + `transition-[top,left,width,height]` (code-identical to previous review) | Measure the active target before the first backdrop paint and skip the transition on the first measure |
| F3 | Minor | Typography | Toast title 14px/500 (spec: 16px/600), tooltip 12px/400 (spec: 12px/600), tour buttons 12px/500 (spec scale: 400/600 only) — re-measured unchanged | Fresh computed-style probe | Either pass `ui` overrides (toast title `text-base font-semibold`, tooltip/button `font-semibold`) or amend `09-UI-SPEC.md` to accept Nuxt UI default button/toast styles — **needs_human_review** |
| F4 | Trivial | Spacing | Kbd-hints row uses `gap-3` (12px, re-measured), outside the declared spacing scale; redundant `p-4 sm:p-4` on the `UCard` body | `Overlay.vue` template; computed gap probe | Use `gap-2` or `gap-4`; drop the redundant `sm:p-4` |
| F5 | Info | Color | Only the Dracula theme was captured; other themes verified at code level | Capture set | Optional: one `catppuccin-latte` dialog capture for contrast sign-off (after F6 is fixed) |

## Top Fixes

1. **Fix the HEAD build breakage (F6)** — `useContentSearchIndex.ts:87` `await` in a non-async function; without this, no fresh build or visual verification of the new chrome layout is possible.
2. **Resolve the 768px chrome-group/navbar collision (F7)** — the tour trigger and sibling chrome controls overlap the centered navbar on `/de` (and extrapolated `/en`) at tablet width; restore the UI-SPEC non-overlap guarantee and re-run breakpoint E2E.
3. **Eliminate the mobile invite-toast/dialog overlap on Start (F1)** — dismiss the toast before the dialog mounts.
4. **Resolve the typography contract deviation (F3)** — enforce the spec's type scale via `ui` overrides or explicitly amend the spec (human decision).
5. **Remove the spotlight grow-from-corner artifact (F2)** and **bring the kbd-hints `gap-3` back onto the spacing scale (F4)**.

## needs_human_review

- **F7 (chrome↔navbar collision extent on current code):** the 4-button chrome group and the navbar palette toggle could not be captured (HEAD build broken, F6). The 768px `/de` overlap is measured on the 3-button capture build; `/en` and the current severity are extrapolated (+~36px for the CommandPalette button, wider navbar from `2a4b769`). Confirm visually at 768px on `/en` and `/de` after F6 is fixed.
- **F3 (typography):** should the UI-SPEC's strict 3-size/2-weight scale be enforced on Nuxt UI default toast/tooltip/button styles, or should the spec be amended to accept the library defaults (toast title 14/500, buttons 12/500)? Product/brand decision.
- **F2 (spotlight open feel):** whether the 200ms grow-in could be kept deliberately or should be removed — visually it currently reads as an artifact.
- General: brand feel of the peripheral invite toast and dialog visual hierarchy was verified against the spec, not against external brand guidelines.

## Compliance Highlights (verified)

- Flag-off default: zero tour trigger, toast, dialog, or storage mutation on `/en` and `/de` (re-verified in fresh captures; `content-search-trigger` present, `command-palette-trigger` absent in the capture build — present in current code).
- Z-index ladder as specified, extended cleanly: chrome 60, route mask 65, **modal overlay 70 / content 75 (new)**, tour backdrop 80, dialog 85, toaster 100.
- Dialog semantics: `role="dialog"`, `aria-modal`, `aria-labelledby`/`aria-describedby`, `<h2>` title, single-`<h1>` and single-`role="status"` invariants preserved (tour code unchanged).
- Zero new dependencies from phase 09 (D-03). Note: the working tree carries unrelated uncommitted changes (assistant/comark/`package.json`/`nuxt.config.ts`/`main.css` shiki edits) — left untouched by this audit.
- `error.vue` invite-toast isolation on 404 screens intact.
