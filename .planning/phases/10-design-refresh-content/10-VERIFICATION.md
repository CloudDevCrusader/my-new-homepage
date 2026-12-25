---
phase: 10-design-refresh-content
verified: 2026-12-26T00:25:00Z
verified_at: 2026-12-26T00:25:00Z
status: human_needed
score: 12/15 must-haves verified
behavior_unverified: 3
overrides_applied: 0
deferred:
  - truth: "New homepage sections (e.g. stats, timeline, testimonials), alternative visual variants/themes and richer components (cards, galleries, case-study layouts) render from imported data with EN/DE parity"
    addressed_in: "Future Phase 10 follow-up discuss-phase (DSGN-03 deferred)"
    evidence: "10-CONTEXT.md Deferred Ideas: 'New homepage sections (stats, timeline, testimonials) — not discussed in this session; can be revisited in a future discuss-phase for Phase 10'. 10-04-PLAN.md confirms no implementation tasks for DSGN-03 in this wave."
  - truth: "Open findings from earlier UI reviews (04-UI-REVIEW.md, 08-UI-REVIEW.md) outside the 09-UI-REVIEW items targeted by Phase 10 plans"
    addressed_in: "Phase 5.1 (04-UI-REVIEW blockers) / future design polish pass"
    evidence: "Phase 10 plans 10-01..10-03 specifically scope the 09-UI-REVIEW findings (F6 build fix, F7 768px /de collision, mobile toast→dialog overlap, F3 typography scale, F4 gap-3) plus CommandPalette redesign (D-08). Remaining historical items in 04/08-UI-REVIEW are outside the 4 committed plans (e.g. Home.vue no longer has dead bg-grid classes)."
behavior_unverified_items:
  - truth: "AnimatedBackground.vue applies the intended --theme-aurora-1 token for neo, light, and dark at runtime (DSGN-04)"
    test: "Switch ThemePicker to 'Light' (html[data-theme='light']) and inspect the background aurora blobs in DevTools computed styles."
    expected: "Blue aurora (rgb(37 99 235 / 0.2)) should render, NOT Catppuccin Latte purple (rgb(136 57 239 / 0.2))."
    why_human: "CSS cascade defect observed in app/components/layout/AnimatedBackground.vue lines 63-83: html[data-theme='light'] precedes html.light, html[data-theme='catppuccin-latte'] with equal specificity (0,1,1), so html.light wins at runtime when colorMode='light'. Unit test uses regex extraction and misses cascade order."
  - truth: "No mobile toast↔dialog overlap on tour Start; teardown awaited before dialog mount (DSGN-01, D-05)"
    test: "On a 375×812 mobile viewport with discovery-tour flag enabled, load /en (fresh localStorage), tap 'Start tour' on the bottom-left invite toast, and observe the transition into the tour dialog."
    expected: "The invite toast is fully removed with zero lingering frame or z-index overlap behind the tour dialog."
    why_human: "Overlay.vue properly sequences toast.remove(TOUR_INVITE_TOAST_ID), await nextTick(), startTour(), but tests/e2e/discovery-tour.spec.ts only asserts tour-dialog becomes visible — it does not assert toast removal or non-overlap during the transition."
  - truth: "Computed typography matches UI-SPEC scale: toast title 16px/600, tooltip 12px/600, buttons 400 weight (DSGN-01, D-09)"
    test: "Inspect computed font-size and font-weight in browser DevTools for a rendered UToast title, UTooltip content, and UButton label across /en and /de."
    expected: "Toast title 16px/600, tooltip 12px/600, button base 400 weight (override of default 500)."
    why_human: "app/app.config.ts applies the verified Nuxt UI v4 slot overrides (ui.toast.slots.title, ui.tooltip.slots.content, ui.button.slots.base), but no automated computed-style E2E assertion exists (flagged as Wave 0 task 10-01-04 in 10-VALIDATION.md)."
human_verification:
  - test: "Visual inspection of neo, light, and dark theme variants + WCAG AA contrast spot-check (DSGN-04, 10-VALIDATION.md manual check)"
    expected: "All 8 themes in ThemePicker render cleanly with legible text, proper focus rings, and distinct aurora backgrounds. Note the two warnings below: (1) light theme aurora currently inherits catppuccin-latte purple due to CSS cascade order in AnimatedBackground.vue; (2) neo/dark --ui-text-dimmed vs --ui-bg contrast is 3.75:1 and 4.24:1 (< 4.5:1)."
    why_human: "Visual aesthetics, real-time aurora rendering, and final WCAG AA contrast sign-off (no automated contrast checker configured per 10-VALIDATION.md)."
  - test: "Visual check of 768px /de chrome↔navbar spacing with discovery-tour flag enabled and disabled"
    expected: "Top-left chrome group (ThemePicker + optional TourTrigger; ContentSearch and CommandPalette hidden below lg) clears the centered German navbar with no overlap."
    why_human: "Automated E2E asserts bounding-box non-overlap for tour-trigger/theme-picker vs navbar, but human confirmation verifies visual balance and spacing aesthetics."
  - test: "Mobile toast→dialog Start transition on /en and /de (375×812, discovery-tour flag enabled)"
    expected: "Tapping 'Start tour' / 'Tour starten' removes the invite toast before the tour dialog appears, with no flash or overlapping z-layer."
    why_human: "Timing/animation transition on mobile cannot be fully proven by the current E2E assertion (checks dialog visibility only)."
  - test: "Visual review of redesigned CommandPalette.vue (Cmd/Ctrl+K) and CV/print spacing (/en/cv, /de/cv)"
    expected: "Grouped sections (actions, themes, languages, pages), Kbd hints, active checkmarks, and light/dark/neo contrast look refined; computed toast/tooltip/button typography matches spec; /en/cv and /de/cv spacing after gap-3→gap-2/gap-4 cleanup looks balanced on screen and print."
    why_human: "Visual quality, perceived hierarchy, print aesthetics, and computed-style spot-check require human sign-off."
  - test: "UI-SPEC backstop states (loading/error/partial/overflow on UButton, UCard, UEmpty, UPopover, UInput)"
    expected: "Backstop statements carried in plan frontmatter (13 total across 10-01..10-04) behave gracefully if triggered in production."
    why_human: "Marked verification: backstop in 10-UI-SPEC.md and plan must_haves; presence+wiring alone cannot verify unexercised edge states."
---

# Phase 10: Design Refresh & Content Verification Report

**Phase Goal:** Raise the visual quality of every existing surface (home/hero, section lists, detail pages, CV/print, navigation/footer/command palette) based on the latest UI reviews, adjust content via the Notion source and i18n overrides, and add new designs: new homepage sections, alternative visual variants/themes and richer components.
**Verified:** 2026-12-26T00:25:00Z
**Status:** `human_needed`
**Re-verification:** No — initial verification

> **Tooling note:** `gsd-tools.cjs` was not present at any known config path in this environment, so `covered_files` / `covered_digest` fingerprint fields were omitted rather than hand-written.

## Verified Build & Test Baseline (HEAD `e5f673b`)

Post-wave suite results reported on `HEAD` (`e5f673b`, Node `v24.24.0`):
- `pnpm typecheck`: PASS (0 errors)
- `pnpm lint`: PASS (0 errors)
- `pnpm test` (Vitest): PASS (36/36 files, 260/260 tests, 1.06s)
- `pnpm generate`: PASS (9.66s, 128 prerendered routes)
- `pnpm test:e2e` (Playwright): PASS (336 passed, 118 skipped, 0 failed, 1.5m)

Independent targeted spot-checks executed during verification:
- `pnpm vitest run tests/unit/themes.test.ts` — PASS (6/6 tests, 73ms)
- `pnpm vitest run tests/importer/pii.test.ts` — PASS (6/6 tests, 173ms, corpus 33.42 KB)
- `pnpm vitest run tests/importer/overrides.test.ts` — PASS (4/4 tests, 152ms)
- `pnpm vitest run tests/unit/errorHandling.test.ts` — PASS (11/11 tests, 64ms)

## Goal Achievement

### Observable Truths

| # | Truth | Source | Status | Evidence |
| --- | --- | --- | --- | --- |
| 1 | `pnpm generate` exits 0 after `useContentSearchIndex` async fix (DSGN-01, D-05) | 10-01 | ✓ VERIFIED | `app/composables/useContentSearchIndex.ts:82` exports `async function useContentSearchIndex()`; both callers (`CommandPalette.vue:15`, `ContentSearch.vue:18`) `await` it. Post-wave `pnpm generate` PASS (128 routes). |
| 2 | `neo`, `light`, `dark` variants registered in `ThemeId` + `PORTFOLIO_THEMES`; `DEFAULT_THEME_ID` stays `'dracula'` opt-in (DSGN-04, D-01..D-03) | 10-01 | ✓ VERIFIED | `app/utils/themes.ts` defines all 8 `ThemeId` entries, `DEFAULT_THEME_ID = 'dracula'`. `ThemePicker.vue` renders all via `v-for="theme in themes"`. |
| 3 | `main.css` has `@theme static` ramps + `html[data-theme='neo'\|'light'\|'dark']` blocks with `--bg-card`/`--font-muted`/`--font-placeholder` WCAG AA >= 4.5:1 | 10-01 | ✓ VERIFIED | `app/assets/style/main.css` defines ramps and semantic blocks; `themes.test.ts` 6/6 pass. Contrast ratios vs `--bg-card`: `neo` 5.71/9.85, `light` 4.76/7.58, `dark` 6.96/12.02. *(Warning: `--ui-text-dimmed` vs `--ui-bg` is 3.75:1 on `neo` and 4.24:1 on `dark`.)* |
| 4 | `AnimatedBackground.vue` has `--theme-aurora-1` for `neo`, `light`, and `dark` (DSGN-04) | 10-01 | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | All 3 blocks exist with unique `--theme-aurora-1` values (`themes.test.ts` 6/6 pass), **but** `html[data-theme="light"]` (line 63) precedes `html.light, html[data-theme="catppuccin-latte"]` (line 77) with equal specificity `(0,1,1)` — at runtime `html.light` wins and renders purple instead of blue. |
| 5 | `global.themes.{neo,light,dark}` i18n keys present in `en` + `de` (D-07) | 10-01 | ✓ VERIFIED | Both `i18n/locales/en/global.json` (`Neo`, `Light`, `Dark`) and `de/global.json` (`Neo`, `Hell`, `Dunkel`) define matching keys. |
| 6 | `tests/unit/themes.test.ts` expects 8 themes including `neo`, `light`, `dark` | 10-01 | ✓ VERIFIED | `tests/unit/themes.test.ts:44-53` asserts all 8 theme IDs and primaries; passes 6/6. |
| 7 | No chrome↔navbar overlap at 768px on `/de` (DSGN-01, D-05) | 10-02 | ✓ VERIFIED | `app/layouts/default.vue:17` wraps `LayoutContentSearch` and `LayoutCommandPalette` in `hidden lg:flex items-center gap-2` (`print:hidden` preserved on parent). `tests/e2e/discovery-tour.spec.ts:203-235` asserts non-overlap of `tour-trigger` and `theme-picker-trigger` vs `nav[aria-label="Primary"]` at 768/1024/1280px on `/en` and `/de`; post-wave E2E suite PASS (0 failed). |
| 8 | No mobile toast↔dialog overlap on tour Start; teardown awaited before dialog mount (DSGN-01, D-05) | 10-02 | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | `app/components/tour/Overlay.vue:85-92` calls `toast.remove(TOUR_INVITE_TOAST_ID)`, `await nextTick()`, then `startTour()`. However, `tests/e2e/discovery-tour.spec.ts:99-105` asserts `tour-dialog` is visible after Start click and does not explicitly assert toast absence or non-overlap during transition. |
| 9 | No `gap-3` or arbitrary `[Npx]` spacing in `app/`; spacing on `{4,8,16,24,32,48,64}` scale (DSGN-01, D-09) | 10-03 | ✓ VERIFIED | `grep -rn "gap-3" app/` returns **0 matches**. `grep -rnE "\[[0-9.]+(px\|rem\|em)\]" app/` returns only 5 non-spacing values (2 backdrop blurs, 1 hairline active indicator, 1 `0.85em` inline code font, 1 geometric timeline dot centering offset `-1.875rem`). |
| 10 | Toast title 16px/600, tooltip 12px/600, buttons 400 weight (DSGN-01, D-09) | 10-03 | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | `app/app.config.ts:34-63` configures `ui.toast.slots.title` (`text-base font-semibold text-highlighted`), `ui.tooltip.slots.content` (`font-semibold`), and `ui.button.slots.base` (`cursor-pointer font-normal`). No automated computed-style E2E assertion verifies rendered CSS (noted as Wave 0 task 10-01-04 in `10-VALIDATION.md`). |
| 11 | Command palette includes `/tour`, help, page search, theme & language switchers with styled visual pass (DSGN-01, D-08) | 10-03 | ✓ VERIFIED | `app/components/layout/CommandPalette.vue` implements grouped `actions` (`/help`, `/?`, `/tour`), `themes` (all 8), `languages` (EN/DE), and Fuse.js `pages` search with semantic tokens, `UKbd` hints, active states, and `closePalette()` + `nextTick(() => startTour())` sequencing. `tests/e2e/command-palette.spec.ts` passes in post-wave E2E run. |
| 12 | Content flows through Notion re-import + i18n overrides, no hand-authored MDC (DSGN-02, D-10, D-13) | 10-04 | ✓ VERIFIED | Zero commits modified `content/{en,de}/` or `importer/run.ts` during Phase 10; `global.entries_empty_body` is wired to `<UEmpty :description>` in `app/components/project/ImportedList.vue` and `app/components/experience/Timeline.vue`. |
| 13 | EN/DE i18n parity completed (DSGN-02, D-07, D-11) | 10-04 | ✓ VERIFIED | Direct key-parity check across all 7 JSON files (`contact`: 33, `cv`: 12, `global`: 100, `legal`: 63, `navigation`: 9, `tour`: 28, `writing`: 14) yields **259/259 keys matched, 0 mismatches, 0 empty strings**. *(Note: `10-04-SUMMARY.md` contains an arithmetic typo stating `279/279`.)* |
| 14 | PII re-review passes; phone off by default; allowlist covers contact content (DSGN-02, D-12) | 10-04 | ✓ VERIFIED | `importer/contact-allowlist.json` allows only `email` and `linkedin` (no phone entry). `tests/importer/pii.test.ts` passes 6/6. `grep -rn "tel:" content/ public/llms*.txt` returns 0 matches. |
| 15 | Strict DE override loader remains intact (DSGN-02, T-10-05) | 10-04 | ✓ VERIFIED | `importer/overrides/de/{education/education.md,profile/profile.md}` preserved; `tests/importer/overrides.test.ts` passes 4/4 (rejects unknown types and missing EN IDs). |

**Score:** 12/15 must-haves verified (3 present, behavior-unverified)

### Deferred Items

| # | Item | Addressed In | Evidence |
| --- | --- | --- | --- |
| 1 | `DSGN-03`: New homepage sections (stats, timeline, testimonials) and richer components | Future Phase 10 follow-up discuss-phase | Explicitly deferred in `10-CONTEXT.md` (Deferred Ideas) and `10-04-PLAN.md` (`git log d042b16..HEAD` confirms `Home.vue`, `content/en/1.index.md`, `content/de/1.index.md` untouched). |
| 2 | Historical findings in `04-UI-REVIEW.md` / `08-UI-REVIEW.md` not in Plans 10-01..10-04 | Phase 5.1 / future design polish | Phase 10 plans specifically scoped 09-UI-REVIEW findings (F6, F7, toast↔dialog, F3, F4) + CommandPalette redesign. |

### Required Artifacts

| Artifact | Expected | Status | Details |
| --- | --- | --- | --- |
| `app/composables/useContentSearchIndex.ts` | `export async function` | ✓ VERIFIED | Line 82 exports `async function useContentSearchIndex()` |
| `app/utils/themes.ts` | 8 themes incl. `neo`, `light`, `dark`; default `'dracula'` | ✓ VERIFIED | 8 entries in `PORTFOLIO_THEMES`, `DEFAULT_THEME_ID = 'dracula'` |
| `app/assets/style/main.css` | `@theme static` ramps + `[data-theme]` blocks; no off-scale `0.75rem` | ✓ VERIFIED | All 8 theme blocks present; `--bg-card`/`--font-muted`/`--font-placeholder` pass AA |
| `app/components/layout/AnimatedBackground.vue` | `--theme-aurora-1` for `neo`, `light`, `dark` | ⚠️ WARNING | All blocks exist, but `html[data-theme="light"]` precedes `html.light` (cascade bug) |
| `app/components/settings/ThemePicker.vue` | Auto-renders all themes via `v-for` | ✓ VERIFIED | Lines 43-76 iterate `themes` from `usePortfolioTheme()` |
| `app/layouts/default.vue` | Collapses search + palette triggers below `lg` | ✓ VERIFIED | Line 17 uses `hidden lg:flex items-center gap-2` inside `print:hidden` |
| `app/components/tour/Overlay.vue` | Sequences `toast.remove` → `await nextTick()` → `startTour()` | ✓ VERIFIED | Lines 85-92 |
| `app/app.config.ts` | Nuxt UI v4 slot overrides for toast/tooltip/button typography | ✓ VERIFIED | `ui.toast.slots.title`, `ui.tooltip.slots.content`, `ui.button.slots.base` |
| `app/components/layout/CommandPalette.vue` | Redesigned grouped palette + `await useContentSearchIndex()` | ✓ VERIFIED | 382 lines, grouped commands, semantic tokens, `await` fixed at line 15 |
| `app/components/layout/ContentSearch.vue` | `await useContentSearchIndex()` caller fix | ✓ VERIFIED | Line 18 awaits composable |
| `app/components/project/ImportedList.vue` | Wires `global.entries_empty_body` to `<UEmpty>` | ✓ VERIFIED | Line 206 passes `:description="t('global.entries_empty_body')"` |
| `app/components/experience/Timeline.vue` | Wires `global.entries_empty_body` to `<UEmpty>` | ✓ VERIFIED | Line 51 passes `:description="t('global.entries_empty_body')"` |
| `app/plugins/error-handler.client.ts` | Aligns `FALLBACK_COPY.default_message` | ✓ VERIFIED | Line 7: `'Reload the page or contact us by email.'` |
| `i18n/locales/{en,de}/global.json` | Theme labels + copywriting contract parity | ✓ VERIFIED | 100/100 keys each; 259/259 across all 7 locale files |
| `importer/contact-allowlist.json` | Email + LinkedIn only; phone absent | ✓ VERIFIED | Verified 2 entries (`email`, `linkedin`), no phone |
| `tests/unit/themes.test.ts` | Expects 8 themes + contrast + aurora tokens | ✓ VERIFIED | 6/6 passing |
| `tests/importer/pii.test.ts` | Phone off by default + allowlist scan | ✓ VERIFIED | 6/6 passing |
| `tests/importer/overrides.test.ts` | Strict MD override loader | ✓ VERIFIED | 4/4 passing |

### Key Link Verification

| From | To | Via | Status | Details |
| --- | --- | --- | --- | --- |
| `app/utils/themes.ts` | `app/components/settings/ThemePicker.vue` | `v-for="theme in themes"` | ✓ WIRED | Auto-renders all 8 themes |
| `app/utils/themes.ts` | `app/assets/style/main.css` | `html[data-theme="..."]` blocks | ✓ WIRED | `html[data-theme="light"]` properly follows `html.light` in `main.css` |
| `app/components/layout/AnimatedBackground.vue` | `app/utils/themes.ts` | `html[data-theme="..."]` aurora vars | ⚠️ PARTIAL | Token defined for `light`, but overridden by later `html.light` rule |
| `app/composables/useContentSearchIndex.ts` | `CommandPalette.vue` & `ContentSearch.vue` | `await useContentSearchIndex()` | ✓ WIRED | Both callers await the async composable |
| `app/layouts/default.vue` | `app/components/layout/Navbar.vue` | `hidden lg:flex` breakpoint collapse | ✓ WIRED | Prevents 768px `/de` chrome↔navbar collision |
| `app/components/tour/Overlay.vue` | `useToast` / `startTour()` | `toast.remove` → `await nextTick()` → `startTour()` | ✓ WIRED | Sequenced teardown on invite Start |
| `app/app.config.ts` | Nuxt UI v4 `UToast`/`UTooltip`/`UButton` | Slot overrides | ✓ WIRED | Verified keys match `.nuxt/ui/*.ts` |
| `i18n/locales/{en,de}/global.json` | `ImportedList.vue` & `Timeline.vue` | `t('global.entries_empty_body')` | ✓ WIRED | Rendered in `<UEmpty :description>` |
| `importer/contact-allowlist.json` | `tests/importer/pii.test.ts` | Allowlist check | ✓ WIRED | 6/6 pass, phone absent |

### Data-Flow Trace (Level 4)

All modified dynamic surfaces trace to real sources:
- `ThemePicker.vue` → `usePortfolioTheme()` → `PORTFOLIO_THEMES` + `localStorage` persistence + `colorMode` + `data-theme`.
- `CommandPalette.vue` & `ContentSearch.vue` → `await useContentSearchIndex()` → Nuxt Content `queryCollectionNavigation` / `queryCollectionSearchSections` with DE→EN fallback → Fuse.js search index.
- `ImportedList.vue` & `Timeline.vue` → `queryImportedProjects` / `queryImportedList` → `content/{en,de}/` generated from `notion-export/`.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| --- | --- | --- | --- |
| Theme registry, i18n parity, contrast, aurora tokens | `pnpm vitest run tests/unit/themes.test.ts` | 6/6 passed (73ms) | ✓ PASS |
| PII scanner & phone-off-by-default | `pnpm vitest run tests/importer/pii.test.ts` | 6/6 passed (173ms) | ✓ PASS |
| Strict DE override loader | `pnpm vitest run tests/importer/overrides.test.ts` | 4/4 passed (152ms) | ✓ PASS |
| Error handling & i18n parity | `pnpm vitest run tests/unit/errorHandling.test.ts` | 11/11 passed (64ms) | ✓ PASS |
| No `gap-3` in `app/` | `grep -rn "gap-3" app/` | 0 matches | ✓ PASS |
| No `tel:` links in generated content | `grep -rn "tel:" content/ public/llms*.txt` | 0 matches | ✓ PASS |
| EN/DE key parity across all 7 locale JSON files | Node flatten & compare | 259/259, 0 mismatches, 0 empties | ✓ PASS |
| `AnimatedBackground.vue` cascade order (`light` vs `html.light`) | Node index check | `lightIdx: 1806`, `htmlLightIdx: 2188` (`bugPresent: true`) | ⚠️ WARN |
| Contrast ratio check on `--ui-text-dimmed` vs `--ui-bg` | Node luminance calc | `neo`: 3.75:1, `dark`: 4.24:1, `light`: 4.76:1 | ⚠️ WARN |

### Requirements Coverage

| Requirement | Source Plan | Status | Evidence |
| --- | --- | --- | --- |
| `DSGN-01` | 10-01, 10-02, 10-03 | ⚠️ NEEDS HUMAN | Build fix (`useContentSearchIndex`), 768px `/de` collision fix, mobile toast→dialog sequencing, `gap-3` removal, typography slot overrides, and `CommandPalette` redesign all implemented and green in CI/E2E. Visual sign-off, computed-style check, and transition check pending human review. |
| `DSGN-02` | 10-04 | ✓ SATISFIED | Deterministic Notion re-import (no hand-authored MDC), EN/DE copywriting contract aligned (259/259 keys matched), `global.entries_empty_body` wired to `<UEmpty>`, PII re-review passing (6/6, phone off by default), strict MD DE overrides intact (4/4). |
| `DSGN-03` | 10-04 (deferred) | ℹ️ DEFERRED | Explicitly deferred in `10-CONTEXT.md` and `10-04-PLAN.md` (no new homepage sections stats/timeline/testimonials added in this wave). |
| `DSGN-04` | 10-01 | ⚠️ NEEDS HUMAN | `neo`, `light`, `dark` themes added end-to-end with `dracula` default unchanged; `themes.test.ts` 6/6 pass. Needs human visual/contrast review plus fix for `AnimatedBackground.vue` cascade bug (`light` aurora) and `--ui-text-dimmed` contrast on `neo`/`dark`. |

### Anti-Patterns & Warnings Found

| File | Line | Pattern | Severity | Impact |
| --- | --- | --- | --- | --- |
| `app/components/layout/AnimatedBackground.vue` | 63-83 | `html[data-theme="light"]` declared before `html.light, html[data-theme="catppuccin-latte"]` (equal specificity `0,1,1`) | ⚠️ Warning | Selecting the `light` theme renders `catppuccin-latte` purple aurora (`rgb(136 57 239 / 0.2)`) instead of `light` blue aurora (`rgb(37 99 235 / 0.2)`). Move `html[data-theme="light"]` (and `neo`/`dark`) below `html.light` to match `main.css`. |
| `app/assets/style/main.css` | 269, 355 | `--ui-text-dimmed: #64748b` on `neo` (`#0f172a` = 3.75:1) and `dark` (`#020617` = 4.24:1) | ⚠️ Warning | Below WCAG AA 4.5:1 for normal text if any component uses `text-dimmed` on `--ui-bg` (note: `--font-muted`/`--font-placeholder` vs `--bg-card` pass >= 4.5:1). |
| `tests/e2e/discovery-tour.spec.ts` | 99-105 | Start-from-toast test does not assert toast teardown/non-overlap | ℹ️ Info | Verifies `tour-dialog` becomes visible after clicking Start, not that the invite toast is absent/cleared before mount. |
| `10-04-SUMMARY.md` | 67 | Arithmetic typo: claims `279/279` i18n keys matched | ℹ️ Info | Actual sum of `33+12+100+63+9+28+14` is `259/259` (parity is 100%, 0 mismatches, 0 empties). |
| `app/layouts/default.vue` / `10-03-PLAN.md` | — | Plan mentioned "navbar toggle" command in `CommandPalette.vue` | ℹ️ Info | Intentionally not re-added in `Navbar.vue` per commit `c0b2114` (documented in `10-03-SUMMARY.md`). |

No unresolved `TBD`, `FIXME`, `XXX`, or `PLACEHOLDER` debt markers found in Phase 10 modified files.

### Human Verification Required

1. **Theme Variants Visual & WCAG AA Contrast Check (`DSGN-04`)** — Switch through `neo`, `light`, and `dark` in `ThemePicker.vue` across desktop and mobile. Confirm appearance, focus rings, and text contrast (especially `text-dimmed` on `neo`/`dark`, and note the `AnimatedBackground.vue` cascade bug on `light` aurora).
2. **768px `/de` Chrome↔Navbar Spacing** — Inspect `/de` at 768px with `discovery-tour` enabled and disabled to confirm visual balance now that search + command palette triggers collapse below `lg`.
3. **Mobile Toast→Dialog Start Transition (375×812)** — With `discovery-tour` enabled and fresh `localStorage`, tap Start on the mobile invite toast and confirm no residual toast frame or overlap appears behind the tour dialog.
4. **Command Palette & Typography / CV Print Review** — Open Cmd/Ctrl+K to inspect the redesigned grouped palette across themes; spot-check computed typography (`UToast` title 16px/600, `UTooltip` 12px/600, `UButton` 400 weight); inspect `/en/cv` and `/de/cv` on screen and in print preview.
5. **UI-SPEC Backstop States** — Acknowledge or verify the 13 `verification: backstop` edge-state items carried from `10-UI-SPEC.md`.

### Summary

All 4 Phase 10 plans (`10-01`..`10-04`) are implemented on `HEAD` (`e5f673b`) with green automated verification (`typecheck`, `lint`, `vitest` 260/260, `generate` 128 routes, `playwright` 336 passed / 0 failed) and zero blockers. `DSGN-03` is properly deferred. Because 3 truths require runtime/visual confirmation, 2 real non-blocking CSS/contrast warnings were identified (`AnimatedBackground.vue` `light` cascade order and `neo`/`dark` `--ui-text-dimmed` contrast), and `10-VALIDATION.md` includes a manual-only WCAG contrast check, the honest verdict is **`human_needed`**.

---

_Verified: 2026-12-26T00:25:00Z_
_Verifier: the agent (gsd-verifier)_
