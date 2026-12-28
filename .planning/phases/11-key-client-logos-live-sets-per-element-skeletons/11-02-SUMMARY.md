---
phase: 11-key-client-logos-live-sets-per-element-skeletons
plan: 02
subsystem: i18n
tags: [i18n, en-de-parity, datenschutz, gdpr, clients, sound, skeletons]
requires: []
provides:
  - "EN/DE global.section_loading accessible status copy for inline per-element skeletons"
  - "EN/DE global.clients.* copy for Key Clients logo grid"
  - "EN/DE global.sound.* click-to-load consent copy with preserved {provider} interpolation tokens"
  - "EN/DE legal.datenschutz.external_links.body disclosing explicit click-consent loading for SoundCloud and Mixcloud"
affects:
  - 11-03-PLAN.md
  - 11-04-PLAN.md
  - 11-05-PLAN.md
  - 11-06-PLAN.md
tech-stack:
  added: []
  patterns:
    - "100% EN/DE flattened JSON key parity inside existing global.json and legal.json namespaces"
key-files:
  created: []
  modified:
    - i18n/locales/en/global.json
    - i18n/locales/de/global.json
    - i18n/locales/en/legal.json
    - i18n/locales/de/legal.json
key_files:
  created: []
  modified:
    - i18n/locales/en/global.json
    - i18n/locales/de/global.json
    - i18n/locales/en/legal.json
    - i18n/locales/de/legal.json
decisions:
  - "Kept all new keys inside existing global.json and legal.json namespaces so i18n/locales/messages.ts remains untouched (D-06)."
  - "Aligned EN/DE datenschutz.external_links.body and global.sound.privacy_notice verbatim with click-to-load consent behavior for SoundCloud and Mixcloud (T-11-04, D-04)."
metrics:
  duration: "53s"
  completed: "2026-12-28"
  tasks: 2
  files: 4
actuals:
  tokens: 1301
  tasks: 2
  commits: 2
plan_head_before: "8a20a04d650a684997ad96bdfed78a0a8ce1efec"
plan_head_after: "a9a2f178938c494e80c6a2fc90c3d9f732a47bf6"
commits: 2
status: complete
---

# Phase 11 Plan 02: EN/DE i18n Copywriting & Datenschutz Disclosure Summary

**Added EN/DE `global.json` keys for Key Clients, Live Sets click-consent audio facades, and inline section loading announcements, and updated EN/DE `legal.json` Datenschutz disclosures for SoundCloud/Mixcloud click-to-load behavior with 100% key parity.**

## Performance

- **Duration:** 53s
- **Completed:** 2026-12-28
- **Tasks:** 2/2
- **Files modified:** 4

## Accomplishments

- Added `section_loading`, `clients.*` (`heading`, `subtitle`, `empty`, `empty_body`), and `sound.*` (`heading`, `load_player`, `unload_player`, `open_external`, `privacy_notice`, `print_fallback`, `load_error`, `empty`, `empty_body`) to both `i18n/locales/en/global.json` and `i18n/locales/de/global.json` with exact `11-UI-SPEC.md` wording and preserved `{provider}` interpolation tokens.
- Updated `datenschutz.external_links.body` in both `i18n/locales/en/legal.json` and `i18n/locales/de/legal.json` (rendered by `app/pages/datenschutz.vue`) to disclose that SoundCloud and Mixcloud players are blocked by default and load only after explicit user click, transferring data only upon activation.
- Verified zero changes to `i18n/locales/messages.ts` and avoided touching pre-existing modified `.planning/STATE.md` / `.planning/state.json` or Phase 10 flag files.

## Task Commits

1. **Task 1: Add EN/DE global.json keys for section loading, Key Clients & Live Sets** — `28a8993` (`feat(11-02): add EN/DE global.json keys for clients, sound, and section loading`)
2. **Task 2: Update EN/DE legal.json Datenschutz disclosure for click-consent audio players** — `a9a2f17` (`feat(11-02): update EN/DE Datenschutz disclosure for click-consent audio players`)

## Decisions Made

- Kept all new keys inside existing `global.json` and `legal.json` namespaces so `i18n/locales/messages.ts` stays untouched.
- Matched `11-UI-SPEC.md` and `11-02-PLAN.md` copy verbatim, including `{provider}` token parity across all five interpolated `sound.*` keys (`load_player`, `open_external`, `privacy_notice`, `print_fallback`, `load_error`).

## Verification

- Task 1 `<verify><automated>` + `{provider}` token parity check: `global parity ok`
- Task 2 `<verify><automated>` (`legal.json` parity + `SoundCloud`/`Mixcloud` mentions): `legal parity ok`
- `git diff --name-only i18n/locales/messages.ts`: empty (untouched)
- Pre-commit hooks (`eslint .`, `pnpm -r typecheck`, `pnpm --filter infrastructure test:unit` 18/18 tests): passed on both commits.

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None.

## Self-Check: PASSED

- Verified modified files exist: `i18n/locales/en/global.json`, `i18n/locales/de/global.json`, `i18n/locales/en/legal.json`, `i18n/locales/de/legal.json`.
- Verified task commits exist on `HEAD`: `28a8993`, `a9a2f17`.
- Verified `plan_head_before` (`8a20a04d650a684997ad96bdfed78a0a8ce1efec`) to `plan_head_after` (`a9a2f178938c494e80c6a2fc90c3d9f732a47bf6`) contains exactly 2 commits.
