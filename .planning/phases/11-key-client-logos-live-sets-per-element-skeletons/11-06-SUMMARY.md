---
phase: 11-key-client-logos-live-sets-per-element-skeletons
plan: 06
subsystem: testing
tags: [vitest, playwright, e2e, a11y, i18n, skeletons, audio-embeds, client-logos]
requires:
  - phase: 11-03
    provides: HomeKeyClients and HomeLiveSets components wired into Home.vue
  - phase: 11-04
    provides: "[data-route-mask] removed and inline skeletons on HomeIntro/HomeSkills/HomeProjects"
  - phase: 11-05
    provides: Inline skeletons on ImportedList, ExperienceTimeline, ProjectDetail, cv.vue, About, Certifications
provides:
  - Wave 0 unit and importer test coverage for audio embed allowlist, fail-closed extraction, schema purity, and EN/DE i18n parity
  - 4-project Playwright runner config covering phase11.spec.ts (desktop, mobile, reduced-motion, no-js)
  - Migrated motion.spec.ts verifying inline per-element skeletons and cancelled/aborted slow-navigation AOS resilience
  - Comprehensive phase11.spec.ts covering CLNT-01 logos and SOUND-01 GDPR-safe click-to-load facades, Mixcloud error alert, print fallback, and datenschutz copy
affects: [phase-11-verify, tests, e2e, accessibility]
tech-stack:
  added: []
  patterns:
    - Synthetic page.route interception for third-party audio iframes in Playwright CI
    - Accessible role="alert" on inline embed error UAlert with iframe error event dispatch test
    - Cancelled navigation AOS resilience check verifying previously revealed sections remain opacity 1
key-files:
  created:
    - tests/unit/audio-embeds.test.ts
    - tests/e2e/phase11.spec.ts
  modified:
    - tests/importer/profile.test.ts
    - tests/importer/schema.test.ts
    - playwright.config.ts
    - tests/e2e/motion.spec.ts
    - app/components/home/LiveSets.vue
key-decisions:
  - "Added role='alert' to the Mixcloud/SoundCloud error <UAlert> in app/components/home/LiveSets.vue so screen readers announce embed load failures and Playwright locates it semantically."
  - "Kept route.abort() active in the Mixcloud desktop error-state test and dispatched the DOM `error` event on the <iframe> element because Chromium does not emit native iframe `error` events on aborted or 500 cross-origin navigations."
  - "Tested cancelled/aborted slow navigation in motion.spec.ts by clicking Home while delayed /en/about is in flight so Vue Router cancels the navigation, clears inline skeletons, stays on /en, and preserves revealed [data-aos] sections at opacity 1."
  - "Verified SSG HTML skeleton-leak absence against `.output/public/en.html` and `.output/public/de.html` (Nitro outputs flat locale HTML files rather than `en/index.html`)."
patterns-established:
  - "Inline skeleton verification via MutationObserver across slow, cancelled, and prefetched fast navigations"
  - "Zero-external-request guard on third-party audio origins across EN/DE and all 4 Playwright projects"
requirements-completed:
  - CLNT-01
  - SOUND-01
  - SKEL-01
metrics:
  duration: "5m 51s"
  completed: "2026-12-28"
status: complete
plan_head_before: c2b238fcc29eb28a49e9492a414f7b2c390f433a
plan_head_after: c1373c41bf5b0270f3175052ccaf5d933d6f75d0
commits: 3
actuals:
  tokens: 10711
  tasks: 3
  commits: 3
---

# Phase 11 Plan 06: Unit/Importer Tests, Playwright E2E Migration & Phase 11 Verification Gate Summary

**Completed Wave 0 unit/importer test suites, 4-project Playwright E2E migration and Phase 11 coverage, accessibility `role="alert"` fix on `LiveSets.vue`, and green full verification gate across determinism, Vitest, typecheck, lint, static generate, and Playwright.**

## Performance

- **Duration:** 5m 51s (`2026-12-28T00:49:20Z` → `2026-12-28T00:55:11Z`)
- **Tasks:** 3 / 3
- **Commits:** 3 (`ebd1a67`, `8be7919`, `c1373c4`)
- **Files changed:** 7 (2 created, 5 modified)

## Task Commits

| Task | Description | Commit | Files |
|------|-------------|--------|-------|
| 1 | Add audio allowlist, importer, schema, and i18n parity tests | `ebd1a67` | `tests/unit/audio-embeds.test.ts`, `tests/importer/profile.test.ts`, `tests/importer/schema.test.ts` |
| 2 | Migrate `motion.spec.ts` to inline skeletons and add `phase11.spec.ts` across all 4 Playwright projects | `8be7919` | `playwright.config.ts`, `tests/e2e/motion.spec.ts`, `tests/e2e/phase11.spec.ts` |
| 3 | Add `role="alert"` on embed error UI and harden E2E abort/error checks | `c1373c4` | `app/components/home/LiveSets.vue`, `tests/e2e/motion.spec.ts`, `tests/e2e/phase11.spec.ts` |

## Verification Results

- **Offline import determinism:** Two consecutive `pnpm import:notion` runs matched byte-for-byte via SHA-256 across all **70** generated files (`content/en`, `content/de`, `public/notion`, `import-report.md`, `public/llms.txt`, `public/llms-full.txt`, `server/assistant/corpus.generated.ts`). *Note:* Also run `pnpm check:idempotent` after generated outputs are committed to git.
- **Vitest (`pnpm vitest run tests/importer/ tests/unit/`):** **27 passed (27 test files), 200 passed (200 tests), 0 failed**.
- **Typecheck (`pnpm typecheck` / `tsc --noEmit`):** **PASSED** (0 errors).
- **Lint (`pnpm lint` / `eslint .`):** **PASSED** (0 errors).
- **Pre-commit Pulumi unit tests:** **3 test files, 18 passed**.
- **Static generate (`pnpm generate`):** **PASSED** (136 routes prerendered in 3.34s, total build 10.1s).
- **SSG skeleton-leak check:** `.output/public/en.html` (127,503 bytes) and `.output/public/de.html` (127,711 bytes) contain **0** occurrences of `data-route-mask` and **0** occurrences of `section-skeleton-`.
- **Playwright E2E (`portfolio.spec.ts`, `motion.spec.ts`, `phase11.spec.ts` across `desktop`, `mobile`, `reduced-motion`, `no-js`):** **133 passed, 53 skipped, 0 failed** (39.8s).
- **Git safety audit:** `package.json`, `pnpm-lock.yaml`, `server/api/flags.get.ts`, `app/composables/useFeatureFlags.ts`, and `tests/server/flags.test.ts` remain untouched. Pre-existing modified `.planning/STATE.md` and `.planning/state.json` were not staged.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Test Helper Field] Fixed `AssetCtx.assetDirName` construction in `tests/importer/profile.test.ts`**
- **Found during:** Task 1
- **Issue:** `discoverRoot()` returns `{ file, assetDir, exportDir }` without an `assetDirName` property, causing `nfc(undefined)` TypeError in `destFor`.
- **Fix:** Passed `assetDirName: path.basename(rootInfo.assetDir)` in `makeCtx()`.
- **Files modified:** `tests/importer/profile.test.ts`
- **Commit:** `ebd1a67`

**2. [Rule 2 - Missing Critical A11y / Rule 1 - Test Mechanics] Added `role="alert"` to `LiveSets.vue` error `<UAlert>` and dispatched iframe `error` event in `phase11.spec.ts`**
- **Found during:** Task 3 (Playwright run)
- **Issue:** Nuxt UI v4's `<UAlert>` renders `<div data-slot="root">` without `role="alert"`, and Chromium does not emit native DOM `error` events on cross-origin/aborted `<iframe>` navigations (so `route.abort()` alone never invokes `@error`).
- **Fix:** Added `role="alert"` on `<UAlert>` in `app/components/home/LiveSets.vue` and kept `route.abort()` active while calling `iframe.dispatchEvent('error')` in `tests/e2e/phase11.spec.ts` to exercise the `@error` UI state and verify the compact `120px` desktop fit and working Mixcloud external fallback link. Rebuilt with `pnpm generate` and re-ran Playwright.
- **Files modified:** `app/components/home/LiveSets.vue`, `tests/e2e/phase11.spec.ts`
- **Commit:** `c1373c4`

**3. [Rule 1 - Test Mechanics] Used in-flight navigation cancellation to Home in `motion.spec.ts`**
- **Found during:** Task 3 (Playwright run)
- **Issue:** Aborting `**/en/about` `_payload.json` caused Nuxt's `loadPayload` to swallow the fetch rejection and finish navigating to `/en/about` rather than cancelling the route change.
- **Fix:** Clicked `nav a[href="/en"]` once inline section skeletons appeared during the delayed `/en/about` request so Vue Router genuinely cancels the in-flight navigation, clears inline skeletons, stays on `/en`, and verifies all 4 revealed `[data-aos]` sections (`key-clients`, `skills`, `projects`, `live-sets`) remain visible at `opacity: 1`.
- **Files modified:** `tests/e2e/motion.spec.ts`
- **Commit:** `c1373c4`

**4. [Note - Nitro SSG Path]**
- `.output/public/en/index.html` does not exist because Nitro prerenders flat locale HTML files at `.output/public/en.html` and `.output/public/de.html`. Both files were checked and confirmed clean of `data-route-mask` and `section-skeleton-`.

## Known Stubs

None.

## Deferred / Post-Commit Follow-up

- Run `pnpm check:idempotent` right after generated outputs (if any change later) are committed to git, since `scripts/check-idempotent.sh` diffs against committed git HEAD.

## Self-Check: PASSED

- Verified created files exist: `tests/unit/audio-embeds.test.ts`, `tests/e2e/phase11.spec.ts`
- Verified modified files exist: `tests/importer/profile.test.ts`, `tests/importer/schema.test.ts`, `playwright.config.ts`, `tests/e2e/motion.spec.ts`, `app/components/home/LiveSets.vue`
- Verified commits exist in HEAD history: `ebd1a67`, `8be7919`, `c1373c4` (`3` commits since `c2b238fcc29eb28a49e9492a414f7b2c390f433a`)
- Verified Vitest (200/200), typecheck, lint, `pnpm generate`, SSG leak check, determinism check (70 files), and Playwright (133 passed / 53 skipped / 0 failed) all exit 0
