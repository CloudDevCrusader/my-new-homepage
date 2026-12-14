---
phase: 6
reviewers: [opencode]
reviewed_at: 2026-12-14T00:39:23Z
plans_reviewed:
  - 06-01-PLAN.md
  - 06-02-PLAN.md
  - 06-03-PLAN.md
  - 06-04-PLAN.md
models:
  opencode: "unknown"
model_sources:
  opencode: "unknown"
---

# Cross-AI Plan Review — Phase 6

<!-- gsd-plan-revision-conflicts:begin -->
## Plan-Revision Conflicts

None.
<!-- gsd-plan-revision-conflicts:end -->

## Cycle 1 Metadata

- **Cycle:** 1
- **Reviewer:** OpenCode (external CLI, read-only codebase inspection — 92 tool calls)
- **Reviewed at:** 2026-12-13T23:51:19Z
- **Plans reviewed (4/4 complete coverage):**
  - `.planning/phases/06-cv-legal-publish-gate/06-01-PLAN.md` (`06-01`)
  - `.planning/phases/06-cv-legal-publish-gate/06-02-PLAN.md` (`06-02`)
  - `.planning/phases/06-cv-legal-publish-gate/06-03-PLAN.md` (`06-03`)
  - `.planning/phases/06-cv-legal-publish-gate/06-04-PLAN.md` (`06-04`)

---

## OpenCode Review

### 06-01

#### Summary

Plan 06-01 aims to deliver CV-01: a print-friendly bilingual CV route at `/en/cv` and `/de/cv`, a static `/cv` redirect, `@media print`/`@page` stylesheet, CV navigation entry, and localized i18n messages. The plan's design is coherent and correctly traces to existing composables (`queryImportedListWithSource`, `queryImportedProjectsWithSource` in `app/composables/useImported.ts`) and conventions (SEO robots from `experience.vue:10`, `ContentRenderer` from `[...slug].vue:41`). However, **none of the artifacts exist yet** — every file the plan modifies or creates is absent from the current tree. The plan correctly identifies the extension points but has several mechanism gaps around the contact allowlist vs. body content, mobile nav overflow, and the DE `noindex` interaction with Phase 5.

#### Strengths

- Correctly reuses `queryImportedListWithSource` for `profile`, `experience`, `skills`, `education`, `certifications` — all six types exist in `CONTENT_TYPES` at `markuswagner.cloud/schemas/content-frontmatter.ts:7`.
- Correctly reuses `queryImportedProjectsWithSource(locale, 'company')` from `markuswagner.cloud/app/composables/useImported.ts:79`.
- Correctly references `appConfig.profile.name` / `appConfig.profile.job` — defined at `markuswagner.cloud/app/app.config.ts:6-7`.
- Correctly mirrors `useSeoMeta` robots convention from `markuswagner.cloud/app/pages/experience.vue:10` (`robots: () => ...hasFallback ? 'noindex, follow' : 'index, follow'`).
- Correctly mirrors `public/index.html` meta-refresh redirect pattern at `markuswagner.cloud/public/index.html:4-7`.
- Correctly references the `safeHref` per-type scheme guard pattern from `markuswagner.cloud/app/components/home/Social.vue:17-25` (`mailto:`, `tel:`, `https?://`).
- Profile contact allowlist matches `contact-allowlist.json`: email + LinkedIn only, no phone (confirmed at `markuswagner.cloud/content/en/profile/profile.md:6-14`).

#### Concerns

**HIGH — Raw `https://` URLs in skills/education body content will appear on `/en/cv` and `/de/cv`, violating CV-01's "no raw https:// link text" claim and the 06-04 E2E "zero raw https://" test.**

The plan states at `06-01-PLAN.md:92` that CV pages must have "no raw `https://` link text," and `06-04-PLAN.md:106-108` requires zero raw `https://` visible link text on all six new routes. However, `markuswagner.cloud/content/en/skills/skills.md:9-11` renders `[Resume available via Google Drive](https://docs.google.com/document/...)` and `[Open Google Document](https://docs.google.com/document/...)` via `ContentRenderer`, and `markuswagner.cloud/content/en/education/education.md:19` renders `[View on Google Maps](https://goo.gl/maps/cdJ1Enoc1XZ3YR8h6)`. Since `cv.vue` renders skills/education/certifications through `ContentRenderer` (per plan `06-01-PLAN.md:100`), these raw URLs will be visible link text on the CV. The plan's per-type scheme guard applies only to `profile.contact`, not to body markdown. **Remediation:** Either strip/replace raw URL links from skills/education content before CV rendering, or narrow the 06-04 E2E "zero raw https://" assertion to the contact/action bar only (not body content), and document that body-content URLs are out of scope for CV-01's link-label rule.

**MEDIUM — `de/cv` `noindex` is not accounted for in `scripts/check-phase5.sh`, creating a verification blind spot.**

The plan states `/de/cv` carries `noindex, follow` while DE imported records fall back to EN (`06-01-PLAN.md:29`). Since DE has no `content/de/experience/`, `content/de/skills/`, etc. (confirmed: `content/de/` contains only `profile/`, `1.index.md`, `4.about.md`, `5.contact.md`), `hasFallback` will be `true` for `/de/cv`, so it will emit `noindex`. However, `markuswagner.cloud/scripts/check-phase5.sh:209-219` (`NOINDEX_FORBIDDEN`) lists `de.html` and `de/about.html` but **not** `de/cv.html`, and `HREFLANG_SAMPLES` at `check-phase5.sh:149-158` does not include cv pages. Phase 5 will neither verify nor reject the cv pages' noindex/hreflang. **Remediation:** Add `de/cv.html` to `NOINDEX_REQUIRED` (or document that Phase 6 owns cv noindex verification via `check-phase6.sh`), and add cv entries to `HREFLANG_SAMPLES` in `check-phase5.sh` (or cover in `check-phase6.sh`).

**MEDIUM — Navbar mobile overflow risk when adding a 7th nav item at 375px.**

The plan proposes tightening padding to `px-2.5 sm:px-3.5` at `06-01-PLAN.md:98`, but current `Navbar.vue:48` uses `px-3 py-1.5 sm:px-3.5` and the wrapper at `Navbar.vue:24` uses `px-3`. The nav uses `justify-around` (`Navbar.vue:34`) which distributes space unevenly. Adding `cv` (7 items) at 375px mobile could still overflow. **Remediation:** Verify with the 06-04 mobile E2E overflow test (`scrollWidth <= innerWidth + 1`); if it fails, switch `justify-around` to `justify-center` or reduce `gap`.

**LOW — `useNavigation.ts` `Navigation` type and `getNavigation('home')` do not include `'cv'` yet.**

Confirmed absent: `markuswagner.cloud/app/utils/useNavigation.ts:4` (`key: 'home' | 'experience' | 'works' | 'writing' | 'about' | 'contact'`) and lines 13-50 (six entries, no `cv`). The plan correctly identifies this as a change to make. No current conflict; it's purely additive.

**LOW — i18n `messages.ts` does not register `cv` or `legal` namespaces yet.**

Confirmed absent at `markuswagner.cloud/i18n/locales/messages.ts:13-26` (registers navigation, contact, global, writing only). The plan correctly identifies both additions. `global.json` already has a `cv` key (`"Download resume"` / `"Lebenslauf herunterladen"` at `en/global.json:17`, `de/global.json:17`), which 06-02 plans to reuse via `t('global.cv')`.

#### Suggestions

- In `cv.vue`, render contact `label` (e.g. "LinkedIn", "Email") as visible link text, never `value` (the raw LinkedIn URL), to satisfy "clean non-URL link labels."
- Add `cv` entries to `check-phase5.sh` HREFLANG_SAMPLES and NOINDEX lists, or explicitly delegate cv noindex/hreflang to `check-phase6.sh`.
- Test mobile nav overflow with 7 items at 375px before considering 06-01 complete.

#### Risk Assessment

**MEDIUM** — Design is sound and traces to real composables/conventions, but zero artifacts exist yet, and there is a real conflict between the "no raw https://" requirement and body-content URLs in skills/education that the plan does not resolve.

---

### 06-02

#### Summary

Plan 06-02 aims to deliver CV-02: a Playwright-based PDF generator (`scripts/generate-cv-pdf.mjs`), `.pdf` MIME support in `serve-static.mjs`, a `generate:cv` package script, committed EN/DE PDFs under `public/cv/`, and PDF download links in `cv.vue` and `HomeCTA.vue`. The plan correctly depends on 06-01 (prerendered `/en/cv`, `/de/cv` must exist before PDF generation). None of the artifacts exist yet. The plan's description of `serve-static.mjs` port binding is inaccurate (says port 0, actual code uses port 4173), and `serve-static.mjs` lacks `.pdf` MIME handling. The threat model correctly notes `@playwright/test` is already a devDependency.

#### Strengths

- Correctly identifies `@playwright/test` as already present in `devDependencies` (`markuswagner.cloud/package.json:39`) — no new npm dependencies needed, matching the plan's `T-06-SC` "accept" disposition.
- Correctly identifies `serve-static.mjs` as the server to reuse (`markuswagner.cloud/scripts/serve-static.mjs`), which binds to `127.0.0.1` at line 65.
- Correctly identifies `queryImportedListWithSource`/`queryImportedProjectsWithSource` as the data source (via `cv.vue` from 06-01).
- The hardcoded en/de allowlist in the generator (`06-02-PLAN.md:86`) prevents arbitrary route rendering — good design.
- `fs.mkdirSync(..., { recursive: true })` for `public/cv/` and `%PDF-` + size assertions are sound fail-closed checks.

#### Concerns

**MEDIUM — Plan inaccurately states `serve-static.mjs` listens on port 0; actual code uses port 4173.**

`06-02-PLAN.md:86` says "listening on `127.0.0.1` port `0`," but `markuswagner.cloud/scripts/serve-static.mjs:7` reads `PORT = Number(process.env.PORT ?? 4173)` and line 65 listens on that fixed port. `playwright.config.ts:36` configures `webServer` with `command: \`PORT=${PORT} node scripts/serve-static.mjs\`` where `PORT` defaults to 4173 (`playwright.config.ts:3`). The generate-cv-pdf.mjs script would need its own ephemeral server on port 0 (as the plan describes for the NEW script), but this is a discrepancy between plan description and existing `serve-static.mjs`. **Remediation:** Clarify in the plan that `generate-cv-pdf.mjs` starts its own ephemeral server on port 0 (distinct from `serve-static.mjs`'s port 4173 used by E2E), or reuse `serve-static.mjs` with `PORT=0` support (Node.js `server.listen(0)` assigns an ephemeral port).

**MEDIUM — `serve-static.mjs` lacks `.pdf` MIME type; MIME_TYPES map needs `.pdf: 'application/pdf'`.**

Confirmed absent at `markuswagner.cloud/scripts/serve-static.mjs:9-27`. Without this, `request.get('/cv/markus-wagner-cv-en.pdf')` in E2E would return `application/octet-stream`, failing the `content-type: application/pdf` assertion. The plan correctly identifies this fix. **Remediation:** Add `'.pdf': 'application/pdf'` to `MIME_TYPES`.

**MEDIUM — `serve-static.mjs` path containment check is weaker than described.**

Line 38 checks `candidate.startsWith(ROOT)` without `path.sep`. Due to `path.join` normalization this is not directly exploitable for traversal (e.g. `../../../etc/passwd` normalizes outside ROOT), but it is less robust than `ROOT + path.sep`. The plan describes `ROOT + path.sep` for the NEW script's internal handler, not `serve-static.mjs`. **Remediation:** Update `serve-static.mjs:38` to `candidate.startsWith(ROOT + path.sep)` for defense-in-depth.

**MEDIUM — `check-leftovers.sh` lacks `--exclude=*.pdf`; committed PDF binaries could trigger false positives.**

Confirmed absent at `markuswagner.cloud/scripts/check-leftovers.sh:9-12` (EX array has no `--exclude=*.pdf`). Committed PDFs under `public/cv/` contain compressed streams that could match grep patterns. The plan correctly identifies this fix. **Remediation:** Add `--exclude=*.pdf` to the EX array.

**LOW — `package.json` lacks `generate:cv` script; `public/cv/` directory and PDFs don't exist.**

Confirmed: `markuswagner.cloud/package.json:6-20` has no `generate:cv`; `public/` has no `cv/` subdirectory. These are all to-be-created per the plan. No conflict.

**MEDIUM — `page.emulateMedia({ media: 'print' })` is deprecated in modern Playwright.**

Playwright has deprecated `emulateMedia` in favor of setting media via CSS or viewport. The script will still work with `@playwright/test:^1.66.0` but may emit deprecation warnings. **Remediation:** Consider using `page.addStyleTag({ content: '@media print { ... }' })` or rely on the existing `@media print` CSS already applied during print emulation; test that `page.pdf()` picks up print styles.

**MEDIUM — Ordering: `generate:cv` requires `pnpm generate` first; plan's Task 2 runs `generate -> generate:cv -> generate` again.**

The second `generate` re-copies PDFs from `public/cv/` to `.output/public/cv/`. This is correct but the verify step at `06-02-PLAN.md:112` checks `.output/public/cv/` after the second generate. **Remediation:** Keep the double-generate ordering; document that `public/cv/` is the source and `.output/public/cv/` is the deployed copy.

#### Suggestions

- Have `generate-cv-pdf.mjs` read the actual port from an ephemeral `server.address().port` after `listen(0)`, then pass that port to Playwright navigation (or use `baseURL`).
- Verify `page.pdf()` output includes print CSS (check for `@page A4` margins in the PDF).

#### Risk Assessment

**MEDIUM** — Dependencies are correctly identified (no new npm packages), but the port description is wrong, `.pdf` MIME is missing, and the generate/generate:cv/generate ordering adds complexity that the E2E verify must nail.

---

### 06-03

#### Summary

Plan 06-03 aims to deliver LEGAL-01: bilingual Impressum (`/en/impressum`, `/de/impressum`) and Datenschutz (`/en/datenschutz`, `/de/datenschutz`) pages with `[OWNER TODO: ...]` placeholders, wired into `LayoutFooter`. The design is strong on PII protection — it explicitly refuses to fabricate addresses/phone/tax IDs and uses explicit placeholders instead. None of the artifacts exist yet. The plan correctly references `appConfig.profile.email` and `NuxtLinkLocale`. There is a forward-reference concern: the threat model cites `check-phase6.sh` (from 06-04) as verifying PII absence on legal pages, but that script doesn't exist yet.

#### Strengths

- Correctly refuses to fabricate Markus Wagner's address, phone, or tax ID — uses explicit `[OWNER TODO: ...]` placeholders instead (`06-03-PLAN.md:83-84`).
- Correctly uses only allowlisted `appConfig.profile.email` (`jobsearch@markuswagner.cloud`, `app/app.config.ts:8`) for the mailto link.
- Correctly identifies `NuxtLinkLocale` for cross-locale links (`06-03-PLAN.md:35-40`).
- All referenced components exist: `SettingsLanguageToggle` → `app/components/settings/LanguageToggle.vue`, `DotPattern` → `app/components/DotPattern.vue`, `LayoutFooter` → `app/components/layout/Footer.vue`, `LayoutNavbar` → `app/components/layout/Navbar.vue`, `LayoutScrollToTop` → `app/components/layout/ScrollToTop.vue`, `Logo` → `app/components/Logo.vue`.
- The pre-publish notice banner with `t('legal.draft_notice')` is a good mechanism to prevent shipping unresolved templates (`06-03-PLAN.md:85`).
- Correctly warns about `check-leftovers.sh` line 27 pattern `analytics\.` — confirmed at `markuswagner.cloud/scripts/check-leftovers.sh:27`.

#### Concerns

**MEDIUM — `Footer.vue` currently has no nav links at all; adding `NuxtLinkLocale` links to `/cv`, `/impressum`, `/datenschutz` requires `nuxt.config.ts` prerender routes to exist first.**

Confirmed: `markuswagner.cloud/app/components/layout/Footer.vue:1-11` has only `<Logo />` and a copyright line — no `<nav>`. `nuxt.config.ts:59` has no legal/cv prerender routes. The plan correctly identifies all these as changes. No conflict, but it's purely additive work.

**MEDIUM — `nuxt.config.ts` prerender routes lack `/en/cv`, `/de/cv`, and all four legal routes.**

Confirmed at `markuswagner.cloud/nuxt.config.ts:56-60` (`routes: ['/en', '/de', '/en/works', '/en/writing', '/de/works', '/de/writing']`). Without adding these, `nuxt generate` won't prerender `/en/cv`, `/de/cv`, `/en/impressum`, etc., and 06-01/06-03 verification will fail. The plan correctly identifies this fix.

**MEDIUM — `messages.ts` doesn't register `cv` or `legal` namespaces yet.**

Confirmed at `markuswagner.cloud/i18n/locales/messages.ts:13-26`. Both `cv.json` and `legal.json` files are absent from both `en/` and `de/` directories.

**MEDIUM — Forward reference: 06-03 threat model T-06-07 cites `check-phase6.sh` for PII assertions, but `check-phase6.sh` is a 06-04 artifact that doesn't exist yet.**

`06-03-PLAN.md:128` threat model says "`pii.test.ts` and `check-phase6.sh` assert absence of phone numbers." `check-phase6.sh` doesn't exist (it's created in 06-04). This is an ordering/documentation issue, not a code defect. **Remediation:** Cross-reference 06-04 explicitly or move the PII gate assertion description to 06-04's threat model.

**LOW — Legal pages' `robots: 'index, follow'` conflicts with no potential, but Phase 5 gate's `NOINDEX_FORBIDDEN` doesn't include legal pages.**

`check-phase5.sh:209-219` asserts noindex is ABSENT on `de.html`, `de/about.html`, etc. If legal DE pages are static (indexable), they won't be in the forbidden list and won't be checked — that's fine, no conflict. But if someone later adds them, they'd need to be in the correct list.

#### Suggestions

- Ensure `[OWNER TODO: ...]` placeholders are rendered literally in the generated HTML (the verify step greps for `[OWNER TODO:` at `06-03-PLAN.md:89`).
- Add legal pages to `check-phase5.sh` NOINDEX_FORBIDDEN (they should be indexable) to lock in the behavior.
- Verify `NuxtLinkLocale` preserves locale — the i18n module is configured with `strategy: 'prefix'` at `nuxt.config.ts:86`, so `to='/impressum'` resolves to `/en/impressum` or `/de/impressum` based on active locale.

#### Risk Assessment

**MEDIUM** — Strong PII-safe design, but purely additive work across 6 files; the forward-reference to `check-phase6.sh` should be clarified; noindex/hreflang for legal pages should be locked into Phase 5 gate or Phase 6 gate.

---

### 06-04

#### Summary

Plan 06-04 aims to deliver LEGAL-02 and verify CV-01/CV-02/LEGAL-01/LEGAL-02: a `PUBLISH-CHECKLIST.md`, `scripts/check-phase6.sh` fail-closed gate, and `tests/e2e/phase6.spec.ts` Playwright E2E suite. The plan correctly identifies the 57 tracked `notion-export/` files (confirmed: `git ls-files notion-export | wc -l = 57`). None of the artifacts exist yet. The plan's verification stack runs `import:notion` which regenerates content from `notion-export/` — this is a potential idempotency concern. There are several gaps: the plan doesn't address how Phase 5 gate will handle new Phase 6 pages (cv/legal), the `check-phase6.sh` noindex assertion for `de/cv.html` depends on 06-01's `hasFallback` computation, and the E2E "zero raw https://" test conflicts with skills/education body content (see 06-01 HIGH concern).

#### Strengths

- Correctly confirms `git ls-files notion-export` tracks 57 files — verified by running the command: 57 tracked files.
- Correctly identifies `check-phase5.sh` conventions (`assert_absent`, `assert_count_once`, `fail`/`pass`, `set -euo pipefail`, `cd "$(dirname "$0")/.."`) — all present at `markuswagner.cloud/scripts/check-phase5.sh:5-47`.
- Correctly identifies `playwright.config.ts` testDir as `./tests/e2e` with desktop/mobile projects (`playwright.config.ts:7, 16-33`) — `phase6.spec.ts` would be auto-discovered.
- Correctly identifies `serve-static.mjs` as the E2E webServer (`playwright.config.ts:35`).
- The fail-closed design (`assert_absent` with `rc == 1` only, non-zero exit on any failure) mirrors `check-phase5.sh` correctly.
- `PUBLISH-CHECKLIST.md` sections are well-grounded: `contact-allowlist.json` (2 entries, no phone), `content/en/experience/` (9 employers), `content/en/project/` (11 projects), `public/notion/`, `i18n/locales/{en,de}/legal.json`, and `git ls-files notion-export | wc -l` (57).

#### Concerns

**HIGH — Phase 5 gate (`check-phase5.sh`) does not account for new Phase 6 pages, creating a verification blind spot.**

`check-phase5.sh` `NOINDEX_FORBIDDEN` (`check-phase5.sh:209-219`) includes `de.html`, `de/about.html` but not `de/cv.html`. `HREFLANG_SAMPLES` (`check-phase5.sh:149-158`) doesn't include cv or legal pages. If `/de/cv` emits `noindex` (fallback) and `/de/impressum`/`/de/datenschutz` are indexable, Phase 5 won't validate any of them. Phase 6's `check-phase6.sh` must cover these, but the plan doesn't explicitly update `check-phase5.sh` — it relies on 06-04's new script. **Remediation:** Either add cv/legal pages to `check-phase5.sh` lists or explicitly document that `check-phase6.sh` owns all Phase 6 page assertions and Phase 5 is unchanged.

**HIGH — E2E "zero raw `https://` visible link text" test (06-04-PLAN.md:106, 108) will fail on `/en/cv` and `/de/cv` due to skills/education body content.**

As documented in the 06-01 HIGH concern, `content/en/skills/skills.md:9-11` and `content/en/education/education.md:19` contain raw Google Drive/Google Maps URLs rendered via `ContentRenderer`. The E2E test at `06-04-PLAN.md:106` asserts zero raw `https://` visible link text on all six routes including `/en/cv`. This will fail unless the CV filters body links or the test excludes body content. **Remediation:** Narrow the E2E assertion to the navigation/contact/action-bar region, or strip/replace raw URLs from CV-rendered sections.

**MEDIUM — `check-phase6.sh` noindex assertion for `de/cv.html` depends on 06-01's `hasFallback` computation being correct.**

`06-04-PLAN.md:82` asserts `de/cv.html` carries `noindex` when fallback is present. Since DE has no `content/de/experience/`, `content/de/skills/`, etc., `queryImportedListWithSource` will return `hasFallback: true` for DE (it merges EN rows where DE overrides are missing, per `useImported.ts:35-36`). This is sound but the gate must be run AFTER `generate`. **Remediation:** Ensure `check-phase6.sh` runs after `pnpm generate` in the verification stack.

**MEDIUM — Verification stack runs `import:notion` which regenerates content from `notion-export/` and could modify committed files.**

`06-04-PLAN.md:115` runs `pnpm import:notion` as the first step. The importer writes to `content/` and `public/notion/`. If the import output differs from committed content (e.g., due to environment or importer changes), `git status` would show modifications, potentially breaking `check:idempotent`. **Remediation:** Verify `check:idempotent` (`scripts/check-idempotent.sh`) tolerates import regeneration, or run `import:notion` only to confirm it produces no diff.

**LOW — `public/cv/` directory and PDFs don't exist; `generate:cv` script doesn't exist.**

All to-be-created per 06-02/06-04. `check-phase6.sh` asserts their existence — will fail until 06-02 is complete. This is an ordering dependency, not a defect.

**LOW — `check-phase6.sh` is referenced in 06-03's threat model but created in 06-04.**

Forward reference noted above. **Remediation:** Cross-reference explicitly.

#### Suggestions

- Add cv and legal pages to `check-phase5.sh` HREFLANG_SAMPLES and NOINDEX lists, or explicitly delegate to `check-phase6.sh` with a comment in `check-phase5.sh`.
- Narrow the E2E "zero raw https://" test to exclude body-content links, or fix the source content.
- Run `import:notion` with `--dry-run` or verify `git diff --quiet` after import in the stack.
- Document that `check-phase6.sh` must run after `generate` and `generate:cv`.

#### Risk Assessment

**MEDIUM** — The gate design is sound and mirrors Phase 5 conventions, but there are real conflicts with Phase 5 coverage gaps and the E2E raw-URL test, plus the `import:notion` regeneration step could introduce idempotency issues.

---

### Cross-Plan Assessment

#### Dependency ordering

The plans form a strict linear chain: `06-01 → 06-02 → 06-03 → 06-04`. This is correct:

- **06-02 depends on 06-01** (`06-02-PLAN.md:6`): `generate-cv-pdf.mjs` requires prerendered `.output/public/en/cv.html` and `.output/public/de/cv.html`, which only exist after 06-01 adds the routes to `nuxt.config.ts` and creates `cv.vue`. Additionally, 06-02's `page.emulateMedia({media: 'print'})` + `page.pdf()` relies on 06-01's `@media print` CSS being in place for the PDF to reflect print styling.
- **06-03 depends on 06-01** (`06-03-PLAN.md:6`): `LayoutFooter` links to `/cv` require the CV route to exist; 06-03 also adds `/cv` to footer navigation, which presumes `nuxt.config.ts` prerender routes include `/en/cv` and `/de/cv` (added by 06-01).
- **06-04 depends on 06-02 and 06-03** (`06-04-PLAN.md:6`): `check-phase6.sh` asserts PDF existence and legal page existence; `phase6.spec.ts` tests PDF hosting and legal navigation.

#### Verification blind spots

1. **Phase 5 gate doesn't cover Phase 6 pages.** `check-phase5.sh` has no entries for `/cv`, `/de/cv`, `/impressum`, `/datenschutz`, or their DE variants. Either extend `check-phase5.sh` or explicitly scope all Phase 6 page assertions to `check-phase6.sh` (the plan does the latter but should document it).

2. **`import:notion` regeneration in the verification stack** (`06-04-PLAN.md:115`) runs before every verification. This regenerates `content/` from `notion-export/` and could produce diffs against committed files. This interacts with `check:idempotent` — need to confirm the import is deterministic and idempotent.

3. **`check-phase6.sh` doesn't exist yet but is referenced in 06-03's threat model** (`T-06-07`) — cross-plan forward reference that should be clarified.

4. **The `noindex` on `/de/cv`** (06-01) must be consistent with `check-phase6.sh` (06-04) and not conflict with Phase 5's `NOINDEX_FORBIDDEN` — since `de/cv.html` isn't in Phase 5's lists, there's no direct conflict, but Phase 5 won't validate it.

#### PII / Legal compliance cross-cutting concerns

- **`notion-export/` git tracking (57 files)** is correctly flagged as HIGH in 06-04's threat model (`T-06-10`). `PUBLISH-CHECKLIST.md` must record the binary choice (untrack/purge vs. keep private). The `.gitignore` (`markuswagner.cloud/.gitignore`) does not ignore `notion-export/`, so the 57 files remain tracked unless explicitly addressed.
- **Contact allowlist is consistent** across plans: `contact-allowlist.json` has email + LinkedIn only, no phone; `content/en/profile/profile.md` and `content/de/profile/profile.md` match. All plans correctly reference this allowlist.
- **`check-leftovers.sh` line 27** (`analytics\.`) is correctly flagged in 06-03 and must also be respected in 06-02's PDF context (no "analytics." in legal copy).

#### Recommended remediation priority

1. **Resolve the "no raw https://" conflict** between 06-01 CV body rendering and 06-04 E2E test — either fix source content or narrow the test (HIGH).
2. **Extend Phase 5 gate or delegate all Phase 6 page checks to `check-phase6.sh`** with clear documentation (HIGH).
3. **Fix `serve-static.mjs` `.pdf` MIME and port description** in 06-02 (MEDIUM).
4. **Add `--exclude=*.pdf` to `check-leftovers.sh`** in 06-02 (MEDIUM).
5. **Clarify the `check-phase6.sh` forward reference in 06-03's threat model** (LOW).
6. **Verify `import:notion` idempotency** before including it in the 06-04 verification stack (MEDIUM).

#### Overall phase risk

**MEDIUM** — All four plans are well-designed, trace to real code/composables, and correctly identify missing artifacts. The primary risks are: (a) the raw-URL conflict between CV body content and the "no https://" requirement, (b) Phase 5 gate not covering new Phase 6 pages, and (c) the purely additive nature of all changes (zero artifacts exist yet, so everything is to-be-built with no current regressions to worry about). All concerns are remediable within the existing plan scope.

---

## Consensus Summary & Source-Grounding Triage

Single-reviewer cycle (`opencode`, grounded in 92 live codebase reads across `markuswagner.cloud/`). Per GSD `review.md` single-reviewer rules, no multi-reviewer corroboration gate is applied — all unresolved HIGH findings from OpenCode count toward `current_high`. Each finding was also cross-checked via grep/file inspection against `markuswagner.cloud/`.

### Agreed Strengths

- Shared composable and schema reuse in `06-01` (`queryImportedListWithSource`, `queryImportedProjectsWithSource`, `CONTENT_TYPES`, `appConfig.profile`, `HomeSocial.vue` scheme guards) traces accurately to the live codebase.
- Zero new npm dependencies across all four plans (`@playwright/test@^1.66.0` already in `markuswagner.cloud/package.json:39`).
- Strong PII and legal compliance discipline in `06-03` and `06-04`: allowlisted email only, explicit `[OWNER TODO: ...]` placeholders (never fabricating address/phone/tax ID), `check-leftovers.sh:27` `analytics\.` trap called out proactively, and exact `git ls-files notion-export` count (`57`) verified.
- Linear wave dependency chain (`06-01 -> 06-02 -> 06-03 -> 06-04`) is sound.

### Triage of Concerns (Source-Grounded)

#### Unresolved HIGH Concerns (2)

1. **CV link-label / raw-URL & external Google Docs link conflict (`06-01`, `06-04`)** — *OpenCode: HIGH*
   - *Source-grounding verification:* `markuswagner.cloud/content/en/skills/skills.md:9-11` (`[Resume available via Google Drive](https://docs.google.com/...)`, `[Open Google Document](https://docs.google.com/...)`) and `markuswagner.cloud/content/en/education/education.md:19,31` (`[View on Google Maps](https://goo.gl/maps/...)`) already have humanized markdown link text (not raw `^https?://` visible anchor text, so `portfolio.spec.ts:104-108` regex will not trip on those labels). However, `markuswagner.cloud/content/en/profile/profile.md:13` stores LinkedIn with `value: "https://www.linkedin.com/..."` and `label: "LinkedIn"`, so `cv.vue` must explicitly render `item.label` for non-email contacts (never raw `item.value`), must NOT append `attr(href)` in `@media print`, and should document/handle the legacy Google Docs resume links in `skills.md:9-11` and the exact scope of the `06-04` E2E raw-URL check.
   - *Required plan update:* Clarify contact label rendering (`item.label` for URL contacts, `item.value` for email), print link rendering (no `attr(href)`), and skills/education external link handling in `06-01-PLAN.md` and `06-04-PLAN.md`.

2. **Phase 5 vs Phase 6 gate coverage boundary for CV & legal `noindex` / `hreflang` (`06-01`, `06-03`, `06-04`)** — *OpenCode: HIGH (06-04) / MEDIUM (06-01)*
   - *Source-grounding verification:* Confirmed in `markuswagner.cloud/scripts/check-phase5.sh:149-158` (`HREFLANG_SAMPLES`), `189-195` (`NOINDEX_REQUIRED`), and `209-219` (`NOINDEX_FORBIDDEN`) — none include Phase 6 routes. Furthermore, `06-04-PLAN.md:84` verifies `hreflang` on legal pages but does **not** explicitly assert `noindex` is absent (`assert_absent "$NOINDEX_META_RE"`) on static bilingual pages `/en/impressum`, `/de/impressum`, `/en/datenschutz`, and `/de/datenschutz`.
   - *Required plan update:* Explicitly document in `06-04-PLAN.md` (and `06-01-PLAN.md`) that `check-phase6.sh` owns all Phase 6 route `hreflang`/`noindex` assertions (keeping `check-phase5.sh` scoped to Phase 5 routes), and add explicit `assert_absent "$NOINDEX_META_RE"` checks for all four static legal pages in `06-04-PLAN.md:84`.

#### Unresolved Actionable Non-HIGH Concerns (5)

1. **Navbar 375px mobile overflow contingency with 7 nav items (`06-01` MEDIUM):** `markuswagner.cloud/app/components/layout/Navbar.vue:24,34,48` uses `px-3`, `justify-around gap-1`, and `px-3 py-1.5`. Update `06-01-PLAN.md:98` with explicit mobile spacing fallback (`px-2 sm:px-3.5`, `gap-0.5 sm:gap-1.5` / `justify-center`) so 7 items are guaranteed not to overflow 375px viewports.
2. **Harden `serve-static.mjs:38` path containment with `+ path.sep` (`06-02` MEDIUM):** Confirmed `markuswagner.cloud/scripts/serve-static.mjs:38` uses `!candidate.startsWith(ROOT)` without `+ path.sep`. Update `06-02-PLAN.md:84` to also tighten `serve-static.mjs:38` to `candidate !== ROOT && !candidate.startsWith(ROOT + path.sep)`.
3. **Clarify ephemeral port `0` (`server.address().port`) in `generate-cv-pdf.mjs` vs fixed port `4173` in `serve-static.mjs` (`06-02` MEDIUM):** Update `06-02-PLAN.md:86` to state explicitly that `generate-cv-pdf.mjs` creates its own ephemeral server on `127.0.0.1:0` and reads the assigned port via `server.address().port`, distinct from `scripts/serve-static.mjs:7` (port `4173`).
4. **Clarify forward reference to `check-phase6.sh` in `06-03` threat model (`06-03` MEDIUM):** Update `06-03-PLAN.md:128` (`T-06-07`) to note that `pii.test.ts` verifies PII in Plan `06-03` while `check-phase6.sh` is delivered in Wave 4 Plan `06-04`.
5. **Document `public/cv/` vs `.output/public/cv/` double-generate lifecycle & Task 1 `check-phase6.sh` precondition (`06-02` / `06-04` MEDIUM):** Document in `06-02-PLAN.md:108` that `public/cv/` is the committed source and `.output/public/cv/` is copied by the second `pnpm generate`, and ensure `06-04-PLAN.md:89` states that `.output/public` must be freshly generated (via `pnpm generate`) before running `bash markuswagner.cloud/scripts/check-phase6.sh`.

#### Non-Actionable / Refuted / Already-Planned Items (Excluded from Counts)

- **Already planned in existing PLAN.md actions:** `useNavigation.ts` missing `cv` (`06-01-PLAN.md:98`), `messages.ts` missing `cv`/`legal` (`06-01-PLAN.md:97`, `06-03-PLAN.md:82`), `serve-static.mjs` missing `.pdf` MIME (`06-02-PLAN.md:84`), `check-leftovers.sh` missing `--exclude=*.pdf` (`06-02-PLAN.md:85`), `package.json` missing `generate:cv` / `public/cv/` absent (`06-02-PLAN.md:86-87`), `Footer.vue` missing nav / `nuxt.config.ts` missing prerender routes (`06-01-PLAN.md:102`, `06-03-PLAN.md:86,104`).
- **Refuted by source grounding — `page.emulateMedia({ media: "print" })` deprecation (`06-02` MEDIUM):** Confirmed in `markuswagner.cloud/node_modules/playwright-core/types/types.d.ts:2768-2791` that `page.emulateMedia({ media: "print" })` is the current, non-deprecated Playwright API in `@playwright/test@^1.66.0`.
- **Confirmed benign by source grounding — `import:notion` + `check:idempotent` (`06-04` MEDIUM):** Confirmed in `markuswagner.cloud/scripts/check-idempotent.sh:6-13` that `check:idempotent` itself runs `pnpm import:notion` and enforces `git diff --exit-code`; running `import:notion` ahead of the stack is safe and consistent with idempotency.

### Divergent Views

None (single reviewer: OpenCode).

---

## Cycle 2 Metadata

- **Cycle:** 2
- **Reviewer:** OpenCode (external CLI, read-only codebase inspection — 44 tool calls, 5m41s)
- **Reviewed at:** 2026-12-14T00:39:23Z
- **Revised plans commit reviewed:** `610887e` (`docs(06): revise phase 6 plans from cycle 1 opencode review`)
- **Plans reviewed (4/4 complete coverage):**
  - `.planning/phases/06-cv-legal-publish-gate/06-01-PLAN.md` (`06-01`)
  - `.planning/phases/06-cv-legal-publish-gate/06-02-PLAN.md` (`06-02`)
  - `.planning/phases/06-cv-legal-publish-gate/06-03-PLAN.md` (`06-03`)
  - `.planning/phases/06-cv-legal-publish-gate/06-04-PLAN.md` (`06-04`)

---

## OpenCode Review (Cycle 2)

### Scope and method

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
- `i18n/locales/en/navigation.json` & `de/navigation.json` — no `cv` key.
- `i18n/locales/en/global.json:17` / `de/global.json:17` — `cv: "Download resume"` / `"Lebenslauf herunterladen"` already exist.
- `scripts/serve-static.mjs:7` — `PORT = 4173`; `:38` — `if (!candidate.startsWith(ROOT))` (unhardened); `:9-27` — `MIME_TYPES` with no `.pdf`.
- `scripts/check-phase5.sh:5-47` — `assert_absent`/`assert_count_once`/`fail`/`pass`/`set -euo pipefail`/`cd`; `:50` — `NOINDEX_META_RE`; `:149-158` — `HREFLANG_SAMPLES`; `:189-195` — `NOINDEX_REQUIRED`; `:209-219` — `NOINDEX_FORBIDDEN` (none include Phase 6 routes).
- `scripts/check-leftovers.sh:9-12` — `EX` array has no `--exclude=*.pdf`; `:27` — `analytics\.` trap.
- `scripts/check-idempotent.sh:6-13` — idempotency is benign (runs `import:notion` + `git diff --exit-code`).
- `playwright.config.ts:3,35` — E2E `webServer` runs `serve-static.mjs` on `PORT=4173`; `:7,16-33` — `testDir ./tests/e2e`, desktop/mobile projects (mobile = 375px).
- `tests/e2e/portfolio.spec.ts:101-110` — raw-URL check `/^https?:\/\//i` on `<a>` textContent; `:167-181` — hreflang test.
- `git ls-files notion-export | wc -l = 57`; `.gitignore` does not ignore `notion-export/`.

---

### 06-01

#### Summary

Plan 06-01 (Wave 1) delivers CV-01: the bilingual printable `/en/cv` and `/de/cv` routes, the static `/cv` redirect, the `@page`/`@media print` stylesheet, the CV navigation entry, and the EN/DE i18n messages. The design is coherent and correctly traces to live composables (`queryImportedListWithSource`, `queryImportedProjectsWithSource` in `app/composables/useImported.ts`), conventions (SEO robots from `app/pages/experience.vue:10`), and patterns (`public/index.html` redirect at `:4-7`, `safeHref` guard from `Social.vue:17-25`, minimark slicing from `Intro.vue:28-35`). None of the artifacts exist yet, but every extension point the plan modifies is real and accurately referenced.

#### Cycle 1 Findings Verification

| Cycle 1 finding | Verdict | Evidence |
|-----------------|---------|----------|
| HIGH #1 — CV link-label / raw-URL & external Google Docs conflict | **FULLY RESOLVED** in plan content | `06-01-PLAN.md` `must_haves` (truth 4) specifies email renders `item.value` (`jobsearch@markuswagner.cloud`) while URL contacts render `item.label` (`LinkedIn`) and never raw `item.value`; Task 1 behavior/action implements the `safeHref` guard + label helper mirroring `Social.vue:17-25`; Task 1 filters `docs.google.com` paragraphs (+ orphaned leading `<hr>`) from `skills.md:9-11` minimark mirroring `Intro.vue:28-35`; Task 2 forbids `a[href]::after` `attr(href)` expansion (`a::after { content: none !important; }` in `.cv-sheet`). Confirmed against live source: `content/en/profile/profile.md:13` (LinkedIn `value` is raw `https://`), `skills.md:9-11` (two `docs.google.com` links), `education.md:19` (human-readable "View on Google Maps" label). |
| HIGH #2 — Phase 5 vs Phase 6 gate boundary for `noindex`/`hreflang` | **FULLY RESOLVED** in plan content | `must_haves` (truth 5) and Task 1 behavior explicitly document that `scripts/check-phase5.sh` stays frozen on Phase 5 routes while `scripts/check-phase6.sh` (Plan 06-04) owns all `hreflang`/`noindex` assertions for `/en/cv`, `/de/cv`, and all four legal routes. Confirmed `check-phase5.sh:149-158`, `:189-195`, `:209-219` contain no Phase 6 routes today. |
| MEDIUM #1 — Navbar 375px mobile overflow with 7 nav items | **FULLY RESOLVED** in plan content | Task 1 behavior/action specifies exact `Navbar.vue` responsive classes: `<header class="max-w-full rounded-full">`, `<nav>` from `justify-around gap-1` to `max-w-full justify-center gap-0.5 sm:gap-1.5`, `<NuxtLink>` padding `px-3 py-1.5 sm:px-3.5` → `px-2 py-1.5 sm:px-3.5`. Confirmed current state at `Navbar.vue:24,25,34,48` differs (needs the plan's changes). |

Note: the `useNavigation.ts` missing `'cv'` key (`useNavigation.ts:4`) and `messages.ts` missing `cv`/`legal` namespaces (`messages.ts:13-26`) are **planned additions**, not open concerns — the plan creates them.

#### Strengths

- Correctly reuses `queryImportedListWithSource` for `profile`/`experience`/`skills`/`education`/`certifications` — all six types exist in `CONTENT_TYPES` at `schemas/content-frontmatter.ts:7`, plus `queryImportedProjectsWithSource(locale, 'company')` at `useImported.ts:79`.
- Correctly references `appConfig.profile.name` / `appConfig.profile.job` defined at `app/app.config.ts:6-7`; `profile.email:8` = `jobsearch@markuswagner.cloud`.
- Correctly mirrors `useSeoMeta` robots convention from `experience.vue:10` (`robots: () => ...hasFallback ? 'noindex, follow' : 'index, follow'`).
- Correctly mirrors `public/index.html:4-7` meta-refresh + canonical redirect pattern for `public/cv/index.html`.
- Contact guard correctly handles `profile.md:13` (LinkedIn raw `https://` `value`) by rendering `item.label` instead — aligned with `contact-allowlist.json` (email + LinkedIn only, no phone).
- Gate boundary explicitly documented: `check-phase5.sh` frozen on Phase 5; `check-phase6.sh` owns Phase 6 SEO/`hreflang`/`noindex`.

#### Concerns

**MEDIUM — `cv.vue` skills minimark filtering is underspecified against the actual AST.** The plan requires filtering paragraph nodes containing `docs.google.com` anchors from `skillsDoc.body.value` plus an orphaned leading `<hr>`, but does not pin the exact minimark node shape (anchor represented as `['a', {href}, ...children]` inside a `['p', {...}, [...]]` paragraph). The only existing precedent, `Intro.vue:28-35`, does a `.find()` for a `'p'` node — it does *not* filter by anchor `href`. If `cv.vue`'s filter misses a `docs.google.com` paragraph, raw Google Drive links would render on `/cv` and the 06-04 E2E `a[href*="docs.google.com"]` count-0 assertion would fail (regressing HIGH #1). Live source: `content/en/skills/skills.md:9-11` contains the two target links.

#### Suggestions

- Pin the exact minimark node shape in the `cv.vue` action (e.g., "filter `body.value` entries where `node[0] === 'p'` and any child `['a', {href}]` has `href` containing `docs.google.com`; then drop a leading `['hr', ...]` if present") so the implementer can match it against `Intro.vue:28-35` and the actual imported AST.

#### Risk Assessment

**MEDIUM.** Design is sound and traces to real composables/conventions; all three Cycle 1 findings touching 06-01 are fully resolved in plan content. Residual risk is the underspecified minimark filtering (MEDIUM execution risk) and the fact that zero artifacts exist yet (purely additive, no current regressions).

---

### 06-02

#### Summary

Plan 06-02 (Wave 2) delivers CV-02: the Playwright-based `scripts/generate-cv-pdf.mjs` PDF generator, `.pdf` MIME support + path-containment hardening in `scripts/serve-static.mjs`, the `generate:cv` package script, committed EN/DE PDFs under `public/cv/`, and PDF download links wired into `cv.vue` and `HomeCTA.vue`. It depends on 06-01 (prerendered `/en/cv`, `/de/cv` must exist before PDF generation). None of the artifacts exist yet; every referenced extension point is real and accurately described.

#### Cycle 1 Findings Verification

| Cycle 1 finding | Verdict | Evidence |
|-----------------|---------|----------|
| MEDIUM #2 — Harden `serve-static.mjs:38` path containment with `+ path.sep` | **FULLY RESOLVED** in plan content | Task 1 behavior/action hardens line 38 from `if (!candidate.startsWith(ROOT))` to `if (candidate !== ROOT && !candidate.startsWith(ROOT + path.sep))`, matching `generate-cv-pdf.mjs`; threat model `T-06-04` restates it. Confirmed live `serve-static.mjs:7` (`PORT=4173`), `:38` (currently unhardened `!candidate.startsWith(ROOT)`), `:9-27` (no `.pdf` MIME). |
| MEDIUM #3 — Clarify ephemeral port `0` vs fixed port `4173` | **FULLY RESOLVED** in plan content | Task 1 behavior/action explicitly states `generate-cv-pdf.mjs` spawns its own internal `http.createServer` bound to `127.0.0.1` on ephemeral port `0`, reads the port via `server.address().port`, and is independent of `serve-static.mjs:7` (fixed port `4173`). Threat model `T-06-04` restates the distinction. Confirmed `playwright.config.ts:3,35` (E2E webServer uses `serve-static.mjs` on `PORT=4173` — no collision since `generate:cv` and E2E run at different times). |
| MEDIUM #5 — `public/cv/` vs `.output/public/cv/` double-generate lifecycle & `check-phase6.sh` precondition | **FULLY RESOLVED** in plan content (shared with 06-04) | `must_haves` and Task 2 behavior document `public/cv/` as the committed PDF source written by `pnpm generate:cv`, with the second `pnpm generate` copying `public/cv/*.pdf` into `.output/public/cv/*.pdf`. Task 2 action runs `generate → generate:cv → generate`. Confirmed `public/cv/` is currently absent (to-be-created). |

Note: `.pdf` MIME missing from `serve-static.mjs:9-27`, `generate:cv` script missing from `package.json:6-20`, and `public/cv/` absence are **planned additions**, not open concerns.

#### Strengths

- Correctly identifies `@playwright/test` already in `devDependencies` at `package.json:39` — no new npm packages (matches `T-06-SC` "accept" disposition).
- Correctly identifies `serve-static.mjs` as the server to reuse (`serve-static.mjs:65` binds `127.0.0.1`); hardcoded en/de allowlist in the generator prevents arbitrary route rendering.
- `fs.mkdirSync(..., { recursive: true })` for `public/cv/` and `%PDF-` + `> 5120` byte assertions are sound fail-closed checks.
- Double-generate ordering (`generate → generate:cv → generate`) correctly separates committed source (`public/cv/`) from deployed copy (`.output/public/cv/`).

#### Concerns

None. All Cycle 1 findings touching 06-02 are fully resolved; no new contradictions introduced. (Execution risk: `generate-cv-pdf.mjs` is new code, but its design is well-specified and uses only existing dependencies.)

#### Suggestions

- Have `generate-cv-pdf.mjs` read the actual port from `server.address().port` after `listen(0)` and pass that port to Playwright navigation (the plan already describes this; ensure the action implements it exactly as specified).
- Verify `page.pdf()` output picks up the `@media print`/`@page` CSS from 06-01 so the hosted PDF reflects the print layout.

#### Risk Assessment

**LOW.** All three Cycle 1 findings touching 06-02 are fully resolved; dependencies correctly identified (no new npm packages); port and MIME/path-containment clarifications are explicit. Zero artifacts exist yet (additive, no regressions).

---

### 06-03

#### Summary

Plan 06-03 (Wave 3) delivers LEGAL-01: bilingual Impressum (`/en/impressum`, `/de/impressum`) and Datenschutz (`/en/datenschutz`, `/de/datenschutz`) pages with explicit `[OWNER TODO: ...]` placeholders (no fabricated address/phone/tax ID), wired into `LayoutFooter` via `NuxtLinkLocale`, with `useSeoMeta` `robots: 'index, follow'` and prerender routes. The design is PII-safe by construction. None of the artifacts exist yet; every extension point is real and accurately referenced.

#### Cycle 1 Findings Verification

| Cycle 1 finding | Verdict | Evidence |
|-----------------|---------|----------|
| HIGH #2 — Phase 5 vs Phase 6 gate boundary for `noindex`/`hreflang` (legal pages) | **FULLY RESOLVED** in plan content | `must_haves` (truth 3) and Task 1 behavior document that `scripts/check-phase5.sh` remains frozen on Phase 5 routes while `scripts/check-phase6.sh` (Plan 06-04) owns all SEO/`hreflang`/`noindex` assertions for all 6 Phase 6 routes including the four legal routes. Confirmed `check-phase5.sh:209-219` (`NOINDEX_FORBIDDEN`) has no legal pages today. |
| MEDIUM #4 — Clarify forward reference to `check-phase6.sh` in `T-06-07` | **FULLY RESOLVED** in plan content | Task 1 behavior and threat model `T-06-07` clarify that `tests/importer/pii.test.ts` (`pnpm test`) and direct generated-HTML phone-pattern grep checks execute during Plan 06-03, while the consolidated `scripts/check-phase6.sh` gate is delivered in Wave 4 Plan 06-04. Confirmed `pii.test.ts` exists and scans generated output; `check-phase6.sh` does not yet exist (to-be-created in 06-04). |

Note: `Footer.vue` missing nav links (`Footer.vue:1-11`), `nuxt.config.ts` missing legal/cv prerender routes (`nuxt.config.ts:56-60`), and `messages.ts` missing `legal` namespace (`messages.ts:13-26`) are **planned additions**, not open concerns.

#### Strengths

- Correctly refuses to fabricate Markus Wagner's address, phone, or tax ID — uses explicit `[OWNER TODO: ...]` placeholders instead; uses only allowlisted `appConfig.profile.email` (`jobsearch@markuswagner.cloud`, `app/app.config.ts:8`) for the mailto link.
- Correctly identifies `NuxtLinkLocale` for cross-locale links (i18n `strategy: 'prefix'` at `nuxt.config.ts:86`).
- All referenced components exist: `SettingsLanguageToggle`, `DotPattern`, `LayoutFooter` (`Footer.vue`), `LayoutNavbar` (`Navbar.vue`), `LayoutScrollToTop` (`ScrollToTop.vue`), `Logo`.
- Pre-publish notice banner with `t('legal.draft_notice')` prevents shipping unresolved templates.
- Correctly respects `check-leftovers.sh:27` `analytics\.` trap — legal copy must avoid "analytics." followed by a period.
- `contact-allowlist.json` (email + LinkedIn only, no phone) and `content/de/profile/profile.md:6-14` (DE override, same allowlist, no phone) are consistent across plans.

#### Concerns

**MEDIUM — `/de/cv` noindex is contingent on DE having no experience/skills/education/certifications/project content.** This technically originates in 06-01 but is enforced by `check-phase6.sh` in 06-04 and affects the legal-page gate boundary. Today `content/de/` contains only `profile/`, `1.index.md`, `4.about.md`, `5.contact.md` (no experience/skills/etc.), so `queryImportedListWithSource` returns `hasFallback: true` for DE CV sections → `/de/cv` emits `noindex`. If DE content is later added, `/de/cv` would become indexable and `check-phase6.sh`'s positive noindex check on `/de/cv` would break. Live source: `useImported.ts:35-36` computes `hasFallback`; confirmed `content/de/` structure by directory listing.

#### Suggestions

- Add a comment in `check-phase6.sh` (06-04) noting that the `/de/cv` positive noindex assertion depends on `content/de/` lacking experience/skills/etc. content, so the gate is revisited if DE CV content is added.
- Verify `[OWNER TODO: ...]` placeholders render literally in generated HTML (the 06-03 verify step already greps for `[OWNER TODO:`).

#### Risk Assessment

**MEDIUM.** Strong PII-safe design; both Cycle 1 findings touching 06-03 fully resolved. Residual risk is the `/de/cv` noindex fragility if DE content expands (MEDIUM) and the purely additive nature of the changes (no artifacts yet).

---

### 06-04

#### Summary

Plan 06-04 (Wave 4) delivers LEGAL-02 and verifies CV-01/CV-02/LEGAL-01/LEGAL-02: the `PUBLISH-CHECKLIST.md` owner sign-off checklist, the fail-closed `scripts/check-phase6.sh` gate mirroring `check-phase5.sh` conventions, and the Playwright E2E suite `tests/e2e/phase6.spec.ts`. It depends on 06-02 and 06-03. None of the artifacts exist yet; every referenced convention and extension point is real and accurately described.

#### Cycle 1 Findings Verification

| Cycle 1 finding | Verdict | Evidence |
|-----------------|---------|----------|
| HIGH #1 — CV link-label / raw-URL & external Google Docs conflict (E2E alignment) | **FULLY RESOLVED** in plan content | `must_haves` and Task 2 behavior align the raw-URL E2E check across all 6 routes with `portfolio.spec.ts:104-108` (`/^https?:\/\//i` on anchor text); add zero-count assertion for `a[href*="docs.google.com"]` on `/en/cv` and `/de/cv`; add print-mode `::after` check confirming no `http://`/`https://` URL injection (`getComputedStyle(a, '::after').content` across `.cv-sheet a`). Confirmed `portfolio.spec.ts:101-110` precedent and `content/en/skills/skills.md:9-11` (targets to be filtered by 06-01). |
| HIGH #2 — Phase 5 vs Phase 6 gate coverage boundary (explicit `noindex`/`hreflang` on all 6 Phase 6 routes) | **FULLY RESOLVED** in plan content | `must_haves` and Task 1 require `check-phase6.sh` to run `assert_absent "$NOINDEX_META_RE"` on `/en/cv`, `/en/impressum`, `/de/impressum`, `/en/datenschutz`, `/de/datenschutz`; positive noindex check on `/de/cv`; unique absolute `hreflang` (`en`, `de`, `x-default`) on all 6 Phase 6 routes. Gate boundary documented: `check-phase5.sh` frozen on Phase 5 routes (`HREFLANG_SAMPLES`, `NOINDEX_REQUIRED`, `NOINDEX_FORBIDDEN` unchanged); `check-phase6.sh` owns all Phase 6 assertions. Confirmed `check-phase5.sh:50` (`NOINDEX_META_RE`), `:149-158`, `:189-195`, `:209-219` contain no Phase 6 routes. |
| MEDIUM #5 — `public/cv/` vs `.output/public/cv/` double-generate lifecycle & `check-phase6.sh` precondition | **FULLY RESOLVED** in plan content (shared with 06-02) | Task 1 precondition states `.output/public` must contain a fresh static build from `pnpm generate` before running `check-phase6.sh`; action note says run `pnpm generate` first if `.output/public` is absent/stale. `check-phase6.sh` asserts both `public/cv/*.pdf` and `.output/public/cv/*.pdf` exist with `%PDF-` headers and `> 5120` bytes. Confirmed `public/cv/` currently absent (created by 06-01/06-02). |

#### Strengths

- Correctly confirms `git ls-files notion-export` tracks 57 files (verified by running the command: 57).
- Correctly identifies `check-phase5.sh` conventions (`assert_absent`, `assert_count_once`, `fail`/`pass`, `set -euo pipefail`, `cd "$(dirname "$0")/.."`) — all present at `check-phase5.sh:5-47`.
- Correctly identifies `playwright.config.ts` `testDir: './tests/e2e'` with desktop/mobile projects (`:7, 16-33`) — `phase6.spec.ts` would be auto-discovered; `serve-static.mjs` is the E2E webServer (`:35`).
- Fail-closed design (`assert_absent` with `rc == 1` only, non-zero exit on any failure) correctly mirrors `check-phase5.sh`.
- `PUBLISH-CHECKLIST.md` sections well-grounded: `contact-allowlist.json` (2 entries, no phone), `content/en/experience/` (9 employers), `content/en/project/` (11 projects), `public/notion/`, `i18n/locales/{en,de}/legal.json`, and `git ls-files notion-export | wc -l` (57).
- `PUBLISH-CHECKLIST.md` path `../.planning/.../PUBLISH-CHECKLIST.md` resolves correctly from `check-phase6.sh` (which `cd`s to `markuswagner.cloud/` via `check-phase5.sh` convention).

#### Concerns

**MEDIUM — `check-phase6.sh` does not yet exist and is cross-referenced by 06-03's threat model (`T-06-07`).** The plan creates it in 06-04 and 06-03's threat model now clarifies the forward reference, but until `check-phase6.sh` is authored and executed, the Phase 6 noindex/hreflang/PII gate is unverified. This is an ordering dependency, not a defect.

**LOW — E2E "zero raw `https://` visible link text" on legal pages requires `legal.json` content discipline.** The plan mandates legal pages contain zero raw `https://` visible link text (allowlisted contact is `mailto:`, not `https://`). If `legal.json` is written with a raw `https://` URL as visible anchor text, the 06-04 E2E check (mirroring `portfolio.spec.ts:104-108`) would fail. `legal.json` does not exist yet (to-be-created in 06-03).

#### Suggestions

- In `check-phase6.sh`, assert `assert_absent` for `tel:` / `+49` / `0049` on generated legal HTML (the plan already lists this under Criterion 3) — this directly covers 06-03's PII concern during Plan 06-04 execution.
- Document in `PUBLISH-CHECKLIST.md` the exact remediation command for the `notion-export/` tracking decision (untrack + `.gitignore` + `git filter-repo`/BFG purge, or keep repo private), with the 57-file count as the baseline.

#### Risk Assessment

**LOW.** Both Cycle 1 findings touching 06-04 are fully resolved; the gate design is sound and mirrors Phase 5 conventions; no new contradictions. Residual risk is ordering (06-04 depends on 06-01–06-03 completing first) and `legal.json` content discipline for the raw-URL E2E check (LOW).

---

### Cycle 1 Resolution Summary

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

#### Cycle 1 items refuted/benign (deferred in ledgers — confirmed, no action needed)
- `page.emulateMedia({ media: "print" })` deprecation claim — **refuted**: confirmed current/non-deprecated in `playwright-core/types/types.d.ts:2768-2791` (`@playwright/test@^1.66.0`).
- `import:notion` idempotency concern — **benign**: confirmed `scripts/check-idempotent.sh:6-13` runs `import:notion` + `git diff --exit-code`.

---

### Cross-Plan Assessment (Cycle 2)

#### Dependency ordering

The plans form a strict, correct linear chain: **06-01 → 06-02 → 06-03 → 06-04**.

- **06-02 depends on 06-01**: `generate-cv-pdf.mjs` requires prerendered `.output/public/en/cv.html` and `.output/public/de/cv.html`, which only exist after 06-01 adds the routes to `nuxt.config.ts:59` and creates `cv.vue`. The PDF's print styling also relies on 06-01's `@media print`/`@page` CSS.
- **06-03 depends on 06-01**: `LayoutFooter` links to `/cv` require the CV route to exist; 06-03 also adds `/cv` to footer navigation, presuming `nuxt.config.ts` prerender routes include `/en/cv`/`/de/cv` (added by 06-01).
- **06-04 depends on 06-02 and 06-03**: `check-phase6.sh` asserts PDF existence and legal page existence; `phase6.spec.ts` tests PDF hosting and legal navigation.

#### New / remaining risks

1. **MEDIUM — `cv.vue` minimark skills filtering underspecified** (06-01). The `docs.google.com` paragraph + orphaned `<hr>` filter is not pinned to an exact minimark node shape; the only precedent (`Intro.vue:28-35`) does `.find()`, not href-based filtering. If wrong, HIGH #1 regresses (raw Google Drive links on `/cv`, E2E `a[href*="docs.google.com"]` count-0 fails). **Mitigation:** pin the node shape in the plan action (see 06-01 Suggestions).
2. **MEDIUM — `/de/cv` noindex fragility** (06-03/06-04). The positive noindex check on `/de/cv` depends on `content/de/` lacking experience/skills/etc. content (confirmed true today). If DE CV content is added, `check-phase6.sh`'s noindex-on-`/de/cv` assertion breaks. **Mitigation:** document the dependency in `check-phase6.sh`.
3. **LOW — `legal.json` raw-URL discipline** (06-04 E2E). The zero-raw-`https://` visible-text check on legal pages requires `legal.json` to avoid raw URLs as anchor text. **Mitigation:** content discipline; 06-03 already requires zero raw `https://` visible link text.
4. **LOW — Ordering / preconditions.** `check-phase6.sh` requires a fresh `.output/public` (post double-generate) before running; the plan documents this precondition explicitly.

#### Cross-plan consistency check

No contradictions were found:
- 06-01's "filter `docs.google.com` from skills" ✓ aligns with 06-04's E2E zero-`docs.google.com` assertion.
- 06-01's `/de/cv` noindex ✓ aligns with 06-04's positive noindex check on `/de/cv` and `assert_absent` on `/en/cv`.
- 06-01/06-03's "check-phase5.sh frozen, check-phase6.sh owns Phase 6" ✓ is consistently documented across all four plans and matches the live `check-phase5.sh` (which contains no Phase 6 routes).
- 06-02's ephemeral port 0 vs serve-static port 4173 ✓ no collision with E2E webServer (port 4173).
- 06-02's double-generate lifecycle ✓ aligns with 06-04's `check-phase6.sh` assertions on both `public/cv/` and `.output/public/cv/`.

#### PII / legal compliance cross-cutting

- `notion-export/` git tracking: 57 tracked files confirmed (`git ls-files notion-export | wc -l = 57`); `.gitignore` does not ignore `notion-export/`. `T-06-10` (HIGH) and `PUBLISH-CHECKLIST.md` correctly record the binary owner decision (untrack/purge vs. keep private). This remains an **owner sign-off item**, not a plan defect.
- Contact allowlist consistent across all plans: `contact-allowlist.json` (email + LinkedIn, no phone) matches `content/en/profile/profile.md:6-14` and `content/de/profile/profile.md:6-14`.
- `check-leftovers.sh:27` `analytics\.` trap correctly flagged in 06-03; legal copy must avoid it.

#### Verdict on readiness for `/gsd-execute-phase`

**READY — all Cycle 1 findings are fully resolved in plan content.**

The four revised plans are internally consistent, source-grounded (every referenced file, line, composable, convention, and content item verified against the live tree), and form a correct linear dependency chain. Zero artifacts exist yet (purely additive), so there are no current regressions to worry about. The two MEDIUM execution risks (minimark filtering underspecification in 06-01; `/de/cv` noindex fragility if DE content expands) are readily mitigated within the existing plan scope and do not block execution.

**Recommended go/no-go:** Proceed with `/gsd-execute-phase` for 06-01 through 06-04 in wave order, with the 06-01 implementer pinning the minimark node shape and the 06-04 implementer documenting the `/de/cv` noindex dependency.

---

## Consensus Summary & Source-Grounding Triage (Cycle 2)

Single-reviewer cycle (`opencode`, grounded in 44 live codebase tool calls across `markuswagner.cloud/`). All 4/4 plans covered (`06-01`, `06-02`, `06-03`, `06-04`). Full raw OpenCode output preserved at `.planning/phases/06-cv-legal-publish-gate/.review-diagnostics/20261214T003923Z-gsd-review-r1w25c/gsd-review-opencode.md`.

### Agreed Strengths

- **All 7 Cycle 1 findings (2 HIGH + 5 MEDIUM) verified FULLY RESOLVED** in executable `PLAN.md` content (`must_haves`, task behaviors, actions, verify commands, and threat models) across `06-01` through `06-04`.
- Zero contradictions across the four plans; linear wave dependency chain (`06-01 → 06-02 → 06-03 → 06-04`) is sound.
- Zero new npm dependencies; PII/legal guardrails (`contact-allowlist.json`, `[OWNER TODO: ...]` placeholders, `notion-export/` 57-file tracking decision, `check-leftovers.sh:27` `analytics\.` trap) are consistent end-to-end.
- Reviewer explicit go/no-go verdict: **READY — Proceed with `/gsd-execute-phase`**.

### Triage of Concerns (Source-Grounded against `review.md` `cycle_summary` Rules)

#### Unresolved HIGH Concerns (0)

None.

#### Unresolved Actionable Non-HIGH Concerns (0)

None. Every non-HIGH item noted by OpenCode in Cycle 2 is already incorporated into `PLAN.md` actions/verify/preconditions or is a non-defect ordering/implementation note:

- **`cv.vue` skills minimark AST filtering (`06-01` MEDIUM — already incorporated in `06-01-PLAN.md:102` + `06-04-PLAN.md:109`):** `06-01-PLAN.md:102` already instructs mirroring `HomeIntro.vue`'s `MinimarkElement` slicing (`HomeIntro.vue:5` defines `type MinimarkElement = [string, Record<string, unknown>, ...unknown[]]`, already in `<context>`) to remove paragraph nodes containing `docs.google.com` links (`skills.md:9-11`) plus any orphaned leading `hr` node, and `06-04-PLAN.md:109` E2E explicitly verifies `a[href*="docs.google.com"]` count `0`. Implementer tip during `/gsd-execute-phase`: recursively check descendant `['a', { href }]` tuples in each `['p', ...]` node and strip any leading `['hr', ...]` (ignoring any leading comment node if present).
- **`/de/cv` `noindex` dependency on absent DE translations (`06-03`/`06-04` MEDIUM — already incorporated in `06-01-PLAN.md:29` + `06-04-PLAN.md:84`):** Both plans already specify the exact condition ("while DE imported sections fall back to EN"), mirroring `scripts/check-phase5.sh:189-195` (`NOINDEX_REQUIRED`) while DE translations remain explicitly deferred to v2 in `REQUIREMENTS.md:45`. Implementer tip during `/gsd-execute-phase`: include a brief inline comment in `check-phase6.sh` beside the `de/cv.html` check noting the v2 DE-content revisit trigger.
- **`check-phase6.sh` Wave 4 creation order (`06-04` MEDIUM — non-defect ordering dependency):** Already documented in `06-03-PLAN.md:128` (`T-06-07`); OpenCode explicitly notes "This is an ordering dependency, not a defect."
- **`legal.json` zero raw `https://` visible link text discipline (`06-04` LOW — already incorporated in `06-03-PLAN.md:22,78`):** `06-03-PLAN.md:22,78` already mandates zero raw `https://` visible link text on legal pages and `legal.json`.

### Divergent Views (Cycle 2)

None (single reviewer: OpenCode).
