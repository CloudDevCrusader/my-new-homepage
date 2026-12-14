---
phase: 06-cv-legal-publish-gate
plan: 03
subsystem: ui
tags: [nuxt, i18n, legal, impressum, datenschutz, ddg, dsgvo, gdpr, seo]
requires:
  - phase: 05-i18n
    provides: "Bilingual EN/DE locale routing, useLocaleHead hreflang/canonical metadata, and i18n messages registration"
  - phase: 06-cv-legal-publish-gate
    provides: "CV route (/en/cv, /de/cv) and print-hidden LayoutFooter wrapper from Plan 06-01/06-02"
provides:
  - "Bilingual German § 5 DDG (formerly § 5 TMG) & § 18 Abs. 2 MStV Impressum page at /en/impressum and /de/impressum"
  - "Bilingual DSGVO / GDPR Privacy Policy page at /en/datenschutz and /de/datenschutz"
  - "Localized LayoutFooter navigation linking to /cv, /impressum, and /datenschutz via NuxtLinkLocale on every page"
  - "Nitro prerender registration for /en/impressum, /de/impressum, /en/datenschutz, and /de/datenschutz"
affects: [06-04-phase6-gate, publish-checklist]
actuals:
  tokens: 8030
  tasks: 2
  commits: 0
tech-stack:
  added: []
  patterns:
    - "Keyed i18n objects (avoiding vue-i18n array AST tm/rt quirks) for deterministic SSR/SSG rendering of DSGVO data subject rights lists"
    - "Explicit [OWNER TODO: ...] placeholders paired with an amber pre-publish reminder banner so unconfirmed personal/legal details are never fabricated and cannot be missed before launch"
    - "Allowlisted mailto: link sourced exclusively from appConfig.profile.email (jobsearch@markuswagner.cloud) with zero raw https:// link text or phone patterns"
key-files:
  created:
    - markuswagner.cloud/app/pages/impressum.vue
    - markuswagner.cloud/app/pages/datenschutz.vue
    - markuswagner.cloud/i18n/locales/en/legal.json
    - markuswagner.cloud/i18n/locales/de/legal.json
  modified:
    - markuswagner.cloud/app/components/layout/Footer.vue
    - markuswagner.cloud/i18n/locales/messages.ts
    - markuswagner.cloud/nuxt.config.ts
key-decisions:
  - "Used explicit keyed entries under legal.datenschutz.rights.items (access, rectification, erasure, restriction, portability, objection, withdrawal) instead of JSON arrays so t() yields plain strings reliably across SSR and prerendering."
  - "Kept all unverified personal/legal fields (summonable address, postal code/city, second rapid electronic contact channel, optional VAT ID, § 18 Abs. 2 MStV address, Vercel DPA/region, Resend production status/DPA, and optional state supervisory authority) as explicit [OWNER TODO: ...] markers rather than fabricating any personal PII (T-06-07, T-06-08)."
  - "Avoided 'analytics.' phrasing (used 'web tracking' / 'Reichweitenmessung') and excluded all phone/URL patterns so scripts/check-leftovers.sh and tests/importer/pii.test.ts remain green."
patterns-established:
  - "Static authored legal pages emit robots: 'index, follow' via useSeoMeta while inheriting locale hreflang/canonical tags from layouts/default.vue."
requirements-completed: [LEGAL-01]
duration: 4min
completed: 2026-12-14
status: complete
---

# Phase 6 Plan 03: Bilingual Impressum & Datenschutz Legal Pages and Footer Links Summary

**Bilingual `/en/impressum`, `/de/impressum`, `/en/datenschutz`, and `/de/datenschutz` legal template pages following German § 5 DDG (formerly § 5 TMG), § 18 Abs. 2 MStV, and DSGVO/GDPR with explicit `[OWNER TODO: ...]` placeholders, plus localized `LayoutFooter` links to `/cv`, `/impressum`, and `/datenschutz`.**

## Performance

- **Duration:** ~4 min
- **Completed:** 2026-12-14
- **Tasks:** 2/2 implemented
- **Files created:** 4
- **Files modified:** 3

## Accomplishments

- Created symmetric EN and DE legal translation catalogs in `markuswagner.cloud/i18n/locales/en/legal.json` and `markuswagner.cloud/i18n/locales/de/legal.json` (63 symmetric keys each) and registered `legal` in `markuswagner.cloud/i18n/locales/messages.ts`.
  - Embedded 11 explicit `[OWNER TODO: ...]` markers per locale covering summonable street address (§ 5 Abs. 1 Nr. 1 DDG), postal code & city, second rapid electronic contact channel (§ 5 Abs. 1 Nr. 2 DDG), optional VAT ID (§ 27a UStG), § 18 Abs. 2 MStV responsible address, Vercel hosting region/DPA/transfer safeguards, Resend contact form production status/DPA/retention, and optional competent German state supervisory authority.
  - Strictly avoided fabricated addresses, phone numbers (`tel:`, `+49`, `0049`, `+33`), raw `https://` URLs, and leftover patterns (`cal.com`, `analytics.`).
- Created `markuswagner.cloud/app/pages/impressum.vue` and `markuswagner.cloud/app/pages/datenschutz.vue` using the shared `mx-auto mt-4 flex max-w-4xl flex-col gap-6 p-7 sm:mt-20` layout, `font-newsreader` italic H1, `<Divider />`, amber-bordered pre-publish reminder banner (`t('legal.draft_notice')`), allowlisted `mailto:${appConfig.profile.email}` contact link, semantic `<section>` blocks, `<NuxtLinkLocale>` cross-links (`/datenschutz`, `/impressum`, `/`), and `useSeoMeta` with `robots: 'index, follow'`.
- Updated `markuswagner.cloud/app/components/layout/Footer.vue` with a localized `<nav>` (`:aria-label="$t('legal.footer_nav_label')"`) exposing `<NuxtLinkLocale>` links to `/cv`, `/impressum`, and `/datenschutz` alongside the existing `<Logo />` and copyright notice.
- Added `'/en/impressum'`, `'/de/impressum'`, `'/en/datenschutz'`, and `'/de/datenschutz'` to `nitro.prerender.routes` in `markuswagner.cloud/nuxt.config.ts`.

## Verification

- `cd markuswagner.cloud && ./node_modules/.bin/tsc --noEmit` — passed (0 errors)
- `cd markuswagner.cloud && ./node_modules/.bin/eslint .` — passed (0 errors, 0 warnings)
- `cd markuswagner.cloud && ./node_modules/.bin/vitest run` — passed (15 test files, 105/105 tests including `tests/importer/pii.test.ts`)
- `cd markuswagner.cloud && bash scripts/check-leftovers.sh` — passed (`OK: no leftovers`)
- Node symmetry & pattern check confirmed 63 symmetric EN/DE keys, 11 `[OWNER TODO: ...]` placeholders per locale, and zero forbidden matches (`tel:`, `+49`, `0049`, `+33`, `https://`, `cal.com`, `analytics.`).
- **Deferred to orchestrator:** Node 24 `pnpm generate`, prerender artifact checks (`.output/public/{en,de}/{impressum,datenschutz}.html`, footer links in `en.html`/`de.html`), `scripts/check-phase4.sh`, `scripts/check-phase5.sh`, and atomic git commit (`feat(06-03): add bilingual Impressum and Datenschutz pages with footer links`).

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

Intentional pre-publish owner placeholders (required by LEGAL-01, T-06-07, and T-06-08 — must be filled in by the site owner before going live and tracked by `PUBLISH-CHECKLIST.md` in Plan 06-04):

- `markuswagner.cloud/i18n/locales/en/legal.json` and `markuswagner.cloud/i18n/locales/de/legal.json`: `[OWNER TODO: ...]` placeholders for summonable street address, postal code & city, second rapid electronic contact channel, optional VAT ID, § 18 Abs. 2 MStV address, Vercel hosting region/DPA, Resend contact form production status/DPA, and optional state supervisory authority.

## Self-Check: PASSED

- All 7 planned files created/modified inside `markuswagner.cloud/` (plus this summary file; zero out-of-scope file modifications).
- `tsc --noEmit`, `eslint .`, `vitest run`, and `bash scripts/check-leftovers.sh` all green with 0 errors.
- Prerender generation (`nuxt generate` on Node 24), generated-HTML verification, and atomic git commit handed off to orchestrator as instructed.

---
*Phase: 06-cv-legal-publish-gate*
*Completed: 2026-12-14*
