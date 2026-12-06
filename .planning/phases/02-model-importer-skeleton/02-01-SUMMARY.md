---
phase: 02-model-importer-skeleton
plan: 01
subsystem: importer-tooling
tags: [vitest, tsx, gray-matter, zod, nuxt-content]
requires: []
provides:
  - shared frontmatter zod schema (markuswagner.cloud/schemas/content-frontmatter.ts)
  - vitest setup and `test` / `import:notion` scripts
affects: [02-02, 02-03]
tech-stack:
  added: [tsx 4.23.15, vitest 5.1.2, gray-matter 4.0.3]
key-files:
  created:
    - markuswagner.cloud/vitest.config.ts
    - markuswagner.cloud/schemas/content-frontmatter.ts
    - markuswagner.cloud/tests/importer/schema.test.ts
  modified:
    - markuswagner.cloud/package.json
    - markuswagner.cloud/pnpm-lock.yaml
decisions:
  - "collectionSchema = frontmatterSchema: Nuxt Content accepts an `id` frontmatter key but does not store its value (row id stays path-derived)"
metrics:
  tasks: 3
status: complete
actuals:
  tokens: 3000
  tasks: 3
  commits: 2
plan_head_before: f5e1b58ee1cd26fa3bdcb193323f5482c13bad9e
plan_head_after: 1d720929e4c2e50261db870488f1b49fcae0f55b
completed: 2026-12-06
---

# Phase 2 Plan 01: Tooling and shared frontmatter schema Summary

Vitest/tsx/gray-matter installed after human approval, plus one zod-only shared frontmatter schema (id + title required, loose) with passing tests and an experimentally resolved `id` question.

## Tasks

| Task | Name | Commit |
| ---- | ---- | ------ |
| 1 | Dependency legitimacy checkpoint | approved by user (no commit) |
| 2 | Install deps, vitest config, scripts | fa54854 |
| 3 | Schema, tests, `id` experiment | 1d72092 |

## `id` experiment outcome

A throwaway `tmpcheck_en` collection using the schema with `id: my-custom-id` frontmatter passed `nuxt prepare` and `nuxt generate`. There is no conflict, but the SQL row id stays path-derived (`tmpcheck_en/en/tmpcheck/x.md`) and the frontmatter `id` value is dropped (not a column, not in meta). Consequence: `id` is safe to emit but is importer-side only and cannot be queried from Nuxt Content. Temp file and collection were removed.

## Deviations from Plan

None in scope. Notes: pnpm reported `ERR_PNPM_IGNORED_BUILDS` for better-sqlite3 (pre-existing allowBuilds policy; install and tests still work). Lockfile churn was +95/-64 packages. A vitest warning suggests `"type": "module"`; left untouched.

## Known Stubs

None. The `import:notion` script points to `importer/cli.ts`, which arrives in plan 02, as the plan states.

## Self-Check: PASSED
Files exist, commits fa54854 and 1d72092 are in HEAD, 6/6 tests pass.
