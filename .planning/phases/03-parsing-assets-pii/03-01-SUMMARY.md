---
phase: 03-parsing-assets-pii
plan: 01
subsystem: importer
tags: [csv, frontmatter, notion-import]
requires: []
provides: [parseCsv, mergeProject, normTitle, parseHeaderLines, discoverCsvs]
affects: [markuswagner.cloud/content/en/project/]
tech-stack:
  added: []
  patterns: [hand-written CSV parser, CSV-wins merge]
key-files:
  created:
    - markuswagner.cloud/importer/csv.ts
    - markuswagner.cloud/importer/merge.ts
    - markuswagner.cloud/tests/importer/csv.test.ts
    - markuswagner.cloud/tests/importer/merge.test.ts
  modified:
    - markuswagner.cloud/importer/discover.ts
    - markuswagner.cloud/importer/run.ts
    - markuswagner.cloud/importer/cli.ts
    - markuswagner.cloud/schemas/content-frontmatter.ts
    - markuswagner.cloud/content/en/project/ (11 pages regenerated)
decisions:
  - Hand-written CSV parser; no new dependency
status: complete
commits: 4
plan_head_before: d7ea9d70292bff9c73864fd5e46d18b52d95535f
plan_head_after: ebb8f09b5185388f2a87041a5c568c6924c41555
actuals:
  tokens: 12000
  tasks: 3
  commits: 4
---

# Phase 3 Plan 01: CSV parsing and project frontmatter merge Summary

Dependency-free CSV parser plus CSV-wins merge of Date/Milestone/Participation/Description/Tags/Technologies/URL/Link/Images into project frontmatter, with page `Key: value` header lines moved into frontmatter.

## Tasks
1. Tracer (5500add): csv.ts, merge.ts, discoverCsvs, optional schema fields, run.ts integration; Apollo merged end to end.
2. Merge semantics tests (cfc3bae).
3. Regenerated content (f2e9888); second import: no diff, no untracked; typecheck, lint, tests pass (33 tests, 5 files).
4. Lint fix commit (ebb8f09).

## Deviations from Plan

**1. [Rule 3 - Blocking] Apollo verify grep too strict.** gray-matter emits `url: 'https://www.apollo.de/'` (quoted), so the plan's `grep '^url: https://www.apollo.de'` can't match. Verified with a quote-tolerant check instead.

**2. [Rule 1 - Lint] ** eslint errors (max-statements-per-line, no-dynamic-delete, quote-props) fixed in an extra style commit; csv.ts rewritten, no behavior change.

**3. Scope ordering:** parseHeaderLines and run.ts header/CSV integration landed in Task 1's commit (needed for the end-to-end tracer); Task 2 added the tests.

**4. Note:** the real CSV headers have no trailing space on `URL` (plan said to verify); trimmed matching is implemented regardless. All CSV rows matched pages (no unmatched rows).

## Known Stubs
None.

## Self-Check: PASSED
