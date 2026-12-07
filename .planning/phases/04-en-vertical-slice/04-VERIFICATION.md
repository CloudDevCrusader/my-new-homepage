---
phase: 04-en-vertical-slice
verified: 2026-12-07T10:29:18Z
status: passed
score: 18/18 must-haves verified
covered_files:
  - ".planning/phases/04-en-vertical-slice/04-01-PLAN.md"
  - ".planning/phases/04-en-vertical-slice/04-01-SUMMARY.md"
  - ".planning/phases/04-en-vertical-slice/04-02-PLAN.md"
  - ".planning/phases/04-en-vertical-slice/04-02-SUMMARY.md"
  - ".planning/phases/04-en-vertical-slice/04-03-PLAN.md"
  - ".planning/phases/04-en-vertical-slice/04-03-SUMMARY.md"
  - ".planning/phases/04-en-vertical-slice/04-04-PLAN.md"
  - ".planning/phases/04-en-vertical-slice/04-04-SUMMARY.md"
  - ".planning/phases/04-en-vertical-slice/04-05-PLAN.md"
  - ".planning/phases/04-en-vertical-slice/04-05-SUMMARY.md"
  - "markuswagner.cloud/app/components/about/Certifications.vue"
  - "markuswagner.cloud/app/components/content/About.vue"
  - "markuswagner.cloud/app/components/content/Home.vue"
  - "markuswagner.cloud/app/components/experience/Timeline.vue"
  - "markuswagner.cloud/app/components/experience/TimelineItem.vue"
  - "markuswagner.cloud/app/components/home/ExperienceTeaser.vue"
  - "markuswagner.cloud/app/components/home/Intro.vue"
  - "markuswagner.cloud/app/components/home/Projects.vue"
  - "markuswagner.cloud/app/components/home/Skills.vue"
  - "markuswagner.cloud/app/components/home/Social.vue"
  - "markuswagner.cloud/app/components/project/Detail.vue"
  - "markuswagner.cloud/app/components/project/ImportedList.vue"
  - "markuswagner.cloud/app/composables/useImported.ts"
  - "markuswagner.cloud/app/pages/experience.vue"
  - "markuswagner.cloud/app/pages/works/[slug].vue"
  - "markuswagner.cloud/app/pages/works/index.vue"
  - "markuswagner.cloud/app/pages/writing/[slug].vue"
  - "markuswagner.cloud/app/pages/writing/index.vue"
  - "markuswagner.cloud/app/utils/useNavigation.ts"
  - "markuswagner.cloud/content.config.ts"
  - "markuswagner.cloud/i18n/locales/de/navigation.json"
  - "markuswagner.cloud/i18n/locales/en/navigation.json"
  - "markuswagner.cloud/importer/clean.ts"
  - "markuswagner.cloud/importer/experience.ts"
  - "markuswagner.cloud/importer/run.ts"
  - "markuswagner.cloud/nuxt.config.ts"
  - "markuswagner.cloud/schemas/content-frontmatter.ts"
  - "markuswagner.cloud/scripts/check-leftovers.sh"
  - "markuswagner.cloud/scripts/check-phase4.sh"
  - "markuswagner.cloud/tests/importer/collections.test.ts"
  - "markuswagner.cloud/tests/importer/experience.test.ts"
  - "markuswagner.cloud/tests/importer/importer.test.ts"
  - "markuswagner.cloud/tests/importer/phase4-composable.test.ts"
  - "markuswagner.cloud/tests/importer/phase4-experience.test.ts"
  - "markuswagner.cloud/tests/importer/phase4-projects.test.ts"
  - "markuswagner.cloud/tests/importer/phase4-sections.test.ts"
covered_digest: "v4:sha256:3a88f04564ce41a911dad8033c2650f4d8ece121bed0b9763a90574447a6f22f"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 4: EN vertical slice Verification Report

**Phase Goal:** Visitors can read the full portfolio in English, generated from the import
**Verified:** 2026-12-07T10:29:18Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

The phase goal is observably achieved: the English site is generated from the committed
Notion import and renders every required surface — home (intro + allowlisted contact,
skills, experience teaser, featured projects), the `/experience` timeline, `/works` and
`/writing` lists with per-project detail pages and `/notion/` images, and certifications +
education on `/about`. A fresh `nuxt generate` exits 0 and produces those pages for both
locales; a fresh import reproduces the committed generated tree byte-for-byte.

### Observable Truths

| #   | Truth   | Status     | Evidence       |
| --- | ------- | ---------- | -------------- |
| 1   | Home shows the intro and allowlisted contact from the imported profile (SC1, D-01) | ✓ VERIFIED | `home/Intro.vue` queries `profile_<locale>`; `home/Social.vue` renders only `email`/`linkedin` allowlist entries with per-type scheme guard. `en.html` contains `Markus Wagner` + `mailto:jobsearch@markuswagner.cloud`. `phase4-sections.test.ts` asserts allowlist = `[email, linkedin]`, no phone, intro starts `Hi, my name is Markus`. |
| 2   | Home shows the skills section (SC1, SECT-02) | ✓ VERIFIED | `home/Skills.vue` renders `skills_<locale>` body via ContentRenderer; `en.html` has an `<h3>Skills</h3>` and the skills body. `phase4-sections.test.ts` asserts titled, >200-char body containing `**Development Skills**`. |
| 3   | A work-experience timeline is visible at `/experience` (SC2, D-02) | ✓ VERIFIED | `pages/experience.vue` → `ExperienceTimeline`; `.output/public/en/experience.html` (and `de/experience.html`) render the roles incl. `Wirl Ingenieure`, `Full Stack Cloud-Developer`, `/notion/logo.png`, and `Core Business`/`My Tasks` bodies. |
| 4   | The single experience page is split into one file per role with `from/to/company/position/logo/kind` (D-02) | ✓ VERIFIED | 9 files under `content/en/experience/` = 9 date headings; each carries the role frontmatter. `phase4-experience.test.ts` pins order/fields to the source; `importer.test.ts` asserts role count = date-heading count and no `experience.md`. |
| 5   | Role bodies keep Core Business/Tasks; education stays its own type (D-02) | ✓ VERIFIED | Every role body contains `### Core Business` (spot-check + test); `content/en/education/education.md` has `type: education`; `phase4-sections.test.ts` asserts education remains its own dated type. |
| 6   | Company projects are listed at `/works` with detail pages (SC3, D-03/D-04) | ✓ VERIFIED | `pages/works/index.vue` + `[slug].vue` query `project_<locale>` filtered `kind=company`; 8 company detail HTML pages under `.output/public/en/works/`. `phase4-projects.test.ts` derives the split from the export layout. |
| 7   | Personal projects/articles are listed at `/writing` with detail pages (SC3, D-03/D-04) | ✓ VERIFIED | `pages/writing/index.vue` + `[slug].vue` filtered `kind=personal`; 3 detail HTML pages under `.output/public/en/writing/`. |
| 8   | The split uses frontmatter `kind` company vs personal (D-03) | ✓ VERIFIED | `content/en/project/*.md` = 8 `kind: company`, 3 `kind: personal`; `phase4-composable.test.ts` proves `queryImportedProjects` returns only the matching kind and `queryImportedProject` returns `null` on kind mismatch. |
| 9   | The `/imported/[type]/[slug]` route and `/imported` collection prefix are gone (D-04) | ✓ VERIFIED | No `app/pages/imported/` dir; `content.config.ts` uses `prefix: \`/${type}\``; `check-phase4.sh` greps `app content.config.ts nuxt.config.ts` for `/imported` and passes. `collections.test.ts` asserts no `/imported` prefix. |
| 10  | Project/experience images come from `/notion/` only (D-07) | ✓ VERIFIED | `TimelineItem`, `project/Detail`, `project/ImportedList` filter `src.startsWith('/notion/')`; integrity + phase4 tests assert every `/notion/` ref exists on disk; external-image grep gate over `content/en` and output HTML is empty. |
| 11  | `de` requests fall back to EN data; `de` imported collections are empty (D-08) | ✓ VERIFIED | `useImported.ts` falls back to `<type>_en` when the localized collection is empty; `phase4-composable.test.ts` asserts `['project_de','project_en']` call order and EN rows for `de`; `content/de/{type}` dirs are empty and `de/experience.html` renders the EN roles. |
| 12  | Certifications and education are listed on About from imported content (SC4, D-05, SECT-06) | ✓ VERIFIED | `about/Certifications.vue` renders `education_<locale>` + `certifications_<locale>`; `About.vue` renders the profile body then certifications. `en/about.html` contains `Certifications`, `Education`, `Hi, my name is Markus`, `/notion/aws-solution-architect.png`. |
| 13  | Home has an experience teaser and featured projects from the imported collection, not Canvas `projects/*.json` (D-01/D-03) | ✓ VERIFIED | `ExperienceTeaser.vue` → `ExperienceTimeline :limit="3"` + see-all; `Projects.vue` queries `project_<locale>` (3 company + 2 personal). `en.html` has 3 role headings, `/experience`, `/works/<slug>`, `/writing/<slug>`. Canvas `content/*/projects` and `public/projects` are deleted. |
| 14  | No Canvas/Hugo hero copy remains; no external image URLs in rendered content (D-05/D-07) | ✓ VERIFIED | `content/en/1.index.md` is a bare `::home` block; `en.html` has no `Hugo`/`faq`; external-image grep gate over `content/en` and output HTML is empty; `phase4-sections.test.ts` asserts no `Hugo`/`hero_title`/lorem in the profile. |
| 15  | All Canvas sample collections/content/assets are removed (D-05) | ✓ VERIFIED | `content/{en,de}/{projects,articles}`, `faq.json`, `2.works.md`, `3.writing.md`, `stack.json`, `public/{projects,articles}` are absent; `content.config.ts` no longer defines `articles_*`/`projects_*`/`faq_*`/`stack` or the Canvas schemas (`collections.test.ts` asserts removal). |
| 16  | Layout, nav, footer and the Resend contact form still work (D-05) | ✓ VERIFIED | `app/layouts/default.vue`, `layout/Navbar.vue`, `layout/Footer.vue` present; `en.html` renders nav links (`/en/experience`, `/en/works`, `/en/writing`, `/en/about`, `/en/contact`) and the footer (`© Markus Wagner`); `content/Contact.vue` keeps the Resend wiring and `.output/public/en/contact.html` renders the form. Live send is external (unchanged by this phase, no API key in build). |
| 17  | A second import run produces no diff in `content/` (SC5, D-06) | ✓ VERIFIED | `importer.test.ts` "two runs give identical trees and bytes"; independently, a fresh `tsx importer/cli.ts --out /tmp/ph4import` diffs clean against the committed `content/en` type dirs and `public/notion` (only hand-authored `1.index.md`/`4.about.md`/`5.contact.md` are importer-untouched). |
| 18  | `test`, `typecheck`, `lint`, `generate` and `check:idempotent` all pass (D-06) | ✓ VERIFIED | `vitest run` → 99 passed (13 files); `eslint .` → exit 0; `tsc -p .nuxt/tsconfig.app.json --noEmit` → exit 0; `nuxt generate` (Node 26) → exit 0, build complete; `check-phase4.sh` → `OK: phase 4 gate passed`. Idempotency independently confirmed (truth 17). |

**Score:** 18/18 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected    | Status | Details |
| -------- | ----------- | ------ | ------- |
| `markuswagner.cloud/importer/experience.ts` | `splitExperience()` role splitter | ✓ VERIFIED | 108-line line-scanner; emits chunks with structured frontmatter; duplicate-id throw; called from `run.ts`. |
| `markuswagner.cloud/tests/importer/experience.test.ts` | role split + external-image tests | ✓ VERIFIED | 103 lines; covers freelance/part-time kind, markdown-link company, content preservation, duplicates, external image stripping. |
| `markuswagner.cloud/app/pages/works/[slug].vue` | company project detail | ✓ VERIFIED | Resolves `queryImportedProject(locale, slug, 'company')`; 404 on missing/kind-mismatch. |
| `markuswagner.cloud/app/pages/writing/[slug].vue` | personal project detail | ✓ VERIFIED | Same contract with `kind = personal`. |
| `markuswagner.cloud/app/composables/useImported.ts` | allow-listed queries + EN fallback | ✓ VERIFIED | 54 lines; collection names from allowlist; JS `order` sort; plain EN fallback. |
| `markuswagner.cloud/app/components/experience/Timeline.vue` | timeline list + `limit` | ✓ VERIFIED | Queries `experience_<locale>`, optional `limit`, Canvas-styled `<ol>`. |
| `markuswagner.cloud/app/pages/experience.vue` | `/experience` page | ✓ VERIFIED | SEO meta + Divider + `<ExperienceTimeline />`. |
| `markuswagner.cloud/app/components/about/Certifications.vue` | education + certifications | ✓ VERIFIED | Renders both imported collections via ContentRenderer. |
| `markuswagner.cloud/app/components/home/Skills.vue` | home skills | ✓ VERIFIED | Renders `skills_<locale>` body in titled section. |
| `markuswagner.cloud/app/components/home/ExperienceTeaser.vue` | teaser + see-all | ✓ VERIFIED | `ExperienceTimeline :limit="3"` + `NuxtLinkLocale` to `/experience`. |
| `markuswagner.cloud/app/components/home/Intro.vue` | hero from profile | ✓ VERIFIED | `profile_<locale>` opening paragraph + contact; scheme-guarded links. |
| `markuswagner.cloud/scripts/check-phase4.sh` | phase gate | ✓ VERIFIED | Composes leftover gate, `/imported`, Canvas dirs, external images, required pages, Hugo; exits 0. |

### Key Link Verification

| From | To  | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| `importer/run.ts` | `importer/experience.ts` | `splitExperience` on the experience chunk | ✓ WIRED | `run.ts:14` imports, `run.ts:73` calls before `writePage`. (CLI reported "Target not referenced" — Nuxt/relative-path false negative; verified manually.) |
| `importer/write.ts` | `schemas/content-frontmatter.ts` | `frontmatterSchema.parse` | ✓ WIRED | `write.ts:5` imports, `write.ts:17` parses. |
| `pages/works/[slug].vue` | `content.config.ts` (`project_<locale>`) | `queryImportedProject` → `queryCollection` | ✓ WIRED | `[slug].vue:7` calls the composable that queries `project_<locale>` filtered by kind. |
| `content.config.ts` | `schemas/content-frontmatter.ts` | collection prefix from `CONTENT_TYPES` | ✓ WIRED | `content.config.ts:4` imports `collectionSchema, CONTENT_TYPES, LOCALES`; `prefix: \`/${type}\``. |
| `experience/Timeline.vue` | `composables/useImported.ts` | `queryImportedList('experience', locale)` | ✓ WIRED | `Timeline.vue:12`. |
| `home/Intro.vue` | `content/en/profile/profile.md` | `queryImportedList('profile')` | ✓ WIRED | `Intro.vue:9`; contact comes from profile frontmatter. |
| `home/ExperienceTeaser.vue` | `experience/Timeline.vue` | `:limit` prop | ✓ WIRED | `<ExperienceTimeline :limit="3" />` (auto-import). |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `home/Intro.vue` | `profile` | `profile_<locale>` collection (`content/en/profile/profile.md`) | Yes — real imported profile body + allowlisted contact | ✓ FLOWING |
| `home/Skills.vue` | `skills` | `skills_<locale>` collection | Yes — imported skills body | ✓ FLOWING |
| `experience/Timeline.vue` | `roles` | `experience_<locale>` collection (9 role files) | Yes — 9 imported roles, ordered | ✓ FLOWING |
| `project/ImportedList.vue` | `projects` | `project_<locale>` filtered by kind | Yes — 8 company / 3 personal | ✓ FLOWING |
| `about/Certifications.vue` | `education`, `certifications` | `education_<locale>`, `certifications_<locale>` | Yes — imported bodies + `/notion/` images | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Full unit/behavioral suite | `corepack pnpm exec vitest run` | 99 passed (13 files) | ✓ PASS |
| Lint | `corepack pnpm exec eslint .` | exit 0, no diagnostics | ✓ PASS |
| App typecheck | `corepack pnpm exec tsc -p .nuxt/tsconfig.app.json --noEmit` | exit 0 | ✓ PASS |
| Static generation | `mise exec node@26 -- node ./node_modules/nuxt/bin/nuxt.mjs generate` | exit 0, "Build complete in 11.3s" | ✓ PASS |
| Phase gate | `bash scripts/check-phase4.sh` | `OK: phase 4 gate passed` | ✓ PASS |
| Import idempotency (independent) | `tsx importer/cli.ts --input ../notion-export --out /tmp/ph4import` then `diff -rq` vs committed | type dirs + `public/notion` identical; only hand-authored wrappers differ | ✓ PASS |
| Rendered home sections | grep `.output/public/en.html` | `Markus`, `skills`, `/experience`, `/works/`, `/writing/`, `mailto:` present; `Hugo`/`faq` absent | ✓ PASS |
| Rendered experience/about | grep `.output/public/en/{experience,about}.html` | roles + `/notion/` logos + `Core Business`; `certif` + `Education` present | ✓ PASS |

### Probe Execution

No probes are declared or implied for this phase (no `scripts/*/tests/probe-*.sh`, no probe references in PLAN/SUMMARY). Step 7c: not applicable.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| SECT-01 | 04-04, 04-05 | Intro & contact | ✓ SATISFIED | `home/Intro.vue` + `home/Social.vue` render `profile_<locale>` intro + allowlisted contact; `en.html` has name + `mailto:`; `phase4-sections.test.ts` (SECT-01 block). |
| SECT-02 | 04-04, 04-05 | Skills | ✓ SATISFIED | `home/Skills.vue` renders `skills_<locale>`; `en.html` skills section; `phase4-sections.test.ts` (SECT-02 block). |
| SECT-03 | 04-01, 04-03, 04-04, 04-05 | Work experience timeline | ✓ SATISFIED | 9 role files + `/experience` timeline + home teaser; `phase4-experience.test.ts`, `phase4-composable.test.ts` (ordering), generated `experience.html`. |
| SECT-04 | 04-02, 04-04, 04-05 | Company projects | ✓ SATISFIED | `/works` list + 8 detail pages from `kind: company`; `phase4-projects.test.ts`, `phase4-composable.test.ts`. |
| SECT-05 | 04-02, 04-04, 04-05 | Personal projects & articles | ✓ SATISFIED | `/writing` list + 3 detail pages from `kind: personal`; same tests. |
| SECT-06 | 04-03, 04-05 | Certifications | ✓ SATISFIED | `about/Certifications.vue` renders certifications + education; `en/about.html` has `Certifications` + `/notion/` images; `phase4-sections.test.ts` (SECT-06 block). |

All six phase requirement IDs are declared in plan frontmatter and accounted for. No
orphaned requirements: `REQUIREMENTS.md` maps exactly SECT-01..06 to Phase 4, and each is
claimed by at least one plan.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| — | — | No `TBD`/`FIXME`/`XXX` debt markers in phase-changed source | — | None. `PLACEHOLDER_TITLES` / "placeholder-page" are legitimate importer identifiers, not debt markers. |

No stub artifacts: every page/component issues a real `queryCollection` and renders the
result (see Data-Flow Trace). No empty-handler, static-return, or hardcoded-empty-data
stubs found in the phase's changed files.

### Previously Recorded Advisories (not re-litigated here)

These gates already ran for this phase and are recorded separately; they are referenced
for context and are intentionally **not** duplicated as verifier gaps:

- `04-VALIDATION.md` — Nyquist validation, 6/6 covered.
- `04-SECURITY.md` — threat register, 12/12 threats closed.
- `04-UI-REVIEW.md` — visual/UX audit, 10/24 with layout/copy findings (page container,
  empty hero image `src`, raw-URL link copy, `riddle-rush` checklist). These are visual/copy
  quality items; the `riddle-rush` "Project Checklist" text is present in the Notion export
  source itself (`Personal Projects and Articles/Riddle Rush …md`), i.e. genuine imported
  content, not a leftover Canvas artifact or importer stub.
- `04-REVIEW.md` + `04-REVIEW-DISPOSITION.md` — 0 critical; WR-02 (typecheck) and WR-04
  (role assertions) fixed in `425bbf0`; remaining warnings/infos deferred with reasons
  (WR-01 open-ended-role edge case is latent — every current role has an explicit end date).

### Gaps Summary

No gaps. All 18 merged must-have truths are verified against the codebase, generated output,
and behavioral tests; all six requirement IDs are satisfied; all key links are wired and data
flows from the imported collections. The phase goal — visitors can read the full portfolio in
English, generated from the import — is achieved. Visual/copy polish remains tracked in the
separate, previously recorded UI review.

---

_Verified: 2026-12-07T10:29:18Z_
_Verifier: the agent (gsd-verifier)_
