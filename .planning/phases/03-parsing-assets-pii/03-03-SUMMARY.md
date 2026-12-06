---
phase: 03-parsing-assets-pii
plan: 03
subsystem: importer
tags: [profile, pii, allowlist, idempotency]
requires: [03-01, 03-02]
provides: [extractProfile, contact-allowlist.json, scanPii, check:idempotent]
affects: [markuswagner.cloud/content/en/profile/]
tech-stack:
  added: []
  patterns: [allowlist-only contact publishing, strict idempotency gate]
key-files:
  created:
    - markuswagner.cloud/importer/contact-allowlist.json
    - markuswagner.cloud/importer/profile.ts
    - markuswagner.cloud/scripts/check-idempotent.sh
    - markuswagner.cloud/tests/importer/profile.test.ts
    - markuswagner.cloud/tests/importer/pii.test.ts
    - markuswagner.cloud/content/en/profile/profile.md
  modified:
    - markuswagner.cloud/importer/run.ts
    - markuswagner.cloud/importer/split.ts
    - markuswagner.cloud/schemas/content-frontmatter.ts
    - markuswagner.cloud/package.json
    - markuswagner.cloud/tests/importer/importer.test.ts
    - markuswagner.cloud/tests/importer/schema.test.ts
decisions:
  - Contact lives in frontmatter, composed only from allowlist values; export Contact block is scanned only to verify presence
  - Phone is not in the allowlist; enabling it requires editing the allowlist
status: complete
commits: 3
plan_head_before: 810366a9afe15aab964ad5743e2ac3b0c6135e06
plan_head_after: c331a410b7a723a53239fdf4a33d39c73b1b8e50
actuals:
  tokens: 11000
  tasks: 3
  commits: 3
---

# Phase 3 Plan 03: Profile import, PII allowlist, idempotency gate Summary

A `profile` page (intro + Key Strengths, contact frontmatter from the allowlist only: email + deduped LinkedIn, no phone) is imported, a two-way-tested PII scanner guards all generated output, and `pnpm check:idempotent` enforces a diff-free, untracked-free re-import.

## Tasks
1. Tracer (cf0db34): allowlist, profile.ts, `profile` content type, `contact` schema field, run.ts/split.ts wiring, profile.test.ts (7 tests).
2. PII test (915ef3a): `scanPii` tested both ways, scan of all generated markdown, no-phone allowlist assertion.
3. Idempotency gate (c331a41): script, package.json entry, committed `content/en/profile/profile.md`; gate run after commit: OK.

Verification: 55 tests / 8 files pass, typecheck and lint clean, phone digits absent from content and public/notion (grep exit 1).

## Deviations from Plan

**1. [Rule 1 - Bug] Existing "no email or phone" test** in importer.test.ts would fail once the allowlisted mailto/LinkedIn are in profile frontmatter. It now strips allowlist values first and keeps every original pattern (not weakened). schema.test.ts content-type list updated for `profile`.

**2. [Rule 1 - Bug] PII scanner false positive:** the 10+ digit rule matched Unsplash photo ids (`photo-1519452575417`). Digit patterns now run with `https?://` URLs removed; email/mailto/tel: patterns still scan the full text.

**3. Tracer verify:** `pnpm import:notion` verified in-test and manually; tracer commit left profile content uncommitted until Task 3 (as planned for the gate ordering).

**4. Ledger:** no commit-ledger file was created; plan_head_before is the HEAD at plan start.

## Known Stubs
None.

## Threat Flags
None.

## Self-Check: PASSED
