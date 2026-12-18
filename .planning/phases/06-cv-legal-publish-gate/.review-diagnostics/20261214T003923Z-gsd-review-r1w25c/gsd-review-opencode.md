I have all the evidence needed. The DE profile (content/de/profile/profile.md:6-14) confirms allowlisted email+LinkedIn only, no phone, and `education.md:19` uses the human-readable "View on Google Maps" label. Now I'll write the complete structured review.

# Cycle 2 Cross-AI Plan Review — Phase 6 (06-01 through 06-04)

## Scope and method

This is a **read-only** review of the revised Cycle 2 plans against (a) the seven Cycle 1 findings (2 HIGH + 5 MEDIUM) recorded in `.planning/phases/06-cv-legal-publish-gate/06-REVIEWS.md` and (b) the live `markuswagner.cloud/` codebase. No files were created, modified, or deleted.

Key baseline fact confirmed by inspection: **none of the Phase 6 artifacts exist yet** — `cv.vue`, `impressum.vue`, `datenschutz.vue`, `scripts/generate-cv-pdf.mjs`, `scripts/check-phase6.sh`, `tests/e2e/phase6.spec.ts`, and `public/cv/` are all absent. Every Phase 6 change is purely additive/to-be-built per the plans, so there are zero current regressions; the review judges whether the plans' *specified mechanisms* correctly resolve Cycle 1 and are executable against the real codebase.

Verified source-grounded facts used throughout (all checked against the live tree):
- `content/en/profile/profile.md:6-14` — contact allowlist: email `jobsearch@markuswagner.cloud` + LinkedIn (`value` is the raw `https://` LinkedIn URL at line 13, `label: LinkedIn`); no phone.
- `content/de/profile/profile.md:6-14` — DE override carries the same allowlisted contact; no phone.
- `content/en/skills/skills.md:9-11` — two `docs.google.com` resume links (`[Resume available via Google Drive](...)`, `[Open Google Document](...)`).
- `content/en/education/education.md:19` — `[View on Google Maps](https://goo.gl/maps/...)` (human-readable anchor label, not raw URL text).
- `app/components/home/Social.vue:17-25` — `safeHref()` per-type scheme guard (`mailto:`/`tel:`/`https?://`).
- `app/components/home/Intro.vue:28-35` — existing minimark `body.value` slicing precedent (`.find()` for a `'p'` node).
- `app/pages/experience.vue:7-11` — `useSeoMeta` robots convention `robots: () => hasFallback ? 'noindex, follow' : 'index, follow'`.
- `app/composables/useImported.ts:25-37` — `queryImportedListWithSource` + `hasFallback`; `:79-81` — `queryImportedProjectsWithSource(locale, 'company')`.
- `schemas/content-frontmatter.ts:7` — `CONTENT_TYPES` = `['experience','education','skills','certifications','project','profile']`; `:27-31` — experience fields `from`/`to`/`company`/`position`/`kind`; `:16-19` — project fields `kind`/`milestone`/`tags`/`technologies`.
- `app/components/layout/Navbar.vue:24,25,34,48` — current `px-3`, `header.rounded-full`, `nav justify-around gap-1`, `NuxtLink px-3 py-1.5 sm:px-3.5`.
- `app/utils/useNavigation.ts:4` — `Navigation['key']` has no `'cv'`; `:13-50` — six entries, no `cv`.
- `app/components/layout/Footer.vue:1-11` — only `<Logo />` + copyright; no `<nav>`.
- `app/layouts/default.vue:13-18` — no `print:hidden` on `SettingsLanguageToggle`/`LayoutNavbar`/slot wrapper.
- `app/app.vue:13,19` — `LayoutScrollToTop`/`DotPattern` with no `print:hidden`.
- `app/assets/style/main.css:1-71` — no `@page`, no `@media print`.
- `nuxt.config.ts:59` — `prerender.routes` has no `/cv`, `/impressum`, `/datenschutz` routes.
- `i18n/locales/messages.ts:13-26` — registers `navigation/contact/global/writing` only; no `cv`/`legal`.
- `i18n/locales/en/navigation.json` & `:de/navigation.json` — no `cv` key.
- `i18n/locales/en/global.json:17` / `de/global.json:17` — `cv: "Download resume"` / `"Lebenslauf herunterladen"` already exist.
- `scripts/serve-static.mjs:7` — `PORT = 4173`; `:38` — `if (!candidate.startsWith(ROOT))` (unhardened); `:9-27` — `MIME_TYPES` with no `.pdf`.
- `scripts/check-phase5.sh:5-47` — `assert_absent`/`assert_count_once`/`fail`/`pass`/`set -euo pipefail`/`cd`; `:50` — `NOINDEX_META_RE`; `:149-158` — `HREFLANG_SAMPLES`; `:189-195` — `NOINDEX_REQUIRED`; `:209-219` — `NOINDEX_FORBIDDEN` (none include Phase 6 routes).
- `scripts/check-leftovers.sh:9-12` — `EX` array has no `--exclude=*.pdf`; `:27` — `analytics\.` trap.
- `scripts/check-idempotent.sh:6-13` — idempotency is benign (runs `import:notion` + `git diff --exit-code`).
- `playwright.config.ts:3,35` — E2E `webServer` runs `serve-static.mjs` on `PORT=4173`; `:7,16-33` — `testDir ./tests/e2e`, desktop/mobile projects (mobile = 375px).
- `tests/e2e/portfolio.spec.ts:101-110` — raw-URL check `/^https?:\/\//i` on `<a>` textContent; `:167-181` — hreflang test.
- `git ls-files notion-export | wc -l = 57`; `.gitignore` does not ignore `notion-export/`.

---

## ## 06-01

### Summary

Plan 06-01 (Wave 1) delivers CV-01: the bilingual printable `/en/cv` and `/de/cv` routes, the static `/cv` redirect, the `@page`/`@media print` stylesheet, the CV navigation entry, and the EN/DE i18n messages. The design is coherent and correctly traces to live composables (`queryImportedListWithSource`, `queryImportedProjectsWithSource` in `app/composables/useImported.ts`), conventions (SEO robots from `app/pages/experience.vue:10`), and patterns (`public/index.html` redirect at `:4-7`, `safeHref` guard from `Social.vue:17-25`, minimark slicing from `Intro.vue:28-35`). None of the artifacts exist yet, but every extension point the plan modifies is real and accurately referenced.

### Cycle 1 Findings Verification

| Cycle 1 finding | Verdict | Evidence |
|-----------------|---------|----------|
| HIGH #1 — CV link-label / raw-URL & external Google Docs conflict | **FULLY RESOLVED** in plan content | `06-01-PLAN.md` `must_haves` (truth 4) specifies email renders `item.value` (`jobsearch@markuswagner.cloud`) while URL contacts render `item.label` (`LinkedIn`) and never raw `item.value`; Task 1 behavior/action implements the `safeHref` guard + label helper mirroring `Social.vue:17-25`; Task 1 filters `docs.google.com` paragraphs (+ orphaned leading `<hr>`) from `skills.md:9-11` minimark mirroring `Intro.vue:28-35`; Task 2 forbids `a[href]::after` `attr(href)` expansion (`a::after { content: none !important; }` in `.cv-sheet`). Confirmed against live source: `content/en/profile/profile.md:13` (LinkedIn `value` is raw `https://`), `skills.md:9-11` (two `docs.google.com` links), `education.md:19` (human-readable "View on Google Maps" label). |
| HIGH #2 — Phase 5 vs Phase 6 gate boundary for `noindex`/`hreflang` | **FULLY RESOLVED** in plan content | `must_haves` (truth 5) and Task 1 behavior explicitly document that `scripts/check-phase5.sh` stays frozen on Phase 5 routes while `scripts/check-phase6.sh` (Plan 06-04) owns all `hreflang`/`noindex` assertions for `/en/cv`, `/de/cv`, and all four legal routes. Confirmed `check-phase5.sh:149-158`, `:189-195`, `:209-219` contain no Phase 6 routes today. |
| MEDIUM #1 — Navbar 375px mobile overflow with 7 nav items | **FULLY RESOLVED** in plan content | Task 1 behavior/action specifies exact `Navbar.vue` responsive classes: `<header class="max-w-full rounded-full">`, `<nav>` from `justify-around gap-1` to `max-w-full justify-center gap-0.5 sm:gap-1.5`, `<NuxtLink>` padding `px-3 py-1.5 sm:px-3.5` → `px-2 py-1.5 sm:px-3.5`. Confirmed current state at `Navbar.vue:24,25,34,48` differs (needs the plan's changes). |

Note: the `useNavigation.ts` missing `'cv'` key (`useNavigation.ts:4`) and `messages.ts` missing `cv`/`legal` namespaces (`messages.ts:13-26`) are **planned additions**, not open concerns — the plan creates them.

### Strengths

- Correctly reuses `queryImportedListWithSource` for `profile`/`experience`/`skills`/`education`/`certifications` — all six types exist in `CONTENT_TYPES` at `schemas/content-frontmatter.ts:7`, plus `queryImportedProjectsWithSource(locale, 'company')` at `useImported.ts:79`.
- Correctly references `appConfig.profile.name` / `appConfig.profile.job` defined at `app/app.config.ts:6-7`; `profile.email:8` = `jobsearch@markuswagner.cloud`.
- Correctly mirrors `useSeoMeta` robots convention from `experience.vue:10` (`robots: () => ...hasFallback ? 'noindex, follow' : 'index, follow'`).
- Correctly mirrors `public/index.html:4-7` meta-refresh + canonical redirect pattern for `public/cv/index.html`.
- Contact guard correctly handles `profile.md:13` (LinkedIn raw `https://` `value`) by rendering `item.label` instead — aligned with `contact-allowlist.json` (email + LinkedIn only, no phone).
- Gate boundary explicitly documented: `check-phase5.sh` frozen on Phase 5; `check-phase6.sh` owns Phase 6 SEO/`hreflang`/`noindex`.

### Concerns

**MEDIUM — `cv.vue` skills minimark filtering is underspecified against the actual AST.** The plan requires filtering paragraph nodes containing `docs.google.com` anchors from `skillsDoc.body.value` plus an orphaned leading `<hr>`, but does not pin the exact minimark node shape (anchor represented as `['a', {href}, ...children]` inside a `['p', {...}, [...] ]` paragraph). The only existing precedent, `Intro.vue:28-35`, does a `.find()` for a `'p'` node — it does *not* filter by anchor `href`. If `cv.vue`'s filter misses a `docs.google.com` paragraph, raw Google Drive links would render on `/cv` and the 06-04 E2E `a[href*="docs.google.com"]` count-0 assertion would fail (regressing HIGH #1). Live source: `content/en/skills/skills.md:9-11` contains the two target links.

### Suggestions

- Pin the exact minimark node shape in the `cv.vue` action (e.g., "filter `body.value` entries where `node[0] === 'p'` and any child `['a', {href}]` has `href` containing `docs.google.com`; then drop a leading `['hr', ...]` if present") so the implementer can match it against `Intro.vue:28-35` and the actual imported AST.

### Risk Assessment

**MEDIUM.** Design is sound and traces to real composables/conventions; all three Cycle 1 findings touching 06-01 are fully resolved in plan content. Residual risk is the underspecified minimark filtering (MEDIUM execution risk) and the fact that zero artifacts exist yet (purely additive, no current regressions).

---

## ## 06-02

### Summary

Plan 06-02 (Wave 2) delivers CV-02: the Playwright-based `scripts/generate-cv-pdf.mjs` PDF generator, `.pdf` MIME support + path-containment hardening in `scripts/serve-static.mjs`, the `generate:cv` package script, committed EN/DE PDFs under `public/cv/`, and PDF download links wired into `cv.vue` and `HomeCTA.vue`. It depends on 06-01 (prerendered `/en/cv`, `/de/cv` must exist before PDF generation). None of the artifacts exist yet; every referenced extension point is real and accurately described.

### Cycle 1 Findings Verification

| Cycle 1 finding | Verdict | Evidence |
|-----------------|---------|----------|
| MEDIUM #2 — Harden `serve-static.mjs:38` path containment with `+ path.sep` | **FULLY RESOLVED** in plan content | Task 1 behavior/action hardens line 38 from `if (!candidate.startsWith(ROOT))` to `if (candidate !== ROOT && !candidate.startsWith(ROOT + path.sep))`, matching `generate-cv-pdf.mjs`; threat model `T-06-04` restates it. Confirmed live `serve-static.mjs:7` (`PORT=4173`), `:38` (currently unhardened `!candidate.startsWith(ROOT)`), `:9-27` (no `.pdf` MIME). |
| MEDIUM #3 — Clarify ephemeral port `0` vs fixed port `4173` | **FULLY RESOLVED** in plan content | Task 1 behavior/action explicitly states `generate-cv-pdf.mjs` spawns its own internal `http.createServer` bound to `127.0.0.1` on ephemeral port `0`, reads the port via `server.address().port`, and is independent of `serve-static.mjs:7` (fixed port `4173`). Threat model `T-06-04` restates the distinction. Confirmed `playwright.config.ts:3,35` (E2E webServer uses `serve-static.mjs` on `PORT=4173` — no collision since `generate:cv` and E2E run at different times). |
| MEDIUM #5 — `public/cv/` vs `.output/public/cv/` double-generate lifecycle & `check-phase6.sh` precondition | **FULLY RESOLVED** in plan content (shared with 06-04) | `must_haves` and Task 2 behavior document `public/cv/` as the committed PDF source written by `pnpm generate:cv`, with the second `pnpm generate` copying `public/cv/*.pdf` into `.output/public/cv/*.pdf`. Task 2 action runs `generate → generate:cv → generate`. Confirmed `public/cv/` is currently absent (to-be-created). |

Note: `.pdf` MIME missing from `serve-static.mjs:9-27`, `generate:cv` script missing from `package.json:6-20`, and `public/cv/` absence are **planned additions**, not open concerns.

### Strengths

- Correctly identifies `@playwright/test` already in `devDependencies` at `package.json:39` — no new npm packages (matches `T-06-SC` "accept" disposition).
- Correctly identifies `serve-static.mjs` as the server to reuse (`serve-static.mjs:65` binds `127.0.0.1`); hardcoded en/de allowlist in the generator prevents arbitrary route rendering.
- `fs.mkdirSync(..., { recursive: true })` for `public/cv/` and `%PDF-` + `> 5120` byte assertions are sound fail-closed checks.
- Double-generate ordering (`generate → generate:cv → generate`) correctly separates committed source (`public/cv/`) from deployed copy (`.output/public/cv/`).

### Concerns

None. All Cycle 1 findings touching 06-02 are fully resolved; no new contradictions introduced. (Execution risk: `generate-cv-pdf.mjs` is new code, but its design is well-specified and uses only existing dependencies.)

### Suggestions

- Have `generate-cv-pdf.mjs` read the actual port from `server.address().port` after `listen(0)` and pass that port to Playwright navigation (the plan already describes this; ensure the action implements it exactly as specified).
- Verify `page.pdf()` output picks up the `@media print`/`@page` CSS from 06-01 so the hosted PDF reflects the print layout.

### Risk Assessment

**LOW.** All three Cycle 1 findings touching 06-02 are fully resolved; dependencies correctly identified (no new npm packages); port and MIME/path-containment clarifications are explicit. Zero artifacts exist yet (additive, no regressions).

---

## ## 06-03

### Summary

Plan 06-03 (Wave 3) delivers LEGAL-01: bilingual Impressum (`/en/impressum`, `/de/impressum`) and Datenschutz (`/en/datenschutz`, `/de/datenschutz`) pages with explicit `[OWNER TODO: ...]` placeholders (no fabricated address/phone/tax ID), wired into `LayoutFooter` via `NuxtLinkLocale`, with `useSeoMeta` `robots: 'index, follow'` and prerender routes. The design is PII-safe by construction. None of the artifacts exist yet; every extension point is real and accurately referenced.

### Cycle 1 Findings Verification

| Cycle 1 finding | Verdict | Evidence |
|-----------------|---------|----------|
| HIGH #2 — Phase 5 vs Phase 6 gate boundary for `noindex`/`hreflang` (legal pages) | **FULLY RESOLVED** in plan content | `must_haves` (truth 3) and Task 1 behavior document that `scripts/check-phase5.sh` remains frozen on Phase 5 routes while `scripts/check-phase6.sh` (Plan 06-04) owns all SEO/`hreflang`/`noindex` assertions for all 6 Phase 6 routes including the four legal routes. Confirmed `check-phase5.sh:209-219` (`NOINDEX_FORBIDDEN`) has no legal pages today. |
| MEDIUM #4 — Clarify forward reference to `check-phase6.sh` in `T-06-07` | **FULLY RESOLVED** in plan content | Task 1 behavior and threat model `T-06-07` clarify that `tests/importer/pii.test.ts` (`pnpm test`) and direct generated-HTML phone-pattern grep checks execute during Plan 06-03, while the consolidated `scripts/check-phase6.sh` gate is delivered in Wave 4 Plan 06-04. Confirmed `pii.test.ts` exists and scans generated output; `check-phase6.sh` does not yet exist (to-be-created in 06-04). |

Note: `Footer.vue` missing nav links (`Footer.vue:1-11`), `nuxt.config.ts` missing legal/cv prerender routes (`nuxt.config.ts:56-60`), and `messages.ts` missing `legal` namespace (`messages.ts:13-26`) are **planned additions**, not open concerns.

### Strengths

- Correctly refuses to fabricate Markus Wagner's address, phone, or tax ID — uses explicit `[OWNER TODO: ...]` placeholders instead; uses only allowlisted `appConfig.profile.email` (`jobsearch@markuswagner.cloud`, `app/app.config.ts:8`) for the mailto link.
- Correctly identifies `NuxtLinkLocale` for cross-locale links (i18n `strategy: 'prefix'` at `nuxt.config.ts:86`).
- All referenced components exist: `SettingsLanguageToggle`, `DotPattern`, `LayoutFooter` (`Footer.vue`), `LayoutNavbar` (`Navbar.vue`), `LayoutScrollToTop` (`ScrollToTop.vue`), `Logo`.
- Pre-publish notice banner with `t('legal.draft_notice')` prevents shipping unresolved templates.
- Correctly respects `check-leftovers.sh:27` `analytics\.` trap — legal copy must avoid "analytics." followed by a period.
- `contact-allowlist.json` (email + LinkedIn only, no phone) and `content/de/profile/profile.md:6-14` (DE override, same allowlist, no phone) are consistent across plans.

### Concerns

**MEDIUM — `/de/cv` noindex is contingent on DE having no experience/skills/education/certifications/project content.** This technically originates in 06-01 but is enforced by `check-phase6.sh` in 06-04 and affects the legal-page gate boundary. Today `content/de/` contains only `profile/`, `1.index.md`, `4.about.md`, `5.contact.md` (no experience/skills/etc.), so `queryImportedListWithSource` returns `hasFallback: true` for DE CV sections → `/de/cv` emits `noindex`. If DE content is later added, `/de/cv` would become indexable and `check-phase6.sh`'s positive noindex check on `/de/cv` would break. Live source: `useImported.ts:35-36` computes `hasFallback`; confirmed `content/de/` structure by directory listing.

### Suggestions

- Add a comment in `check-phase6.sh` (06-04) noting that the `/de/cv` positive noindex assertion depends on `content/de/` lacking experience/skills/etc. content, so the gate is revisited if DE CV content is added.
- Verify `[OWNER TODO: ...]` placeholders render literally in generated HTML (the 06-03 verify step already greps for `[OWNER TODO:`).

### Risk Assessment

**MEDIUM.** Strong PII-safe design; both Cycle 1 findings touching 06-03 fully resolved. Residual risk is the `/de/cv` noindex fragility if DE content expands (MEDIUM) and the purely additive nature of the changes (no artifacts yet).

---

## ## 06-04

### Summary

Plan 06-04 (Wave 4) delivers LEGAL-02 and verifies CV-01/CV-02/LEGAL-01/LEGAL-02: the `PUBLISH-CHECKLIST.md` owner sign-off checklist, the fail-closed `scripts/check-phase6.sh` gate mirroring `check-phase5.sh` conventions, and the Playwright E2E suite `tests/e2e/phase6.spec.ts`. It depends on 06-02 and 06-03. None of the artifacts exist yet; every referenced convention and extension point is real and accurately described.

### Cycle 1 Findings Verification

| Cycle 1 finding | Verdict | Evidence |
|-----------------|---------|----------|
| HIGH #1 — CV link-label / raw-URL & external Google Docs conflict (E2E alignment) | **FULLY RESOLVED** in plan content | `must_haves` and Task 2 behavior align the raw-URL E2E check across all 6 routes with `portfolio.spec.ts:104-108` (`/^https?:\/\//i` on anchor text); add zero-count assertion for `a[href*="docs.google.com"]` on `/en/cv` and `/de/cv`; add print-mode `::after` check confirming no `http://`/`https://` URL injection (`getComputedStyle(a, '::after').content` across `.cv-sheet a`). Confirmed `portfolio.spec.ts:101-110` precedent and `content/en/skills/skills.md:9-11` (targets to be filtered by 06-01). |
| HIGH #2 — Phase 5 vs Phase 6 gate coverage boundary (explicit `noindex`/`hreflang` on all 6 Phase 6 routes) | **FULLY RESOLVED** in plan content | `must_haves` and Task 1 require `check-phase6.sh` to run `assert_absent "$NOINDEX_META_RE"` on `/en/cv`, `/en/impressum`, `/de/impressum`, `/en/datenschutz`, `/de/datenschutz`; positive noindex check on `/de/cv`; unique absolute `hreflang` (`en`, `de`, `x-default`) on all 6 Phase 6 routes. Gate boundary documented: `check-phase5.sh` frozen on Phase 5 routes (`HREFLANG_SAMPLES`, `NOINDEX_REQUIRED`, `NOINDEX_FORBIDDEN` unchanged); `check-phase6.sh` owns all Phase 6 assertions. Confirmed `check-phase5.sh:50` (`NOINDEX_META_RE`), `:149-158`, `:189-195`, `:209-219` contain no Phase 6 routes. |
| MEDIUM #5 — `public/cv/` vs `.output/public/cv/` double-generate lifecycle & `check-phase6.sh` precondition | **FULLY RESOLVED** in plan content (shared with 06-02) | Task 1 precondition states `.output/public` must contain a fresh static build from `pnpm generate` before running `check-phase6.sh`; action note says run `pnpm generate` first if `.output/public` is absent/stale. `check-phase6.sh` asserts both `public/cv/*.pdf` and `.output/public/cv/*.pdf` exist with `%PDF-` headers and `> 5120` bytes. Confirmed `public/cv/` currently absent (created by 06-01/06-02). |

### Strengths

- Correctly confirms `git ls-files notion-export` tracks 57 files (verified by running the command: 57).
- Correctly identifies `check-phase5.sh` conventions (`assert_absent`, `assert_count_once`, `fail`/`pass`, `set -euo pipefail`, `cd "$(dirname "$0")/.."`) — all present at `check-phase5.sh:5-47`.
- Correctly identifies `playwright.config.ts` `testDir: './tests/e2e'` with desktop/mobile projects (`:7, 16-33`) — `phase6.spec.ts` would be auto-discovered; `serve-static.mjs` is the E2E webServer (`:35`).
- Fail-closed design (`assert_absent` with `rc == 1` only, non-zero exit on any failure) correctly mirrors `check-phase5.sh`.
- `PUBLISH-CHECKLIST.md` sections well-grounded: `contact-allowlist.json` (2 entries, no phone), `content/en/experience/` (9 employers), `content/en/project/` (11 projects), `public/notion/`, `i18n/locales/{en,de}/legal.json`, and `git ls-files notion-export | wc -l` (57).
- `PUBLISH-CHECKLIST.md` path `../.planning/.../PUBLISH-CHECKLIST.md` resolves correctly from `check-phase6.sh` (which `cd`s to `markuswagner.cloud/` via `check-phase5.sh` convention).

### Concerns

**MEDIUM — `check-phase6.sh` does not yet exist and is cross-referenced by 06-03's threat model (`T-06-07`).** The plan creates it in 06-04 and 06-03's threat model now clarifies the forward reference, but until `check-phase6.sh` is authored and executed, the Phase 6 noindex/hreflang/PII gate is unverified. This is an ordering dependency, not a defect.

**LOW — E2E "zero raw `https://` visible link text" on legal pages requires `legal.json` content discipline.** The plan mandates legal pages contain zero raw `https://` visible link text (allowlisted contact is `mailto:`, not `https://`). If `legal.json` is written with a raw `https://` URL as visible anchor text, the 06-04 E2E check (mirroring `portfolio.spec.ts:104-108`) would fail. `legal.json` does not exist yet (to-be-created in 06-03).

### Suggestions

- In `check-phase6.sh`, assert `assert_absent` for `tel:` / `+49` / `0049` on generated legal HTML (the plan already lists this under Criterion 3) — this directly covers 06-03's PII concern during Plan 06-04 execution.
- Document in `PUBLISH-CHECKLIST.md` the exact remediation command for the `notion-export/` tracking decision (untrack + `.gitignore` + `git filter-repo`/BFG purge, or keep repo private), with the 57-file count as the baseline.

### Risk Assessment

**LOW.** Both Cycle 1 findings touching 06-04 are fully resolved; the gate design is sound and mirrors Phase 5 conventions; no new contradictions. Residual risk is ordering (06-04 depends on 06-01–06-03 completing first) and `legal.json` content discipline for the raw-URL E2E check (LOW).

---

## ## Cycle 1 Resolution Summary

All seven Cycle 1 findings (2 HIGH + 5 MEDIUM) are **FULLY RESOLVED** in the revised PLAN.md content. No finding remains PARTIALLY or UNRESOLVED at the plan level.

| # | Severity | Finding | Plans touched | Final status | Key evidence |
|---|----------|---------|---------------|--------------|--------------|
| 1 | HIGH | CV link-label / raw-URL & external Google Docs link conflict (`profile.md:13`, `attr(href)` in print, `docs.google.com` `skills.md:9-11`) | 06-01, 06-04 | **FULLY RESOLVED** | `06-01` must_haves/truth 4 + Task 1&2 (`item.value` for email, `item.label` for URL; filter `docs.google.com` + orphaned `<hr>`; forbid `attr(href)` via `a::after { content: none !important; }`); `06-04` E2E aligned to `portfolio.spec.ts:104-108`, zero `docs.google.com`, print `::after` check. Live: `profile.md:13`, `skills.md:9-11`, `education.md:19`, `Social.vue:17-25`. |
| 2 | HIGH | Phase 5 vs Phase 6 gate coverage boundary for CV & legal `noindex`/`hreflang` | 06-01, 06-03, 06-04 | **FULLY RESOLVED** | Documented `check-phase5.sh` frozen on Phase 5 routes; `check-phase6.sh` owns all 6 Phase 6 routes (`/en/cv`, `/de/cv`, `/en/impressum`, `/de/impressum`, `/en/datenschutz`, `/de/datenschutz`); explicit `assert_absent "$NOINDEX_META_RE"` on `/en/cv` + 4 legal pages, positive noindex on `/de/cv`, unique hreflang on all 6. Live: `check-phase5.sh:50,149-158,189-195,209-219` (no Phase 6 routes). |
| 3 | MEDIUM | Navbar 375px mobile overflow contingency with 7 nav items | 06-01 | **FULLY RESOLVED** | Exact `Navbar.vue` classes: `max-w-full`, `justify-center gap-0.5 sm:gap-1.5`, `px-2 py-1.5 sm:px-3.5`. Live: `Navbar.vue:24,25,34,48` (currently `px-3`, `justify-around gap-1`). |
| 4 | MEDIUM | Harden `serve-static.mjs:38` path containment with `+ path.sep` | 06-02 | **FULLY RESOLVED** | `candidate !== ROOT && !candidate.startsWith(ROOT + path.sep)` in action, verify, threat model `T-06-04`. Live: `serve-static.mjs:38` (currently unhardened). |
| 5 | MEDIUM | Clarify ephemeral port `0` (`server.address().port`) vs fixed port `4173` | 06-02 | **FULLY RESOLVED** | `generate-cv-pdf.mjs` own ephemeral `127.0.0.1:0` server + `server.address().port`, independent of `serve-static.mjs:7` port `4173`. Live: `serve-static.mjs:7,38,65`; `playwright.config.ts:3,35`. |
| 6 | MEDIUM | Clarify forward reference to `check-phase6.sh` in `T-06-07` | 06-03 | **FULLY RESOLVED** | `pii.test.ts` + direct grep checks run during Plan 06-03; consolidated `check-phase6.sh` delivered in Wave 4 Plan 06-04. Live: `pii.test.ts` exists; `check-phase6.sh` to-be-created. |
| 7 | MEDIUM | Document `public/cv/` vs `.output/public/cv/` double-generate lifecycle & `check-phase6.sh` precondition | 06-02, 06-04 | **FULLY RESOLVED** | `public/cv/` = committed source (written by `generate:cv`); second `pnpm generate` copies to `.output/public/cv/`; `check-phase6.sh` precondition = fresh `.output/public` build. Live: `public/cv/` absent (to-be-created). |

### Cycle 1 items refuted/benign (deferred in ledgers — confirmed, no action needed)
- `page.emulateMedia({ media: "print" })` deprecation claim — **refuted**: confirmed current/non-deprecated in `playwright-core/types/types.d.ts:2768-2791` (`@playwright/test@^1.66.0`).
- `import:notion` idempotency concern — **benign**: confirmed `scripts/check-idempotent.sh:6-13` runs `import:notion` + `git diff --exit-code`.

---

## ## Cross-Plan Assessment

### Dependency ordering

The plans form a strict, correct linear chain: **06-01 → 06-02 → 06-03 → 06-04**.

- **06-02 depends on 06-01**: `generate-cv-pdf.mjs` requires prerendered `.output/public/en/cv.html` and `.output/public/de/cv.html`, which only exist after 06-01 adds the routes to `nuxt.config.ts:59` and creates `cv.vue`. The PDF's print styling also relies on 06-01's `@media print`/`@page` CSS.
- **06-03 depends on 06-01**: `LayoutFooter` links to `/cv` require the CV route to exist; 06-03 also adds `/cv` to footer navigation, presuming `nuxt.config.ts` prerender routes include `/en/cv`/`/de/cv` (added by 06-01).
- **06-04 depends on 06-02 and 06-03**: `check-phase6.sh` asserts PDF existence and legal page existence; `phase6.spec.ts` tests PDF hosting and legal navigation.

### New / remaining risks

1. **MEDIUM — `cv.vue` minimark skills filtering underspecified** (06-01). The `docs.google.com` paragraph + orphaned `<hr>` filter is not pinned to an exact minimark node shape; the only precedent (`Intro.vue:28-35`) does `.find()`, not href-based filtering. If wrong, HIGH #1 regresses (raw Google Drive links on `/cv`, E2E `a[href*="docs.google.com"]` count-0 fails). **Mitigation:** pin the node shape in the plan action (see 06-01 Suggestions).
2. **MEDIUM — `/de/cv` noindex fragility** (06-03/06-04). The positive noindex check on `/de/cv` depends on `content/de/` lacking experience/skills/etc. content (confirmed true today). If DE CV content is added, `check-phase6.sh`'s noindex-on-`/de/cv` assertion breaks. **Mitigation:** document the dependency in `check-phase6.sh`.
3. **LOW — `legal.json` raw-URL discipline** (06-04 E2E). The zero-raw-`https://` visible-text check on legal pages requires `legal.json` to avoid raw URLs as anchor text. **Mitigation:** content discipline; 06-03 already requires zero raw `https://` visible link text.
4. **LOW — Ordering / preconditions.** `check-phase6.sh` requires a fresh `.output/public` (post double-generate) before running; the plan documents this precondition explicitly.

### Cross-plan consistency check

No contradictions were found:
- 06-01's "filter `docs.google.com` from skills" ✓ aligns with 06-04's E2E zero-`docs.google.com` assertion.
- 06-01's `/de/cv` noindex ✓ aligns with 06-04's positive noindex check on `/de/cv` and `assert_absent` on `/en/cv`.
- 06-01/06-03's "check-phase5.sh frozen, check-phase6.sh owns Phase 6" ✓ is consistently documented across all four plans and matches the live `check-phase5.sh` (which contains no Phase 6 routes).
- 06-02's ephemeral port 0 vs serve-static port 4173 ✓ no collision with E2E webServer (port 4173).
- 06-02's double-generate lifecycle ✓ aligns with 06-04's `check-phase6.sh` assertions on both `public/cv/` and `.output/public/cv/`.

### PII / legal compliance cross-cutting

- `notion-export/` git tracking: 57 tracked files confirmed (`git ls-files notion-export | wc -l = 57`); `.gitignore` does not ignore `notion-export/`. `T-06-10` (HIGH) and `PUBLISH-CHECKLIST.md` correctly record the binary owner decision (untrack/purge vs. keep private). This remains an **owner sign-off item**, not a plan defect.
- Contact allowlist consistent across all plans: `contact-allowlist.json` (email + LinkedIn, no phone) matches `content/en/profile/profile.md:6-14` and `content/de/profile/profile.md:6-14`.
- `check-leftovers.sh:27` `analytics\.` trap correctly flagged in 06-03; legal copy must avoid it.

### Verdict on readiness for `/gsd-execute-phase`

**READY — all Cycle 1 findings are fully resolved in plan content.**

The four revised plans are internally consistent, source-grounded (every referenced file, line, composable, convention, and content item verified against the live tree), and form a correct linear dependency chain. Zero artifacts exist yet (purely additive), so there are no current regressions to worry about. The two MEDIUM execution risks (minimark filtering underspecification in 06-01; `/de/cv` noindex fragility if DE content expands) are readily mitigated within the existing plan scope and do not block execution.

**Recommended go/no-go:** Proceed with `/gsd-execute-phase` for 06-01 through 06-04 in wave order, with the 06-01 implementer pinning the minimark node shape and the 06-04 implementer documenting the `/de/cv` noindex dependency. Upon completion, the expected deliverables are `.planning/phases/06-cv-legal-publish-gate/06-0{1,2,3,4}-SUMMARY.md` plus the implemented artifacts and a green full verification stack (`import:notion`, `test`, `typecheck`, `lint`, `generate`, `generate:cv`, `check-phase4.sh`, `check-phase5.sh`, `check-phase6.sh`, `test:e2e`, `check:idempotent`).

---

**Read-only confirmation:** No files in `/Users/cloudcrusader/projects/my-new-homepage/` (including `markuswagner.cloud/` and `.planning/`) were modified, created, or deleted during this review. All evidence was obtained by reading the live tree and the on-disk plan/review files.
