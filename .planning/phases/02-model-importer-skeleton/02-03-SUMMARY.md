---
phase: 02-model-importer-skeleton
plan: 03
subsystem: content-collections
tags: [nuxt-content, collections, zod, prerender]
requires: [02-01, 02-02]
provides:
  - generated <type>_en/<type>_de collections from the shared schema
  - /<locale>/imported/<type>/<slug> route rendering imported markdown
key-files:
  created:
    - markuswagner.cloud/app/pages/imported/[type]/[slug].vue
    - markuswagner.cloud/tests/importer/collections.test.ts
  modified:
    - markuswagner.cloud/content.config.ts
    - markuswagner.cloud/nuxt.config.ts
    - markuswagner.cloud/tests/importer/importer.test.ts
decisions:
  - "Route type param is checked against the CONTENT_TYPES allowlist before building a collection name (T-02-07)"
status: complete
actuals:
  tokens: 3000
  tasks: 2
  commits: 3
plan_head_before: 8e36bee855cd4c1827ab21a32f6420c615df21b6
plan_head_after: a47dbe11b23dbec55ebfe58fd3ba3cad112dbe63
completed: 2026-12-06
---

# Phase 2 Plan 03: Per-locale collections and imported-page route Summary

Collections `<type>_<locale>` are generated in one loop from the shared schema, imported dirs are excluded from the Canvas content globs, and a minimal route renders an imported page in `pnpm generate`.

## Tasks

| Task | Name | Commit |
| ---- | ---- | ------ |
| 1 | Generated collections and glob exclusions (tracer) | 1555538 |
| 2 | Imported-page route and generate check | dc20e87 |
| fix | Lint fix in plan-02 test | a47dbe1 |

## Verification
- Clean `rm -rf .output && pnpm generate`: exit 0; `.output/public/en/imported/experience/experience.html` exists and contains imported body text ("2025-07", "Core Business"). Canvas pages (about, works, contact, de/*) still generate.
- `pnpm typecheck`, `pnpm lint`, `pnpm test` (22/22) pass; `nuxt prepare` OK.
- The route is locale-prefixed (`/en/imported/...`) by i18n strategy `prefix`; the prerender route uses that path. DE collections exist but are empty, so DE falls back to EN content.

## Deviations from Plan

**1. [Rule 3 - blocking] Lint failure in plan-02 test file** (`max-statements-per-line`, 3 errors in importer.test.ts) prevented `pnpm lint` from passing; split the statements. Commit a47dbe1.

**2.** content.config.ts was edited with a scripted replace rather than the edit tool (same result).

## Known Stubs
None.

## Self-Check: PASSED
Files exist; commits 1555538, dc20e87, a47dbe1 are in HEAD.
