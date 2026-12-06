---
phase: 03-parsing-assets-pii
plan: 02
subsystem: importer
tags: [integrity, links, report, notion-import]
requires: [03-01]
provides: [checkInternalLinks, registerAsset, formatReport, RunResult.dropped]
affects: [markuswagner.cloud/content/en/project/brother-truck-showcase.md]
tech-stack:
  added: []
  patterns: [fail-fast asset/link integrity, deterministic console report]
key-files:
  created:
    - markuswagner.cloud/importer/links.ts
    - markuswagner.cloud/importer/report.ts
    - markuswagner.cloud/tests/importer/integrity.test.ts
  modified:
    - markuswagner.cloud/importer/assets.ts
    - markuswagner.cloud/importer/run.ts
    - markuswagner.cloud/importer/cli.ts
    - markuswagner.cloud/content/en/project/brother-truck-showcase.md
    - markuswagner.cloud/public/notion/company-projects/brother-truck-showcase/ (2 images)
decisions:
  - Images refs resolve against their own base (header: page dir; CSV: export dir)
  - Legacy RunResult.skipped derived from dropped
status: complete
commits: 3
plan_head_before: 906f49eb02d094e2a92d8b1c5be5294698ce2410
plan_head_after: 1d035e9fe4aefd67422156753a00b6a100b91171
actuals:
  tokens: 9000
  tasks: 3
  commits: 3
---

# Phase 3 Plan 02: Asset/link integrity and import report Summary

Unresolved internal links and `Images` refs now fail the import naming the page; dropped placeholders, orphan CSVs and unmapped headings are listed in a deterministic console report.

## Tasks
1. Tracer (38ec254): links.ts, REMOTE exported, link check before clean(); tmp-copy tests.
2. Images (937df7e): registerAsset; header and CSV Images rewritten to `/notion/...`; Brother Truck Showcase regenerated, 2 images copied; test that every `/notion/` URL exists.
3. Report (1d035e9): `RunResult.dropped`, report.ts, cli prints it; determinism and path-free tests.

Verification: 42 tests / 6 files in tests/importer pass (full `pnpm test` same), typecheck and lint clean, two imports give identical output (`cmp`), `orphan-csv` appears 3x, re-import leaves no diff or untracked files.

## Deviations from Plan

**1. [Rule 1 - Bug] CSV Images refs resolve against export dir.** The plan said to rewrite relative to the page dir; the real CSV values are export-root-relative (`Markus%20Wagner%E2%80%99s%20Portfolio/...`), the page header ones page-relative. Each is resolved against its own base.

**2. [Rule 1 - Lint] `preserve-caught-error`** in run.ts: added `{ cause }`, folded into Task 3 commit.

**3. Orphan CSVs:** the plan expected `Projects` plus the two non-_all duplicates; all 3 are listed (`Company Projects.csv`, `Personal Projects and Articles.csv`, `Projects.csv`, hash stripped).

**4. Verify note:** pnpm prints a pre-existing `ERR_PNPM_IGNORED_BUILDS` (better-sqlite3) warning; unrelated, commands still succeed.

## Known Stubs
None.

## Self-Check: PASSED
