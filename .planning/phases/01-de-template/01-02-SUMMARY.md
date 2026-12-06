---
phase: 01-de-template
plan: 02
subsystem: i18n
tags: [nuxt-i18n, nuxt-content, de]
requires: [01-01]
provides:
  - en/de locales with *_de collections
  - German UI strings in i18n/locales/de
key-files:
  created: [markuswagner.cloud/content/de, markuswagner.cloud/i18n/locales/de]
  modified: [markuswagner.cloud/nuxt.config.ts, markuswagner.cloud/content.config.ts, markuswagner.cloud/i18n/locales/messages.ts, markuswagner.cloud/i18n/locales/en/global.json]
decisions:
  - "content/de is an EN copy (EN fallback per I18N-01)"
  - "Removed unused global.meeting key; switch_french replaced by switch_german"
status: complete
actuals:
  tasks: 3
  commits: 4
---

# Phase 1 Plan 02: Swap fr for de Summary

Replaced the `fr` locale with `de` across Nuxt config, content collections (`*_de`), type unions, content directory (EN copy) and hand-written German i18n files; `pnpm typecheck` and `pnpm generate` pass.

## Commits
- 3abb722: nuxt.config + content.config (partial, sed missed `_fr:` names due to BSD sed `\b`)
- 3bc8703: fix remaining `_fr` collection names in content.config.ts
- e00514c: app type unions
- 71ebb9c: content/de, i18n de, messages.ts, en global.json

## Deviations from Plan
- **[Rule 1 - Bug]** First commit left four `*_fr` collection names; fixed in 3bc8703.
- **[Rule 2]** Removed unused `global.meeting` key (en; absent from de) as requested; en/de `app_description` rewritten to Markus Wagner.
- No `switch_french` usage existed in app/; the root redirect (public/index.html) was left unchanged (plan does not require a de-aware tweak).
- Nuxt UI de locale: app.vue uses `locales[locale]`, which resolves `de` with no change.

## Known Stubs
- content/de is an EN copy placeholder (intentional, Phase 2+).

## Self-Check: PASSED
Commits exist; fr dirs removed; typecheck and generate exit 0.
