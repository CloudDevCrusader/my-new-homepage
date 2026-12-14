---
phase: 06-cv-legal-publish-gate
plan: 04
subsystem: testing
tags: [publish-gate, verification, playwright, e2e, cv, pdf, legal, seo, hreflang, noindex]
requires:
  - phase: 06-cv-legal-publish-gate
    provides: "Printable EN/DE CV routes (06-01), hosted EN/DE CV PDFs (06-02), and bilingual Impressum & Datenschutz legal pages with footer links (06-03)"
  - phase: 05-i18n
    provides: "Frozen scripts/check-phase5.sh conventions and Playwright E2E infrastructure (playwright.config.ts, tests/e2e/portfolio.spec.ts)"
provides:
  - "Owner sign-off publish gate checklist (.planning/phases/06-cv-legal-publish-gate/PUBLISH-CHECKLIST.md) grounded in live repo PII, NDA/logo, legal TODO, and notion-export/ (57 tracked files) state"
  - "Fail-closed Phase 6 verification gate script (markuswagner.cloud/scripts/check-phase6.sh) covering CV-01, CV-02, LEGAL-01, LEGAL-02, and SEO/hreflang/noindex ownership for all 6 Phase 6 routes"
  - "Playwright E2E test suite (markuswagner.cloud/tests/e2e/phase6.spec.ts) verifying desktop & mobile health, /cv redirect, @media print layout, hosted PDFs, footer legal reachability, and EN/DE locale switching"
affects: [phase-06-verification, publish-gate]
actuals:
  tokens: 10485
  tasks: 2
  commits: 0
tech-stack:
  added: []
  patterns:
    - "Phase 5 vs Phase 6 gate boundary: scripts/check-phase5.sh remains frozen on Phase 5 routes while scripts/check-phase6.sh owns all SEO/hreflang/noindex assertions for all 6 Phase 6 routes"
    - "Phone-pattern negative assertion on compiled HTML excludes CSS font unicode-range tokens (U+490-491) via (^|[^A-Za-z])\\+49 while asserting strict literal \\+49 absence on i18n/locales/{en,de}/legal.json"
    - "Print E2E test waits for ClientOnly LanguageToggle hydration on screen before calling page.emulateMedia({ media: 'print' }) so print-mode display:none verification is deterministic"
key-files:
  created:
    - .planning/phases/06-cv-legal-publish-gate/PUBLISH-CHECKLIST.md
    - markuswagner.cloud/scripts/check-phase6.sh
    - markuswagner.cloud/tests/e2e/phase6.spec.ts
  modified: []
key-decisions:
  - "Kept every owner sign-off checkbox unchecked ([ ]) in PUBLISH-CHECKLIST.md and enumerated all 9 employers, 8 company projects, 3 personal projects, 3 AWS badges, all 11 symmetric [OWNER TODO: ...] legal keys, and the exact 57 git-tracked files under notion-export/ (T-06-10)."
  - "Anchored +49 phone regex in check-phase6.sh as (^|[^A-Za-z])\\+49 on compiled HTML to avoid false positives from CSS @font-face unicode-range:U+490-491 while adding a strict literal tel:|\\+49|\\b0049 assertion on i18n/locales/{en,de}/legal.json (T-06-09)."
  - "Waited for ClientOnly LanguageToggle visibility before emulating print media in tests/e2e/phase6.spec.ts so print-mode chrome hiding checks cover navbar, footer, [data-print-hide], and the hydrated language toggle wrapper deterministically across desktop and mobile."
patterns-established:
  - "Executable bash verification gate scripts live under markuswagner.cloud/scripts/check-phaseN.sh with fail-closed assert_absent (rc == 1 only) and assert_count_once helpers."
requirements-completed: [CV-01, CV-02, LEGAL-01, LEGAL-02]
duration: 5min
completed: 2026-12-14
status: complete
---

# Phase 6 Plan 04: Publish Gate Checklist, Phase 6 Gate Script & Playwright E2E Suite Summary

**Concrete owner sign-off `PUBLISH-CHECKLIST.md` grounded in live repository PII, NDA/logo, legal TODO, and `notion-export/` (57 tracked files) state, paired with fail-closed `scripts/check-phase6.sh` and Playwright desktop/mobile E2E suite `tests/e2e/phase6.spec.ts`.**

## Performance

- **Duration:** ~5 min
- **Completed:** 2026-12-14
- **Tasks:** 2/2 implemented
- **Files created:** 3
- **Files modified:** 0

## Accomplishments

- Authored `.planning/phases/06-cv-legal-publish-gate/PUBLISH-CHECKLIST.md` grounded in live repository inspection with all owner sign-off boxes left unchecked (`[ ]`):
  - **Section 1 (PII & Contact Allowlist Review):** Documents `jobsearch@markuswagner.cloud` and LinkedIn in `importer/contact-allowlist.json`, confirms phone is omitted by default (enforced by `tests/importer/pii.test.ts` and `scripts/check-phase6.sh`), and flags personal bio details in `profile.md` for owner review.
  - **Section 2 (Client, Employer & Logo NDA / Trademark Clearance):** Enumerates all 9 employers (`content/en/experience/*.md`), all 8 company projects (`content/en/project/*.md`), all 3 personal projects, and all visual assets under `public/notion/` with per-row `[ ] Approve [ ] Remove [ ] Anonymize` sign-off checkboxes, flagging Shutterstock filename licensing and leftover Notion template text in `wissintra-skill-database.md`.
  - **Section 3 (Legal `[OWNER TODO: ...]` Sign-Off):** Lists all 11 symmetric placeholders in `i18n/locales/{en,de}/legal.json` with statutory references (§ 5 DDG, § 27a UStG, § 18 Abs. 2 MStV, Art. 4(7) DSGVO/GDPR) and a pre-launch zero-placeholder verification command.
  - **Section 4 (`notion-export/` Git-Tracking Decision — T-06-10):** Records the exact live count (`57` tracked files: 17 png, 15 md, 10 jpg, 5 csv, 4 webp, 3 jpeg, 2 gif, 1 svg), documents the unredacted PII disclosure risk, and presents binary owner decision options (Option A: untrack, `.gitignore`, and purge history with `git filter-repo`; Option B: keep repository strictly private permanently).
  - **Section 5 (Pre-Publish Technical Verification & Final Go-Live Sign-Off):** Cross-phase verification checklist and owner go-live approval block.
- Created executable `markuswagner.cloud/scripts/check-phase6.sh` mirroring `scripts/check-phase5.sh` conventions (`set -euo pipefail`, `fail()`, `pass()`, `assert_absent()`, `assert_count_once()`, `NOINDEX_META_RE`):
  - **Criterion 1 (CV-01):** Verifies `.output/public/en/cv.html`, `de/cv.html`, and `cv/index.html`; checks CV content (`Markus Wagner`, `Zoi`, `cv-sheet`, `cv-section`), `@page` and `@media print` rules in `app/assets/style/main.css`, and fail-closed absence of `attr(href)` in `@media print`.
  - **Criterion 2 (CV-02):** Verifies `public/cv/markus-wagner-cv-{en,de}.pdf` and `.output/public/cv/markus-wagner-cv-{en,de}.pdf` exist, start with `%PDF-`, and are >= 5120 bytes, plus download links in `en/cv.html`, `en.html`, `de/cv.html`, and `de.html`.
  - **Criterion 3 (LEGAL-01):** Verifies `.output/public/{en,de}/{impressum,datenschutz}.html` exist, contain `DDG` / `GDPR` / `DSGVO`, contain `[OWNER TODO:`, contain zero phone-number patterns (`tel:`, `+49`, `0049`), and verifies footer links on `en.html` and `de.html`.
  - **Phase 6 SEO / `hreflang` / `noindex` ownership:** Verifies unique absolute `hreflang="en"`, `hreflang="de"`, and `hreflang="x-default"` on all 6 Phase 6 routes; verifies `assert_absent "$NOINDEX_META_RE"` on `/en/cv`, `/en/impressum`, `/de/impressum`, `/en/datenschutz`, `/de/datenschutz`, and positive `noindex` on `/de/cv`.
  - **Criterion 4 (LEGAL-02):** Verifies `PUBLISH-CHECKLIST.md` exists and contains PII, NDA/logo, legal `[OWNER TODO:`, and `notion-export/` sections.
- Created `markuswagner.cloud/tests/e2e/phase6.spec.ts` following `tests/e2e/portfolio.spec.ts` conventions across `desktop` (`1280x800`) and `mobile` (`375x812`):
  - Route health loop over all 6 Phase 6 routes: HTTP 200, visible `h1`, zero broken images, zero horizontal overflow, zero raw `https://` visible link text, zero console/page errors, and zero `a[href*="docs.google.com"]` on `/en/cv` & `/de/cv`.
  - `/cv` redirect to `/en/cv`.
  - `@media print` verification on `/en/cv` and `/de/cv`: chrome hiding (`display: none` and `not.toBeVisible()` on navbar, footer, `[data-print-hide]`, and hydrated language toggle), white background + dark ink on `body`/`.cv-sheet`, and zero `::after` `http://`/`https://` URL injection on `.cv-sheet a`.
  - Hosted PDF HTTP 200 + `application/pdf` + `%PDF-` magic header + `>= 5120` bytes via `request.get()`, plus visible locale PDF links on `/en/cv`, `/en`, `/de/cv`, `/de`.
  - Footer reachability to Impressum & Datenschutz in EN and DE, unique `hreflang` & `robots` checks, and EN ↔ DE language switching across `/cv`, `/impressum`, and `/datenschutz`.

## Verification

- `cd markuswagner.cloud && bash scripts/check-phase4.sh` — passed (`OK: phase 4 gate passed`)
- `cd markuswagner.cloud && bash scripts/check-phase5.sh` — passed (`OK: phase 5 gate passed`)
- `cd markuswagner.cloud && bash scripts/check-phase6.sh` — passed (`OK: phase 6 gate passed`, all 5 gate groups green)
- `cd markuswagner.cloud && bash scripts/check-leftovers.sh` — passed (`OK: no leftovers`)
- `cd markuswagner.cloud && ./node_modules/.bin/tsc --noEmit` — passed (0 errors)
- `cd markuswagner.cloud && ./node_modules/.bin/eslint .` — passed (0 errors, 0 warnings)
- `cd markuswagner.cloud && ./node_modules/.bin/vitest run` — passed (15/15 test files, 105/105 tests including `tests/importer/pii.test.ts`)
- **Deferred to orchestrator:** Playwright browser E2E run (`./node_modules/.bin/playwright test`), importer idempotency check (`pnpm check:idempotent`), and atomic git commit (`test(06-04): add publish gate checklist, phase 6 gate script, and E2E specs`).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Excluded CSS `unicode-range:U+490-491` false positive from `+49` phone check in `scripts/check-phase6.sh`**
- **Found during:** Task 1 tracer gate verification (`bash markuswagner.cloud/scripts/check-phase6.sh`)
- **Issue:** Compiled Nuxt CSS inlined `@font-face` declarations containing `unicode-range:U+301,U+400-45F,U+490-491,...`, which falsely triggered a bare `\+49` regex against `.output/public/{en,de}/{impressum,datenschutz}.html`.
- **Fix:** Anchored the compiled-HTML check to `(^|[^A-Za-z])\+49` (still catching any `+49` phone number while ignoring `U+490`) and added a strict literal `tel:|\+49|\b0049` `assert_absent` check directly against `i18n/locales/{en,de}/legal.json`.
- **Files modified:** `markuswagner.cloud/scripts/check-phase6.sh`

## Known Stubs

None created in this plan. (`PUBLISH-CHECKLIST.md` intentionally leaves all owner sign-off `[ ]` boxes unchecked for human sign-off prior to publication.)

## Self-Check: PASSED

- Verified all 3 planned artifacts exist on disk:
  - `.planning/phases/06-cv-legal-publish-gate/PUBLISH-CHECKLIST.md`
  - `markuswagner.cloud/scripts/check-phase6.sh` (executable `+x`)
  - `markuswagner.cloud/tests/e2e/phase6.spec.ts`
- `check-phase4.sh`, `check-phase5.sh`, `check-phase6.sh`, `check-leftovers.sh`, `tsc --noEmit`, `eslint .`, and `vitest run` (105/105) all passed with 0 errors.
- Playwright E2E browser execution, idempotency verification, and atomic commit handed off to orchestrator as instructed.

---
*Phase: 06-cv-legal-publish-gate*
*Completed: 2026-12-14*
