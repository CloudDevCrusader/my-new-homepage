---
phase: 06-cv-legal-publish-gate
plan: 01
subsystem: ui
tags: [nuxt, i18n, cv, print-css, a4, seo]
requires:
  - phase: 05-i18n
    provides: "Localized imported content queries (queryImportedListWithSource, queryImportedProjectsWithSource), layout-level useLocaleHead hreflang/canonical metadata, and DE fallback noindex convention"
provides:
  - "Print-optimized bilingual CV page at /en/cv and /de/cv assembled strictly from imported Notion collections"
  - "Static /cv redirect to /en/cv via public/cv/index.html"
  - "Localized CV navigation entry with 375px-safe 7-item mobile navbar spacing"
  - "@page A4 and @media print high-contrast light-on-white print stylesheet with chrome hiding and URL-expansion suppression"
affects: [06-02-pdf-generation, 06-04-phase6-gate, e2e]
actuals:
  tokens: 6527
  tasks: 2
  commits: 0
tech-stack:
  added: []
  patterns:
    - "Minimark AST slicing in cv.vue strips redundant external docs.google.com resume paragraphs and orphaned leading <hr> before ContentRenderer"
    - "Per-type contact scheme allowlist (mailto:, tel:, https?://) paired with URL-label guard renders email values for print readability and labels (e.g., LinkedIn) for URL contacts"
    - "Dedicated @page A4 and @media print cascade overrides dark-mode tokens to light-on-white ink and suppresses a::after URL expansion"
key-files:
  created:
    - markuswagner.cloud/app/pages/cv.vue
    - markuswagner.cloud/i18n/locales/en/cv.json
    - markuswagner.cloud/i18n/locales/de/cv.json
    - markuswagner.cloud/public/cv/index.html
  modified:
    - markuswagner.cloud/app/assets/style/main.css
    - markuswagner.cloud/app/layouts/default.vue
    - markuswagner.cloud/app/app.vue
    - markuswagner.cloud/app/components/layout/Navbar.vue
    - markuswagner.cloud/app/utils/useNavigation.ts
    - markuswagner.cloud/i18n/locales/en/navigation.json
    - markuswagner.cloud/i18n/locales/de/navigation.json
    - markuswagner.cloud/i18n/locales/messages.ts
    - markuswagner.cloud/nuxt.config.ts
key-decisions:
  - "Loaded all six imported CV collections in parallel via Promise.all inside a single useAsyncData call so SSR prerendering and fallback detection remain atomic."
  - "Filtered redundant docs.google.com resume paragraphs and any orphaned leading <hr> from skills Minimark AST rather than modifying generated markdown."
  - "Explicitly suppressed a::after and a[href]::after inside .cv-sheet under @media print so raw URLs never expand in browser print or Playwright PDF output."
  - "Kept screen-only toolbar with Print button and reserved space alongside it for the Plan 06-02 hosted PDF download action."
patterns-established:
  - "Print chrome hiding combines Tailwind print:hidden on layout/app components with defense-in-depth CSS hiding in main.css (@media print)."
requirements-completed: [CV-01]
duration: 6min
completed: 2026-12-14
status: complete
---

# Phase 6 Plan 01: Bilingual Printable CV Page & Print Stylesheet Summary

**Bilingual `/en/cv` and `/de/cv` CV route populated from imported Notion collections with Minimark skills filtering, scheme-guarded contact rendering, `/cv` static redirect, 7-item mobile navbar spacing, and high-contrast A4 `@media print` stylesheet.**

## Performance

- **Duration:** ~6 min
- **Completed:** 2026-12-14
- **Tasks:** 2/2 implemented
- **Files created:** 4
- **Files modified:** 9

## Accomplishments

- Created `markuswagner.cloud/app/pages/cv.vue` assembling profile, experience, selected company projects, skills, education, and certifications strictly from `useImported.ts` (`queryImportedListWithSource` and `queryImportedProjectsWithSource`).
  - Applied per-type scheme guard (`mailto:`, `tel:`, `https?://`) mirroring `HomeSocial.vue` (T-06-01), displaying `item.value` for email (`jobsearch@markuswagner.cloud`) and `item.label` (`LinkedIn`) for URL contacts — never raw `https://` strings.
  - Filtered redundant `docs.google.com` resume paragraphs and any orphaned leading `<hr>` from `skills.md` Minimark AST before passing to `<ContentRenderer>` (preserving `v-html`-free sanitization per T-06-02).
  - Emitted `useSeoMeta` with `robots: () => (hasFallback.value ? 'noindex, follow' : 'index, follow')`.
  - Added a screen-only (`data-print-hide`, `print:hidden`) toolbar with client-guarded `window.print()` button and reserved room for Plan 06-02's hosted PDF download button.
- Added localized EN/DE `cv.json` and `navigation.json` entries, registered `cv` in `i18n/locales/messages.ts`, extended `useNavigation.ts` with the `cv` link (`lucide:file-text`), and updated `Navbar.vue` responsive classes (`max-w-full`, `justify-center gap-0.5 sm:gap-1.5`, `px-2 py-1.5 sm:px-3.5`) for 375px mobile fit across all 7 items.
- Created `markuswagner.cloud/public/cv/index.html` static redirect to `/en/cv` (T-06-03) and registered `'/en/cv'` and `'/de/cv'` in `nitro.prerender.routes` inside `nuxt.config.ts`.
- Added `print:hidden` and `print:mt-0` to site chrome in `app/layouts/default.vue` and `app/app.vue`, and added `@page { size: A4; margin: 14mm 16mm; }` plus a comprehensive `@media print` light-on-white stylesheet in `app/assets/style/main.css` with pagination hygiene (`break-after: avoid`, `break-inside: avoid`, `orphans: 3`, `widows: 3`), bounded print images (`max-height: 24mm`), and explicit `a::after, a[href]::after { content: none !important; }`.

## Verification

- `cd markuswagner.cloud && ./node_modules/.bin/tsc --noEmit` — passed (0 errors)
- `cd markuswagner.cloud && ./node_modules/.bin/eslint .` — passed (0 errors, 0 warnings)
- `cd markuswagner.cloud && ./node_modules/.bin/vitest run` — passed (15 test files, 105/105 tests including `pii.test.ts`)
- **Deferred to orchestrator:** `pnpm generate` (requires Node 24; subagent environment runs Node `v26.15.0`), prerender artifact checks (`.output/public/en/cv.html`, `.output/public/de/cv.html`, `.output/public/cv/index.html`), `scripts/check-phase4.sh`, `scripts/check-phase5.sh`, and atomic git commit (`feat(06-01): add bilingual printable CV page and print stylesheet`).

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None.

## Self-Check: PASSED

- All 13 planned files created/modified inside `markuswagner.cloud/` (zero out-of-scope file modifications).
- `tsc --noEmit`, `eslint .`, and `vitest run` all green with 0 errors.
- Prerender generation (`nuxt generate` on Node 24) and atomic git commit handed off to orchestrator as requested.

---
*Phase: 06-cv-legal-publish-gate*
*Completed: 2026-12-14*
