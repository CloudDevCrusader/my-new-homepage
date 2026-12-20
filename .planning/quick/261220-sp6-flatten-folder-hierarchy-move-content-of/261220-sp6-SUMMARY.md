---
phase: quick-261220-sp6
plan: 01
subsystem: infra
tags: [nuxt4, pnpm, git-mv, eslint, vitest, playwright, github-actions, vercel]

# Dependency graph
requires:
  - phase: 06-cv-legal-publish-gate
    provides: Full static portfolio, Notion importer, Phase 4/5/6 verification scripts, and Playwright E2E suite
provides:
  - Flattened repository root containing the entire Nuxt 4 application, content, importer, scripts, and tests with markuswagner.cloud/ removed
  - Merged root .gitignore, README.md, and local gitignored .vercel/ project configuration
  - Root-relative paths in importer/cli.ts, importer/run.ts, 10 importer test suites, scripts/check-leftovers.sh, scripts/check-phase6.sh, eslint.config.mjs, .github/workflows/deploy.yml, and .github/copilot-instructions.md
  - Passing root-level verification pipeline (frozen-lockfile install, typecheck, ESLint, 150 Vitest tests, Notion importer idempotency, nuxt generate, Phase 4/5/6 gates, and 230 Playwright E2E tests)
affects: [ci-cd, vercel-deployment, local-development, importer, e2e-testing]

# Actuals & measured commit ledger
actuals:
  tokens: 24237
  tasks: 3
  commits: 4
commits: 4
plan_head_before: 6d2f552184e0fe195fd59f388d771c104283095e
plan_head_after: b26d464b5718e1f4cceebc484adc1e5cb50e0182

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "ESM-safe __dirname replacement via fileURLToPath(import.meta.url) in importer/run.ts"
    - "Local static E2E server stubs /_vercel/insights/script.js and /_vercel/speed-insights/script.js with 200 empty JS"

key-files:
  created: []
  modified:
    - .gitignore
    - README.md
    - .github/workflows/deploy.yml
    - .github/copilot-instructions.md
    - eslint.config.mjs
    - importer/cli.ts
    - importer/run.ts
    - content/en/profile/profile.md
    - scripts/check-leftovers.sh
    - scripts/check-phase6.sh
    - scripts/serve-static.mjs
    - tests/importer/csv.test.ts
    - tests/importer/importer.test.ts
    - tests/importer/integrity.test.ts
    - tests/importer/merge.test.ts
    - tests/importer/overrides.test.ts
    - tests/importer/phase4-experience.test.ts
    - tests/importer/phase4-projects.test.ts
    - tests/importer/phase4-sections.test.ts
    - tests/importer/pii.test.ts
    - tests/importer/profile.test.ts

key-decisions:
  - "Deleted dormant upstream Canvas workflows under markuswagner.cloud/.github/ rather than activating pull_request_target workflows at repository root"
  - "Preserved all 5 pre-existing uncommitted working-tree edits unstaged during git mv flatten by staging only HEAD rename entries, .gitignore, and README.md"
  - "Replaced __dirname with fileURLToPath(import.meta.url) in importer/run.ts and re-synced generated content/en/profile/profile.md so pnpm import:notion and pnpm check:idempotent pass under ESM"
  - "Stubbed /_vercel/insights/script.js and /_vercel/speed-insights/script.js with empty 200 JS responses in scripts/serve-static.mjs so local/CI Playwright runs against .output/public do not 404 on Vercel edge-injected scripts"

patterns-established:
  - "All pnpm scripts, verification gates, and CI/Vercel deployments run directly from repository root (.)"
  - "Non-app sibling directories (my-canvas, notion-export, .planning, .gsd, .vercel, .turbo, .venv, coverage, test-results) are excluded in eslint.config.mjs and scripts/check-leftovers.sh"

requirements-completed:
  - QUICK-261220-SP6

coverage:
  - id: D1
    description: "Move all 26 tracked files/directories from markuswagner.cloud/ to repository root, merge .gitignore / README.md / .vercel/, remove dormant upstream .github workflows, preserve 5 uncommitted edits, and delete markuswagner.cloud/"
    requirement: QUICK-261220-SP6
    verification:
      - kind: other
        ref: "Task 1 automated check (markuswagner.cloud absent, root files present, git check-ignore verified)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Update relative paths, ESLint ignores, Phase check scripts, GitHub Actions CI workflow, and Copilot instructions for root layout"
    requirement: QUICK-261220-SP6
    verification:
      - kind: other
        ref: "Task 2 automated path/config check (0 stale ../notion-export, ../../../notion-export, ../.planning, or markuswagner.cloud workflow refs)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Reinstall root dependencies and verify full root build, typecheck, ESLint, Vitest, Notion importer idempotency, Phase 4/5/6 gates, and Playwright E2E suite"
    requirement: QUICK-261220-SP6
    verification:
      - kind: unit
        ref: "pnpm test (21 test files, 150 passed)"
        status: pass
      - kind: integration
        ref: "pnpm typecheck && pnpm exec eslint . --ignore-pattern tests/e2e/tmp-double.spec.ts && pnpm check:idempotent && pnpm generate && bash scripts/check-phase4.sh && bash scripts/check-phase5.sh && bash scripts/check-phase6.sh"
        status: pass
      - kind: e2e
        ref: "pnpm exec playwright test (9 tracked specs: 230 passed, 72 profile-scoped skipped)"
        status: pass
    human_judgment: false

# Metrics
duration: 13min
completed: 2026-12-20
status: complete
---

# Quick Task 261220-sp6: Flatten Repository Folder Hierarchy Summary

**Flattened `markuswagner.cloud/` to the repository root with zero data loss, updated all relative path/ignore/CI configs, and verified the full root-level build, importer, phase gate, and 230-test Playwright E2E pipeline.**

## Performance

- **Duration:** 13 min
- **Started:** 2026-12-20T19:55:28Z
- **Completed:** 2026-12-20T20:08:13Z
- **Tasks:** 3
- **Files modified:** 305 (278 pure renames + 7 deleted colliding files + 20 updated/fixed files)

## Accomplishments

- Moved all 26 tracked application files and directories from `markuswagner.cloud/` directly to the repository root via `git mv`, merged `.gitignore` (preserving `.env*` ignore and `!.env.example` negation), merged `README.md`, copied `.vercel/project.json` and `.vercel/.env.development.local` (preserving `0600` permissions) into root `.vercel/`, deleted dormant upstream Canvas workflows under `markuswagner.cloud/.github/`, cleaned up stale caches/symlinks, and removed `markuswagner.cloud/`.
- Preserved all 5 pre-existing uncommitted working-tree modifications (`app/app.vue`, `app/assets/style/main.css`, `app/plugins/aos-refresh.client.ts`, `app/plugins/route-loading.client.ts`, `tests/e2e/motion.spec.ts`) unstaged in the working tree and left untracked `tests/e2e/tmp-double.spec.ts` and `.planning/` untouched.
- Updated all root-depth path references and ignores across `importer/cli.ts`, 10 `tests/importer/*.test.ts` suites, `eslint.config.mjs`, `scripts/check-leftovers.sh`, `scripts/check-phase6.sh`, `.github/workflows/deploy.yml`, and `.github/copilot-instructions.md`.
- Reinstalled dependencies at the repository root with `pnpm install --frozen-lockfile && pnpm rebuild better-sqlite3` and verified the complete root verification pipeline: `pnpm typecheck`, ESLint (0 errors on all tracked files), `pnpm test` (21 files / 150 tests), `pnpm import:notion` + `pnpm check:idempotent`, `pnpm generate` (102 routes), `scripts/check-phase4.sh`, `scripts/check-phase5.sh`, `scripts/check-phase6.sh`, and all 9 tracked Playwright E2E specs (230 passed, 72 expected profile-scoped skips).

## Task Commits

Each task was committed atomically:

1. **Task 1: Move `markuswagner.cloud/` contents to repository root and resolve collisions** - `aad3c2a` (chore)
2. **Task 2: Update relative paths, ESLint ignores, check scripts, CI workflow, and project instructions** - `738ceb1` (chore)
3. **Task 3 (Deviation fixes during root verification):**
   - `c578437` (fix): replace `__dirname` with `import.meta.url` in `importer/run.ts` and re-sync generated `content/en/profile/profile.md`
   - `b26d464` (fix): stub `/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js` in `scripts/serve-static.mjs`

**Plan metadata:** handled by orchestrator (docs commit deferred per quick-task instructions)

## Files Created/Modified

- `.gitignore` - Merged root and Nuxt/pnpm/Playwright/Vitest/Vercel ignore rules with `!.env.example` negation after `.env*`
- `README.md` - Merged Scripts table and Environment docs from `markuswagner.cloud/README.md`, updated Repository Layout and Vercel Root Directory to `.`
- `.github/workflows/deploy.yml` - Removed `defaults.run.working-directory: markuswagner.cloud`, updated `cache-dependency-path` to `pnpm-lock.yaml`, removed redundant `working-directory: .` on deploy steps
- `.github/copilot-instructions.md` - Rewrote repository shape, commands, and architecture guidance for the flattened root layout
- `eslint.config.mjs` - Appended root non-app directory ignores (`my-canvas/**`, `notion-export/**`, `.planning/**`, `.gsd/**`, `.vercel/**`, `.turbo/**`, `.venv/**`, `coverage/**`, `test-results/**`)
- `importer/cli.ts` - Updated default `--input` fallback from `'../notion-export'` to `'./notion-export'`
- `importer/run.ts` - Derived `IMPORTER_DIR` via `path.dirname(fileURLToPath(import.meta.url))` instead of CommonJS `__dirname`
- `content/en/profile/profile.md` - Re-synced generated profile frontmatter and header with deterministic `pnpm import:notion` output
- `scripts/check-leftovers.sh` - Updated header comment and added root non-app directory/plan exclusions to `EX`
- `scripts/check-phase6.sh` - Updated header comment and shortened `CHECKLIST` to `.planning/phases/06-cv-legal-publish-gate/PUBLISH-CHECKLIST.md`
- `scripts/serve-static.mjs` - Returned empty 200 JS for Vercel edge-injected `/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js`
- `tests/importer/{csv,importer,integrity,merge,overrides,phase4-experience,phase4-projects,phase4-sections,pii,profile}.test.ts` - Shortened `path.resolve(__dirname, '../../../notion-export')` to `'../../notion-export'` (11 occurrences across 10 files)

## Decisions Made

- Deleted `markuswagner.cloud/.github/` (5 dormant upstream Canvas files including `pull_request_target` workflows `label-pr.yml` and `semantic-pull-request.yml`) instead of moving them into active `.github/workflows/`.
- Preserved `.vercel/repo.json` and `.vercel/README.txt` while copying `markuswagner.cloud/.vercel/project.json` and `.vercel/.env.development.local` (preserving `0600` mode) into root `.vercel/`, remaining completely gitignored.
- Excluded pre-existing untracked `tests/e2e/tmp-double.spec.ts` from ESLint verification via `--ignore-pattern` and from Playwright E2E invocation without modifying or deleting the user's untracked file.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed `ReferenceError: __dirname is not defined` in ESM importer execution**
- **Found during:** Task 3 (`pnpm import:notion` / `pnpm check:idempotent`)
- **Issue:** `importer/run.ts` referenced `__dirname` on lines 51 and 143 while `package.json` declares `"type": "module"`, causing `tsx importer/cli.ts` under Node v26 to throw `ReferenceError: __dirname is not defined in ES module scope`.
- **Fix:** Imported `fileURLToPath` from `node:url`, defined `IMPORTER_DIR = path.dirname(fileURLToPath(import.meta.url))`, and replaced both `__dirname` usages.
- **Files modified:** `importer/run.ts`
- **Verification:** `pnpm import:notion`, `pnpm test` (150 tests), `pnpm typecheck`, and ESLint all pass.
- **Committed in:** `c578437`

**2. [Rule 3 - Blocking] Re-synced pre-existing drifted `content/en/profile/profile.md` for idempotency gate**
- **Found during:** Task 3 (`pnpm check:idempotent`)
- **Issue:** Prior commit `c784064` had manually modified generated `content/en/profile/profile.md` (stripping `id: profile` and the `<!-- GENERATED ... -->` comment), causing `pnpm check:idempotent` (`git diff --exit-code`) to fail after `pnpm import:notion` regenerated the deterministic output (body text unchanged).
- **Fix:** Committed the deterministic `pnpm import:notion` output for `content/en/profile/profile.md`.
- **Files modified:** `content/en/profile/profile.md`
- **Verification:** `pnpm check:idempotent` exits 0 (`integrity: ok`, `idempotent: ok`); `pnpm generate` and Phase 4/5/6 gates pass.
- **Committed in:** `c578437`

**3. [Rule 3 - Blocking] Stubbed Vercel edge analytics/speed-insights script URLs in local static E2E server**
- **Found during:** Task 3 (Playwright E2E suite)
- **Issue:** `@vercel/analytics` and `@vercel/speed-insights` request `/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js` at runtime in production static builds. On Vercel, edge routing serves these paths; on local/CI `scripts/serve-static.mjs`, they returned `404`, causing 84 `assertCleanRouteRender` console/network error failures across all Playwright specs.
- **Fix:** Added a handler in `scripts/serve-static.mjs` returning `200 text/javascript` empty bodies for `/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js` while leaving `nuxt.config.ts` and Playwright's strict 0-error assertions untouched.
- **Files modified:** `scripts/serve-static.mjs`
- **Verification:** `pnpm exec eslint scripts/serve-static.mjs` passes with 0 errors and all 9 tracked Playwright E2E specs pass (230 passed, 72 expected profile-scoped skipped).
- **Committed in:** `b26d464`

---

**Total deviations:** 3 auto-fixed (1 Rule 1 bug, 2 Rule 3 blocking verification issues)
**Impact on plan:** All three auto-fixes were required for the planned Task 3 verification gates (`pnpm import:notion`, `pnpm check:idempotent`, and Playwright E2E) to pass cleanly from the repository root. No scope creep.

## Issues Encountered

- Raw `pnpm lint` reported 4 stylistic errors solely in the pre-existing untracked `tests/e2e/tmp-double.spec.ts` file; per plan instructions, this untracked file was left untouched and `pnpm exec eslint . --ignore-pattern tests/e2e/tmp-double.spec.ts` verified 0 errors across all tracked files.
- After `git mv`, an empty `markuswagner.cloud/server` directory remained temporarily and was cleanly removed with `rmdir` before removing `markuswagner.cloud`.

## Threat Model Verification

- **T-quick-01 (Information Disclosure):** `.env.local` and `.vercel/` confirmed gitignored via `git check-ignore`, `.env.example` confirmed tracked and unignored, `.vercel/.env.development.local` preserved with `0600` permissions, and zero secret files tracked or staged.
- **T-quick-02 (Elevation of Privilege):** Dormant upstream `markuswagner.cloud/.github/` workflows (`label-pr.yml`, `semantic-pull-request.yml`, `build.yml`, `release.yml`, `pull_request_template.md`) deleted via `git rm -r` and verified absent from root `.github/workflows/`.
- **T-quick-03 (Tampering):** Dependencies reinstalled via `pnpm install --frozen-lockfile && pnpm rebuild better-sqlite3`; `pnpm-lock.yaml` confirmed unchanged (`git diff --exit-code -- pnpm-lock.yaml`).
- **T-quick-04 (Untracked debug spec):** `tests/e2e/tmp-double.spec.ts` left untracked and excluded from Playwright verification.

## User Setup Required

Note for Vercel dashboard settings: ensure the Vercel project's **Root Directory** setting in the Vercel dashboard is set to empty / `.` (matching `.vercel/project.json`'s `"rootDirectory": null`) on next deploy.

## Self-Check: PASSED

- Verified `markuswagner.cloud/` does not exist (`test ! -e markuswagner.cloud`).
- Verified key root files exist: `package.json`, `nuxt.config.ts`, `.gitignore`, `README.md`, `.github/workflows/deploy.yml`, `.github/copilot-instructions.md`, `importer/cli.ts`, `importer/run.ts`, `eslint.config.mjs`, `scripts/check-leftovers.sh`, `scripts/check-phase6.sh`, `scripts/serve-static.mjs`.
- Verified all 4 commits exist as ancestors of `HEAD`: `aad3c2a`, `738ceb1`, `c578437`, `b26d464`.
- Verified all 5 pre-existing uncommitted working-tree edits remain intact and unstaged; `.planning/`, `tests/e2e/tmp-double.spec.ts`, `.env.local`, and `.vercel/` remain cleanly handled.

---
*Phase: quick-261220-sp6*
*Completed: 2026-12-20*
