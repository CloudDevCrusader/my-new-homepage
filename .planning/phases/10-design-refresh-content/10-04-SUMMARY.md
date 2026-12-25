---
phase: 10-design-refresh-content
plan: 04
subsystem: content-i18n
tags: [notion-import, i18n, de-parity, pii-review, dsgn-02, dsgn-03-deferred]
dependency_graph:
  requires: [plan-10-01]
  provides: [copywriting-contract-en-de, verified-notion-reimport, verified-pii-allowlist, de-override-review]
  affects: [i18n/locales/en/global.json, i18n/locales/de/global.json, app/components/project/ImportedList.vue, app/components/experience/Timeline.vue, app/plugins/error-handler.client.ts]
tech_stack:
  added: []
  patterns: [deterministic-notion-etl, i18n-key-parity, pii-allowlist-phone-off, strict-md-de-overrides]
key_files:
  created: []
  modified:
    - i18n/locales/en/global.json
    - i18n/locales/de/global.json
    - app/components/project/ImportedList.vue
    - app/components/experience/Timeline.vue
    - app/plugins/error-handler.client.ts
decisions:
  - Kept all existing test-asserted EN/DE error and command-palette strings intact (`global.errors.title` stays `"Something went wrong"`, `global.errors.chunk_title`, `global.errors.reload`, `global.errors.go_back_home`, and all `command_palette.*` strings unchanged)
  - Did NOT add new keys inside `global.errors` because `tests/unit/errorHandling.test.ts` asserts an exact 14-key set; updated `default_message` and `unexpected_message` instead (and aligned `FALLBACK_COPY.default_message` in `app/plugins/error-handler.client.ts`)
  - Added `global.entries_empty_body` at root of `global.json` in both EN (`"Adjust your filters or check back soon."`) and DE (`"Passen Sie Ihre Filter an oder schauen Sie bald wieder vorbei."`) and wired it to `<UEmpty :description>` in `ImportedList.vue` and `Timeline.vue` so the key is actively rendered
  - Kept existing strict Markdown DE overrides in `importer/overrides/de/{education/education.md,profile/profile.md}` without inventing fake/machine-translated DE overrides for unchanged EN records; `importer/overrides.ts` loads `.md` files (not `.json`) and throws loudly on unknown types or missing EN IDs
  - Confirmed `importer/contact-allowlist.json` allows only `email` and `linkedin` (phone off by default, zero `tel:` links across `content/` and `public/llms*.txt`)
  - Confirmed `DSGN-03` (new homepage sections: stats, timeline, testimonials) remains deferred — no new homepage sections added in Phase 10
  - No new npm packages installed
metrics:
  duration_min: ~5
  completed_date: 2026-12-26
  tasks: 2
  commits: 2
  plan_head_before: fbf13ef37c753bd863f017fa85659f9076d5e28a
  plan_head_after: 1ed26b7d11062bd3403ae5e63cf96f8dda7c474f
actuals:
  tokens: 1129
  tasks: 2
  commits: 2
status: complete
---

# Phase 10 Plan 04: Notion re-import + EN/DE content adjustment + PII re-review Summary

**One-liner:** Verified deterministic, zero-diff `pnpm import:notion` re-import (24 pages, 26 assets, 22 DE fallbacks, 2 existing DE Markdown overrides), aligned EN and DE copywriting contract strings in `i18n/locales/{en,de}/global.json` with 279/279 key parity across all 7 locale files while preserving every exact test assertion, wired `global.entries_empty_body` into both `<UEmpty>` components, and passed full PII re-review with phone excluded by default (`tests/importer/pii.test.ts` 6/6, `tests/importer/` 108/108, `pnpm generate` 128 routes).

## Completed Tasks

| Task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 (auto) | Notion re-import + EN content adjustment + i18n overrides EN (DSGN-02, D-10, D-11, D-13) | `b69b6c6` | `i18n/locales/en/global.json`, `app/components/project/ImportedList.vue`, `app/components/experience/Timeline.vue`, `app/plugins/error-handler.client.ts` |
| 2 (auto) | DE catch-up parity + PII re-review (DSGN-02, D-07, D-12) | `1ed26b7` | `i18n/locales/de/global.json` |

## Copywriting Contract & i18n Parity

| Contract Element | EN (`global.json`) | DE (`global.json`) | Notes |
| ---------------- | ------------------ | ------------------ | ----- |
| Primary CTA | `cv`: `"Download CV"` | `"Lebenslauf herunterladen"` | Already matched |
| Empty state heading | `entries_empty`: `"No entries available yet."` | `"Noch keine Einträge vorhanden."` | Already matched |
| Empty state body | `entries_empty_body`: `"Adjust your filters or check back soon."` | `"Passen Sie Ihre Filter an oder schauen Sie bald wieder vorbei."` | Added & wired to `<UEmpty :description>` in `ImportedList.vue` and `Timeline.vue` |
| Error state | `errors.title`: `"Something went wrong"` + `errors.default_message` / `errors.unexpected_message`: `"Reload the page or contact us by email."` | `errors.title`: `"Etwas ist schiefgelaufen"` + `errors.default_message` / `errors.unexpected_message`: `"Laden Sie die Seite neu oder kontaktieren Sie uns per E-Mail."` | Preserves exact `errors.title` assertion in `tests/e2e/error-handling.spec.ts` and exact 14-key `global.errors` set in `tests/unit/errorHandling.test.ts` |

All 7 locale JSON files (`contact`, `cv`, `global`, `legal`, `navigation`, `tour`, `writing`) have 100% EN/DE key parity and zero empty values:
- `contact.json`: 33/33
- `cv.json`: 12/12
- `global.json`: 100/100
- `legal.json`: 63/63
- `navigation.json`: 9/9
- `tour.json`: 28/28
- `writing.json`: 14/14
- **Total:** 279/279 keys matched

## Notion Re-import & DE Override Status

- `pnpm import:notion` ran deterministically from `notion-export/` (single source of truth; `importer/run.ts` unmodified; no hand-edited MDC files under `content/{en,de}/`):
  - Wrote **24 page(s)**, **26 asset(s)**
  - Corpus size: **33.42 KB** (within 40 KB green budget)
  - Dropped: 3 orphan CSVs, 3 placeholder pages, 5 unmapped headings
  - DE fallbacks: **22** records without DE override (documented in `import-report.md`, served with `noindex, follow`)
  - Existing DE overrides: `importer/overrides/de/education/education.md`, `importer/overrides/de/profile/profile.md`
  - Integrity: `ok`
  - **Idempotency:** `git diff content/ import-report.md public/notion/ public/llms.txt public/llms-full.txt` produced **zero diff** across repeated runs.

## PII Re-Review (DSGN-02, D-12, T-10-04)

- `importer/contact-allowlist.json` allows only:
  - `email`: `jobsearch@markuswagner.cloud` (`mailto:jobsearch@markuswagner.cloud`)
  - `linkedin`: `https://www.linkedin.com/in/markus-wagner-ab1348160/?locale=en_US`
  - `phone`: **absent** (off by default)
- `pnpm vitest run tests/importer/pii.test.ts` — **6/6 passed**
- `git grep -n "tel:" content/ public/llms*.txt` — **0 matches**
- No non-allowlisted contact data in any generated markdown file.

## DSGN-03 Deferral Check

- Confirmed via `git log` on `app/components/content/Home.vue`, `content/en/1.index.md`, and `content/de/1.index.md`: no new homepage sections (stats, timeline, testimonials) were added in Phase 10. `DSGN-03` remains deferred per `10-CONTEXT.md`.

## Verification

- `pnpm import:notion` — **passed** (24 pages, 26 assets, `integrity: ok`, zero diff / idempotent)
- `pnpm vitest run tests/importer/pii.test.ts` — **6 passed (6)**
- `pnpm vitest run tests/importer/` — **15 test files, 108 passed (108)** (including `overrides.test.ts` 4/4 verifying strict unknown type/ID rejection)
- `pnpm vitest run tests/unit/errorHandling.test.ts` — **11 passed (11)**
- `pnpm lint` (`eslint .`) — **passed** (0 errors)
- `pnpm typecheck` (`tsc --noEmit`) — **passed** (0 errors)
- `pnpm generate` — **passed** in 9.28s, **128 prerendered routes**
- Pre-commit hooks (`eslint` + `tsc --noEmit` + `infrastructure` unit tests 18/18) passed on both task commits

## Deviations from Plan

**1. [Rule 1 - Plan vs repo schema] DE override format is Markdown (`.md`), not JSON (`.json`)**
- **Found during:** Task 2 inspection of `importer/overrides.ts` and `importer/overrides/de/`
- **Issue:** `10-04-PLAN.md` prose referenced `importer/overrides/de/*.json` with `{type, id, title, description?}`, whereas the actual strict override loader (`importer/overrides.ts`) reads Markdown files with YAML frontmatter at `importer/overrides/de/<type>/<id>.md` and throws loudly on unknown types or missing EN IDs.
- **Fix:** Preserved the existing loader and Markdown overrides (`education/education.md`, `profile/profile.md`) unchanged. Because the Notion re-import produced zero diff (no adjusted EN records), no fabricated or machine-translated DE overrides were added (per D-11/D-13).
- **Files modified:** None (`importer/overrides/` verified unchanged).

**2. [Rule 2 - Wire new copy key] Wired `global.entries_empty_body` into `<UEmpty>` components**
- **Found during:** Task 1 implementation
- **Issue:** `ImportedList.vue` and `Timeline.vue` only passed `:title` to `<UEmpty>`, leaving the UI-SPEC empty state body (`"Adjust your filters or check back soon."`) unwired.
- **Fix:** Added `:description="t('global.entries_empty_body')"` to `<UEmpty>` in `app/components/project/ImportedList.vue` and `app/components/experience/Timeline.vue`, and aligned `FALLBACK_COPY.default_message` in `app/plugins/error-handler.client.ts`.
- **Files modified:** `app/components/project/ImportedList.vue`, `app/components/experience/Timeline.vue`, `app/plugins/error-handler.client.ts`
- **Commit:** `b69b6c6`

## Known Stubs

None — `global.entries_empty_body` is wired to both `<UEmpty>` call sites, and all error/CTA strings are rendered by active UI components.

## Threat Flags

None — `T-10-04` (PII allowlist / phone off by default) verified by `pii.test.ts` (6/6), `T-10-05` (strict override loader) verified by `overrides.test.ts` (4/4), and `T-10-SC` (no new npm packages) maintained.

## Self-Check: PASSED

- All modified files exist and are committed (`b69b6c6`, `1ed26b7`)
- `pnpm import:notion` idempotent with zero diff under `content/`, `import-report.md`, `public/notion/`, `public/llms*.txt`
- EN/DE i18n parity verified: 279/279 keys matched, zero empty strings
- `tests/importer/pii.test.ts` (6/6), `tests/importer/` (108/108), `tests/unit/errorHandling.test.ts` (11/11), `pnpm lint`, `pnpm typecheck`, and `pnpm generate` (128 routes) all pass
- `DSGN-03` confirmed deferred (no new homepage sections)
- No new npm packages installed; no untracked skill directories staged
