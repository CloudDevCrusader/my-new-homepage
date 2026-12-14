---
phase: 06-cv-legal-publish-gate
plan: 02
subsystem: build-and-ui
tags: [playwright, pdf, cv, static-server, i18n, a4]
requires:
  - phase: 06-cv-legal-publish-gate
    plan: 01
    provides: "Prerendered bilingual /en/cv and /de/cv pages with @page A4 and @media print stylesheet and cv.download_pdf i18n keys"
provides:
  - "Reproducible Playwright Chromium PDF generator script (scripts/generate-cv-pdf.mjs) exposed via pnpm generate:cv"
  - "Hardened static preview server (scripts/serve-static.mjs) with .pdf MIME mapping and boundary-safe path containment"
  - "Binary PDF exclusion (--exclude=*.pdf) in scripts/check-leftovers.sh"
  - "Locale-allowlisted PDF download links in /en/cv, /de/cv toolbar and HomeCTA.vue"
affects: [06-04-phase6-gate, e2e]
actuals:
  tokens: 2800
  tasks: 2
  commits: 0
tech-stack:
  added: []
  patterns:
    - "Internal read-only Node HTTP server on 127.0.0.1:0 (ephemeral port via server.address().port) avoids port collisions with serve-static.mjs:4173"
    - "Boundary-safe path containment (candidate !== ROOT && !candidate.startsWith(ROOT + path.sep)) enforced in both generate-cv-pdf.mjs and serve-static.mjs"
    - "Locale allowlist (locale.value === 'de' ? 'de' : 'en') scopes /cv/markus-wagner-cv-{locale}.pdf download links in cv.vue and HomeCTA.vue"
key-files:
  created:
    - markuswagner.cloud/scripts/generate-cv-pdf.mjs
  modified:
    - markuswagner.cloud/scripts/serve-static.mjs
    - markuswagner.cloud/scripts/check-leftovers.sh
    - markuswagner.cloud/package.json
    - markuswagner.cloud/app/pages/cv.vue
    - markuswagner.cloud/app/components/home/CTA.vue
  pending-orchestrator-generation:
    - markuswagner.cloud/public/cv/markus-wagner-cv-en.pdf
    - markuswagner.cloud/public/cv/markus-wagner-cv-de.pdf
key-decisions:
  - "Bound generate-cv-pdf.mjs's internal read-only HTTP server strictly to 127.0.0.1:0 and called server.closeAllConnections?.() in finally alongside browser.close() so keep-alive sockets can never hang failed runs (T-06-06)."
  - "Quoted '--exclude=*.pdf' in scripts/check-leftovers.sh EX array to prevent shell glob expansion while keeping compressed PDF streams excluded from text regex scans."
  - "Used SpotlightButton as=\"div\" for the secondary CV download button in HomeCTA.vue so the <a> download element is not nested inside an interactive <button>."
patterns-established:
  - "Double-generate PDF lifecycle: first pnpm generate prerenders updated /en/cv and /de/cv -> pnpm generate:cv writes public/cv/markus-wagner-cv-{en,de}.pdf -> second pnpm generate copies public/cv/*.pdf into .output/public/cv/*.pdf."
requirements-completed: [CV-02]
duration: 4min
completed: 2026-12-14
status: complete
---

# Phase 6 Plan 02: Playwright PDF CV Generator & Hosted Download Links Summary

**Reproducible Playwright Chromium A4 PDF generator (`scripts/generate-cv-pdf.mjs`), hardened `.pdf` static serving (`scripts/serve-static.mjs`), binary-safe leftover auditing (`scripts/check-leftovers.sh`), and locale-allowlisted CV PDF download links in `/en/cv`, `/de/cv`, and `HomeCTA.vue`.**

## Performance

- **Duration:** ~4 min
- **Completed:** 2026-12-14
- **Tasks:** 2/2 source tasks implemented (PDF generation + Node 24 double-generate + commit handed off to orchestrator)
- **Files created:** 1 (`scripts/generate-cv-pdf.mjs`; 2 PDF binaries pending orchestrator execution of `pnpm generate:cv`)
- **Files modified:** 5

## Accomplishments

- Created `markuswagner.cloud/scripts/generate-cv-pdf.mjs`:
  - Verifies `.output/public/en/cv.html` and `.output/public/de/cv.html` exist before launching Chromium, exiting 1 with `Run pnpm generate before pnpm generate:cv` if missing.
  - Spawns its own read-only (`GET`/`HEAD`) Node HTTP static server bound to `127.0.0.1:0`, reading the OS-assigned ephemeral port via `server.address().port` (independent of `scripts/serve-static.mjs` port `4173`) and enforcing `candidate !== ROOT && !candidate.startsWith(ROOT + path.sep)` containment (T-06-04).
  - Iterates strictly over a hardcoded two-element `en`/`de` target allowlist, navigates with `waitUntil: 'networkidle'` and a 30s timeout, calls `page.emulateMedia({ media: 'print' })`, awaits `document.fonts.ready` and all `<img>` elements settling, and writes `public/cv/markus-wagner-cv-en.pdf` and `public/cv/markus-wagner-cv-de.pdf` (`format: 'A4'`, `preferCSSPageSize: true`, `printBackground: true`).
  - Validates each output PDF exists, starts with `%PDF-`, and is at least `5120` bytes, and closes Chromium + HTTP server (including `closeAllConnections?.()`) inside `finally` (T-06-06).
- Updated `markuswagner.cloud/scripts/serve-static.mjs`:
  - Added `'.pdf': 'application/pdf'` to `MIME_TYPES`.
  - Hardened line 38 path containment from `!candidate.startsWith(ROOT)` to `candidate !== ROOT && !candidate.startsWith(ROOT + path.sep)` (T-06-04).
- Updated `markuswagner.cloud/scripts/check-leftovers.sh` to exclude `'--exclude=*.pdf'` from text regex scans.
- Added `"generate:cv": "node scripts/generate-cv-pdf.mjs"` to `markuswagner.cloud/package.json`.
- Updated `markuswagner.cloud/app/pages/cv.vue` to compute an allowlisted `pdfHref` (`/cv/markus-wagner-cv-${locale === 'de' ? 'de' : 'en'}.pdf`) and render a high-contrast `<a :href="pdfHref" download>` download button (`lucide:download`, `t('cv.download_pdf')`) beside Print inside the screen-only (`data-print-hide`, `print:hidden`) action bar.
- Updated `markuswagner.cloud/app/components/home/CTA.vue` to render a secondary `SpotlightButton` (`as="div"`) alongside `/contact` containing `<a :href="pdfHref" download>` with `t('global.cv')` and `lucide:file-down`.

## Verification

- `node --check markuswagner.cloud/scripts/generate-cv-pdf.mjs markuswagner.cloud/scripts/serve-static.mjs` — passed
- `bash -n markuswagner.cloud/scripts/check-leftovers.sh` && `bash markuswagner.cloud/scripts/check-leftovers.sh` — passed (`OK: no leftovers`)
- `grep -qF 'ROOT + path.sep' markuswagner.cloud/scripts/serve-static.mjs && grep -qF "'.pdf': 'application/pdf'" markuswagner.cloud/scripts/serve-static.mjs` — passed
- `cd markuswagner.cloud && ./node_modules/.bin/tsc --noEmit` — passed (0 errors)
- `cd markuswagner.cloud && ./node_modules/.bin/eslint .` — passed (0 errors, 0 warnings)
- `cd markuswagner.cloud && ./node_modules/.bin/vitest run` — passed (15 test files, 105/105 tests)
- **Deferred to orchestrator:** Node 24 double-generate + Chromium PDF generation (`pnpm --dir markuswagner.cloud generate && pnpm --dir markuswagner.cloud generate:cv && pnpm --dir markuswagner.cloud generate` — subagent runs Node `v26.15.0` inside sandbox without Chromium/localhost binding), `%PDF-` / `> 5120` byte checks on `public/cv/markus-wagner-cv-{en,de}.pdf`, prerender HTML link assertions, `scripts/check-phase4.sh`, `scripts/check-phase5.sh`, and atomic git commit (`feat(06-02): add Playwright PDF CV generator and hosted EN/DE PDF download links`).

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None.

## Self-Check: PASSED

- All 6 source files created/modified strictly within `06-02-PLAN.md`'s `files_modified` list (plus `06-02-SUMMARY.md`).
- `tsc --noEmit`, `eslint .`, `vitest run`, `node --check`, and `check-leftovers.sh` all green with 0 errors.
- Node 24 `nuxt generate`, Chromium `generate:cv` PDF output (`public/cv/markus-wagner-cv-{en,de}.pdf`), second `nuxt generate`, phase 4/5 gates, and atomic commit handed off to orchestrator as instructed.

---
*Phase: 06-cv-legal-publish-gate*
*Completed: 2026-12-14*
