---
phase: 04-en-vertical-slice
plan: 02
subsystem: routes
tags: [nuxt-content, routes, works, writing]
requires: [04-01]
provides:
  - "/works and /writing lists + detail pages from imported project collection (kind split)"
  - "useImported composable with EN fallback"
affects: [04-03, 04-04, 04-05]
tech-stack:
  added: []
  patterns: [allow-listed collection names, plain EN fallback]
key-files:
  created:
    - markuswagner.cloud/app/composables/useImported.ts
    - markuswagner.cloud/app/components/project/Detail.vue
    - markuswagner.cloud/app/components/project/ImportedList.vue
    - markuswagner.cloud/app/pages/works/index.vue
    - markuswagner.cloud/app/pages/works/[slug].vue
    - markuswagner.cloud/app/pages/writing/index.vue
    - markuswagner.cloud/app/pages/writing/[slug].vue
  modified:
    - markuswagner.cloud/content.config.ts
    - markuswagner.cloud/nuxt.config.ts
    - markuswagner.cloud/app/utils/useNavigation.ts
    - markuswagner.cloud/i18n/locales/en/navigation.json
    - markuswagner.cloud/i18n/locales/de/navigation.json
    - markuswagner.cloud/tests/importer/collections.test.ts
  deleted:
    - markuswagner.cloud/app/pages/imported/[type]/[slug].vue
decisions:
  - "Collection prefix is /${type}; detail lookup is path /project/<slug> filtered by kind"
  - "Navigation labels in useNavigation are literal strings (not i18n lookups); Experience entry follows that pattern, plus navigation.experience key added to en/de JSON"
metrics:
  duration: ~10min
  completed: 2026-12-06
status: complete
actuals:
  tokens: 6000
  tasks: 2
  commits: 2
plan_head_before: c78e212cd4cf429627d75d7fcd5dbf404ad0450f
plan_head_after: 01991d4a25d9afaf7be2b153413956053e804ee8
---

# Phase 4 Plan 2: /works and /writing routes Summary

Company projects (8) render at `/<locale>/works/<slug>` and personal projects (3) at `/<locale>/writing/<slug>`, from the imported `project_<locale>` collection split on `kind`; `/imported/...` is gone.

## Tasks

| Task | Name | Commit |
| ---- | ---- | ------ |
| 1 | Tracer: /works/<slug> end to end | 8dbef6c |
| 2 | Lists, writing detail, nav, remove /imported, prerender | 01991d4 |

Tracer gate: automated-only verify (collections test + typecheck) passed; the full end-to-end proof (generated HTML for every project) was done in Task 2's `generate`.

## Verification

- `pnpm test`: 64 passed (9 files); typecheck, lint, generate clean; `check:idempotent` ok.
- Static output has list + detail HTML for both kinds (`/en/works/*.html` x8, `/en/writing/*.html` x3); list page contains `/notion/...` images.
- `/imported` grep over app, content.config.ts, nuxt.config.ts: exit 1 (no matches).

## Deviations from Plan

- **[Rule 3 - Blocking]** The new Experience nav link 404s during prerender crawl (route comes in 04-03), failing `generate`. Added a TEMPORARY `nitro.prerender.ignore: ['/en/experience','/de/experience']` in nuxt.config.ts. **Plan 04-03 must remove it.**
- **[Rule 1 - Lint]** Replaced `any` with an `ImportedPage` type (eslint no-explicit-any).
- Navigation label wiring: useNavigation uses literal `name` strings, so Experience uses `name: 'Experience'`; the `navigation.experience` JSON keys were added as the plan asked.
- Prerender routes added for `/en|/de` works and writing (DE falls back to EN data).

## Known Stubs

None.

## Self-Check: PASSED
