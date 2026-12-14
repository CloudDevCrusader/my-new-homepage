---
phase: 06-cv-legal-publish-gate
verified: 2026-12-14
status: passed_with_owner_signoff_pending
requirements: [CV-01, CV-02, LEGAL-01, LEGAL-02]
---

# Phase 6: CV, Legal & Publish Gate — Verification Report

## Verdict

**PASSED (automated gates 100% green; human owner sign-off tracked in `PUBLISH-CHECKLIST.md` before live go-live).**

## Goal-Backward Verification

| # | Success Criterion | Status | Evidence |
|---|---|---|---|
| 1 | `/cv` and `/de/cv` print cleanly to a CV layout | PASS | `app/pages/cv.vue`, `public/cv/index.html` (`/cv` → `/en/cv`), `@page` A4 & `@media print` in `app/assets/style/main.css` (chrome hidden, light background, zero `attr(href)` expansion); verified by `check-phase6.sh` & Playwright `phase6.spec.ts` (`emulateMedia({ media: 'print' })`). |
| 2 | A downloadable PDF CV is hosted for each language | PASS | `scripts/generate-cv-pdf.mjs` (`pnpm generate:cv`) produced `public/cv/markus-wagner-cv-en.pdf` & `markus-wagner-cv-de.pdf` (2.3 MB each, `%PDF-`), copied to `.output/public/cv/`, linked from `/en/cv`, `/de/cv`, `/en`, `/de`; verified by `check-phase6.sh` & Playwright HTTP 200 `application/pdf` test. |
| 3 | Impressum and Datenschutz pages are reachable from the footer in both languages | PASS | `app/pages/impressum.vue`, `app/pages/datenschutz.vue`, `i18n/locales/{en,de}/legal.json` (11 symmetric `[OWNER TODO: ...]` placeholders, zero fabricated PII), footer `NuxtLinkLocale` nav in `LayoutFooter.vue`; verified by `check-phase6.sh` & Playwright E2E. |
| 4 | Publish gate checklist records PII review, client/logo clearance, and `notion-export/` tracking decision | PASS (awaiting human sign-off) | `.planning/phases/06-cv-legal-publish-gate/PUBLISH-CHECKLIST.md` created with full per-employer/client/logo NDA table, legal placeholder tracker, PII allowlist summary, and `notion-export/` (57 tracked files) binary decision options. |

## Verification Stack Executed

- `tsx importer/cli.ts`: 24 pages, 28 assets, `integrity: ok`
- `vitest run`: **15/15** test files, **105/105** tests passed (including `pii.test.ts`)
- `tsc --noEmit`: 0 errors
- `eslint .`: 0 errors
- `nuxt generate` (Node 24): 121 routes prerendered
- `scripts/check-phase4.sh`, `scripts/check-phase5.sh`, `scripts/check-phase6.sh`: all passed
- `playwright test`: **73 passed, 0 failed** (desktop `1280×800` + mobile `375×812`)
- Importer idempotency: `idempotent: ok`
