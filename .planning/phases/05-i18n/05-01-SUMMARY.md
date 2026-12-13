---
phase: 05-i18n
plan: 01
subsystem: importer
tags: [i18n, german, importer, fallback, gray-matter]
requires:
  - phase: 04-en-vertical-slice
    provides: "Complete EN importer output and generated content tree"
provides:
  - "DE override loading and EN-record merge for importer output"
  - "Deterministic fallback report and committed import-report.md"
  - "Idempotent generation of content/de and import-report.md"
affects: [runtime-fallback, hreflang, phase-5-verification]
actuals:
  tokens: 1600
  tasks: 2
  commits: 1
tech-stack:
  added: []
  patterns:
    - "Hand-edited locale overrides are loaded outside generated content and merged by type/id"
    - "Generated locale output is reset before deterministic writes"
key-files:
  created:
    - markuswagner.cloud/importer/overrides.ts
    - markuswagner.cloud/importer/overrides/de/profile/profile.md
    - markuswagner.cloud/tests/importer/overrides.test.ts
    - markuswagner.cloud/tests/importer/report.test.ts
    - markuswagner.cloud/import-report.md
  modified:
    - markuswagner.cloud/importer/run.ts
    - markuswagner.cloud/importer/report.ts
    - markuswagner.cloud/importer/cli.ts
    - markuswagner.cloud/scripts/check-idempotent.sh
    - markuswagner.cloud/tests/importer/importer.test.ts
    - markuswagner.cloud/tests/importer/phase4-sections.test.ts
key-decisions:
  - "Override identity is always pinned to the matching EN record; unknown type/id fails loudly."
  - "The structural seed override changes only the profile title; DE prose remains deferred to v2."
patterns-established:
  - "Fallback report lines are sorted by content type and record id after dropped-record lines."
requirements-completed: [I18N-01, I18N-03]
coverage:
  - id: D1
    description: "DE overrides merge over EN records and preserve EN fallback records"
    requirement: I18N-03
    verification:
      - kind: unit
        ref: "tests/importer/overrides.test.ts"
        status: pass
  - id: D2
    description: "Importer writes a deterministic fallback report and remains idempotent"
    requirement: I18N-01
    verification:
      - kind: unit
        ref: "tests/importer/report.test.ts"
        status: pass
      - kind: other
        ref: "scripts/check-idempotent.sh"
        status: pass
    human_judgment: false
  - id: D3
    description: "Generated output remains schema-valid and PII-safe"
    verification:
      - kind: unit
        ref: "pnpm test"
        status: pass
      - kind: other
        ref: "pnpm typecheck && pnpm lint"
        status: pass
    human_judgment: false
duration: 4min
completed: 2026-12-13
status: complete
---

# Phase 5: i18n — Plan 01 Summary

**DE importer overrides now merge over EN records with deterministic fallback reporting and idempotent generated output.**

## Performance

- **Duration:** 4 min
- **Started:** 2026-12-13T05:58:00Z
- **Completed:** 2026-12-13T06:01:00Z
- **Tasks:** 2
- **Files modified:** 12

## Accomplishments

- Added type-aware DE override loading, merge semantics, identity pinning, and unknown-record validation.
- Added fallback report generation and committed `import-report.md`; seeded the profile title override.
- Updated importer tests and idempotence coverage for DE output and report generation.

## Task Commits

1. **Task 1 + Task 2: DE override merge and fallback report** - `6b2fa22`

**Plan metadata:** pending STATE/ROADMAP closeout

## Decisions Made

- Empty override bodies inherit the EN body; non-empty bodies replace it.
- Only records with explicit overrides are emitted under generated `content/de`; all others are listed as fallbacks.

## Deviations from Plan

### Auto-fixed Issues

**1. Existing importer tests assumed all DE generated collections were empty**
- **Found during:** Plan verification
- **Issue:** The new structural profile override correctly populated `content/de/profile/profile.md`, invalidating the old Phase 4 precondition.
- **Fix:** Updated the precondition to permit only the explicit profile override.
- **Verification:** Full Vitest suite passed.
- **Committed in:** `6b2fa22`

**2. Network-scan test attempted to read the new overrides directory as a file**
- **Found during:** Plan verification
- **Issue:** The test enumerated every importer directory entry and called `readFileSync` on a directory.
- **Fix:** Filtered the scan to regular files.
- **Verification:** Full Vitest suite passed.
- **Committed in:** `6b2fa22`

**Total deviations:** 2 auto-fixed

## Issues Encountered

- The environment has no `pnpm` executable; validation used the repository-pinned `corepack pnpm@11.29.0`. The idempotence script was run with a temporary local `pnpm` shim and passed.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 05-02 can consume the DE generated override output and fallback report.
- German prose remains intentionally deferred; the seed override is structural only.

---
*Phase: 05-i18n*
*Completed: 2026-12-13*
