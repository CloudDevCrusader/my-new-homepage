---
phase: 05-i18n
plan: 04
subsystem: verification
tags: [i18n, verification, gate, bash, hreflang, noindex]
requires:
  - phase: 05-i18n
    provides: "DE override importer, runtime fallback/noindex, layout hreflang"
provides:
  - "Repeatable Phase 5 verification gate script (check-phase5.sh)"
  - "Full Phase 5 test/lint/typecheck/generate/idempotency green run"
  - "Fixed unknown-locale double-query regression in useImported.ts"
affects: [phase-6, e2e]
actuals:
  tasks: 2
  commits: 1
key-files:
  created:
    - markuswagner.cloud/scripts/check-phase5.sh
  modified:
    - markuswagner.cloud/app/composables/useImported.ts
key-decisions:
  - "Noindex absence checks target `<meta name=\"robots\" ...>` rather than raw file text, because `@nuxtjs/seo` embeds `robotsDisabledValue:\"noindex, nofollow\"` in inline runtime config JSON on all pages."
  - "Fixed `useImported.ts` (`resolveLocale`) so unknown locales coerce to `en` before querying (preventing duplicate `*_en` queries) and DE queries `*_de` before `*_en`."
requirements-completed: [I18N-01, I18N-02, I18N-03]
completed: 2026-12-14
status: complete
---

# Phase 5: i18n — Plan 04 Summary

**Phase 5 verification gate landed and the full verification suite passes across import, unit tests, typecheck, lint, static generation, Phase 4/5 gates, and idempotency.**

## Accomplishments

- Added `markuswagner.cloud/scripts/check-phase5.sh` asserting all four Phase 5 roadmap criteria fail-closed:
  1. DE detail parity for every EN `/works` and `/writing` page, non-empty DE lists/experience, and exact fallback count parity (`EN=24 - overrides=1 = 23`).
  2. Unique `hreflang="en"`, `hreflang="de"`, and `hreflang="x-default"` with equivalent EN/DE paths across sampled static and imported pages.
  3. `<meta name="robots">` carries `noindex` on fallback DE imported pages and never on EN pages, static DE pages (`/de`, `/de/about`), or overridden DE detail pages.
  4. DE seed override (`importer/overrides/de/profile/profile.md`) survives into generated `content/de/profile/profile.md` with pinned `id: profile` and overridden `title: Markus Wagner`.
- Fixed a Plan 05-02 regression surfaced by `tests/importer/phase4-composable.test.ts` in `app/composables/useImported.ts`: unknown locales now coerce via `resolveLocale()` before checking `en`, avoiding duplicate queries, and DE list queries preserve `*_de` → `*_en` order.

## Verification

- `tsx importer/cli.ts`: 24 pages, 28 assets, `integrity: ok`
- `vitest run`: 15/15 test files, 104/104 tests passed
- `tsc --noEmit`: 0 errors
- `eslint .`: 0 errors
- `nuxt generate` (Node 24): 109 routes prerendered
- `bash scripts/check-phase5.sh`: passed
- `bash scripts/check-phase4.sh`: passed
- Re-import idempotency check: `idempotent: ok` (zero diff, zero untracked files)
