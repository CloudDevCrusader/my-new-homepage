---
phase: 04-en-vertical-slice
plan: 01
subsystem: importer
tags: [importer, experience, notion, idempotency]
requires: []
provides:
  - "content/en/experience/<slug>.md role entries (from/to/company/position/logo/kind/url)"
  - "splitExperience() importer module"
  - "clean() drops external http(s) images"
affects: [04-02, 04-03, 04-04, 04-05]
tech-stack:
  added: []
  patterns: [line-scanning splitter, no markdown parser]
key-files:
  created:
    - markuswagner.cloud/importer/experience.ts
    - markuswagner.cloud/tests/importer/experience.test.ts
    - markuswagner.cloud/content/en/experience/ (9 role files)
  modified:
    - markuswagner.cloud/schemas/content-frontmatter.ts
    - markuswagner.cloud/importer/run.ts
    - markuswagner.cloud/importer/clean.ts
    - markuswagner.cloud/tests/importer/importer.test.ts
    - markuswagner.cloud/content/en/skills/skills.md
decisions:
  - "Preamble image goes to first role; trailing images stay with the role above (no content lost)"
  - "Company link URL kept as optional `url` frontmatter; `company` is plain text"
metrics:
  duration: ~5min
  completed: 2026-12-06
status: complete
actuals:
  tokens: 9000
  tasks: 2
  commits: 2
plan_head_before: 0e2edd0320c805111fc92ca7b39d3f3277fe4da1
plan_head_after: f8dac0809ce09a7f500e81aefb9f889a43940df4
---

# Phase 4 Plan 1: Experience role split Summary

The importer now turns the single experience page into 9 per-role files (count equals the 9 date headings in the source) with structured role frontmatter, and strips hotlinked external images (icons8 in skills).

## Tasks

| Task | Name | Commit |
| ---- | ---- | ------ |
| 1 | Tracer: split experience into role files | b4a89c2 |
| 2 | Drop external images, update tests, regenerate and commit tree | f8dac08 |

Tracer gate: `<verify>` is automated-only; re-ran against the real export in a temp dir (9 roles, all with from/to/company/position/logo) before expanding.

## Verification

- `pnpm test`: 63 passed (9 files); `typecheck`, `lint` clean.
- `check:idempotent`: ok (run on the committed tree).
- External image grep gate over generated content: no matches.

## Deviations from Plan

- **[Rule 3 - Blocking]** `clean.ts` and its test were committed in Task 1 (not Task 2) because the shared test file `experience.test.ts` exercises clean(); this keeps each commit green. Task 2 holds the regenerated tree and test updates.
- `integrity.test.ts` needed no change (it already checks every `/notion/` reference); role assertions were added to `importer.test.ts` instead.
- `check:idempotent` only passes on a committed tree (by design), so it was run after the Task 2 commit.

## Known Stubs

None.

## Self-Check: PASSED
