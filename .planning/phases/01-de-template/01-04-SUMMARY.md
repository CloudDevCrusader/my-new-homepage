---
phase: 01-de-template
plan: 04
subsystem: verification
tags: [gate, typecheck, lint, generate]
requires: [01-01, 01-02, 01-03]
provides: [repeatable leftovers gate scripts/check-leftovers.sh]
key-files:
  created: [markuswagner.cloud/scripts/check-leftovers.sh]
decisions:
  - "Gate excludes Resend (D-09) and sample projects/articles (D-03/D-04)"
status: complete
actuals:
  tasks: 2
  commits: 1
plan_head_before: 3c7131684064c3b051dcd1af9decba3f595c07d2
plan_head_after: 98d7b06
---

# Phase 1 Plan 4: Leftovers gate and phase verification Summary

Added `scripts/check-leftovers.sh` (with `--build` output assertions); typecheck, lint, clean `pnpm generate` and the gate all exit 0 with no real leftovers found.

## Commits
- 98d7b06: gate script (Tasks 1 and 2; Task 2 needed no source fixes)

## Results
- `pnpm typecheck` 0, `pnpm lint` 0 (no eol-last issue remained), clean generate 0.
- `--build`: index/en/de/404.html present; no fr, `_studio-app`, `__preview.json`; en.html has "Markus Wagner"; no "Hugo" in en/de.
- Leftover greps found nothing, so no fixes were needed.

## Deviations from Plan
None. (Gate run on `main`, consistent with prior plans.)

## Notes / Owner follow-ups
- better-sqlite3 removal held: generate passes; pnpm prints a harmless ignored-build notice (transitive dep).
- Replace favicons / og.png / site.webmanifest names (template branding), supply profile picture, refine job/description placeholders.
- Vercel UI: Root Directory `markuswagner.cloud`, build `pnpm generate`, output `.output/public`.
- Discrepancy: ROADMAP criterion 1 lists Resend as removed, but D-09 keeps it; ROADMAP/REQUIREMENTS wording should be corrected by the orchestrator.
- Minor warning: package.json lacks `"type": "module"` (NUXT_B5040) — non-blocking.

## Known Stubs
None new (content/de EN copy and empty `profile.picture` from earlier plans).

## Self-Check: PASSED
