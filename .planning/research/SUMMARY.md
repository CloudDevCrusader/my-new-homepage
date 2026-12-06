# Project Research Summary

**Project:** Markus Wagner Portfolio (markuswagner.cloud)
**Domain:** Bilingual (EN/DE) developer/cloud-engineer portfolio + CV, generated from a Notion export into Nuxt Content v3
**Researched:** 2026-12-06
**Confidence:** MEDIUM (repo and export facts HIGH; Nuxt Content/i18n/Vercel behaviour not re-verified against live docs)

## Executive Summary

This is a small, static, job-seeking portfolio. The primary conversion is a recruiter contacting the owner. The recommended build is an **offline, committed-output importer**: a standalone `tsx` script (`pnpm import:notion`) reads `notion-export/`, parses the pseudo-frontmatter and `_all.csv` files, cleans Notion artifacts, copies assets, validates against one shared Zod schema, and writes deterministic files into `markuswagner.cloud/content/{en,de}` and `public/`. Nuxt Content only sees clean, schema-valid files. It is not a Nuxt build hook, and there is no live Notion sync. The site uses Nuxt 4, Nuxt UI 4, Nuxt Content 3 (per-locale collections generated in a loop), @nuxtjs/i18n 10 (`prefix` strategy), and `nuxt generate` for Vercel.

All four research files agree on one finding that changes the plan: **`markuswagner.cloud/` is a full copy of the HugoRCD "canvas" template, not a clean starter.** It carries Quasar, content-island, nuxt-studio, Resend, vue-sonner, `fr` locale content and `canvas.hrcd.fr` config. `my-canvas/` is empty. The first phase must therefore be a strip-down and re-point, including the `fr`→`de` swap, and the template's strict schemas (`.nonempty()`, `image: url()`) must be replaced because they would reject the sparse real data.

The key risks are:
1. **PII.** The export contains a personal mobile number and email. Strip the phone at the import boundary, obfuscate the email, and add a build check.
2. **German content has no source.** Use a reviewed, committed DE override layer with EN fallback. No runtime or build-time machine translation.
3. **Messy Notion data.** Hash-suffixed names, NFC/NFD, URL-encoded asset paths, placeholder pages, and a CSV/page join with title mismatches.
4. **Legal and publish gates.** A German Impressum and Datenschutz page are required, and client logos or NDA details need owner review.

## Key Findings

### Recommended Stack

Almost everything is already installed. Keep nuxt 4.7, @nuxt/ui 4.13.1, @nuxt/content 3.17.0, @nuxtjs/i18n 10.8.0, @nuxt/image 2.2.1, zod 4.6.7 and @nuxtjs/seo. Add only the import tooling as devDependencies. Remove the canvas leftovers. Details are in STACK.md.

**Core technologies:**
- **Nuxt Content v3 per-locale collections** (`projects_en`, `projects_de`, …, built by a loop): documented pattern; `type: 'page'` for markdown bodies, `type: 'data'` for skills/certs/contact.
- **tsx + csv-parse (`bom: true`) + gray-matter:** zero-config TypeScript import script. Use plain line-level parsing plus csv-parse, not a general Notion converter. Prefer `_all.csv` for structured fields and the `.md` for prose.
- **Shared Zod module (`content/schemas.ts`):** imported by both the importer and `content.config.ts`, so the "unified model" requirement is enforced mechanically. Only `id`/`title` are required.
- **@nuxtjs/i18n `prefix` strategy, `en`/`de`:** UI strings live in `i18n/locales`, page content lives in Content collections, and the two are never mixed.
- **@nuxt/image + ProseImg override:** optimise body images; serve GIF/SVG unoptimised.
- **`nuxt generate` on Vercel** (pnpm pinned): avoids SQLite in a serverless function.
- **vitest (scoped to the importer only):** justified by the PROJECT.md clause "add tests only where the import model needs it".
- **Remove:** nuxt-quasar-ui, quasar, @content-island/nuxt, vue-sonner, resend, and nuxt-studio (it conflicts with Notion as source of truth).

### Expected Features

**Must have (table stakes):**
- Hero/intro with an "open to work" status and engagement types
- Contact section with an obfuscated email, LinkedIn and GitHub; **no public phone number**
- Grouped skills with years-of-experience chips
- Work experience timeline
- Company projects (list and detail), personal projects and articles
- Certifications with metadata
- EN/DE routes with switcher, hreflang and EN fallback
- Baseline SEO: OG, sitemap, JSON-LD `Person`
- Dark/light mode, responsive layout, custom 404
- Hosted per-language PDF CV, plus a `/cv` print-friendly page replacing the Google Docs link
- **Impressum and privacy pages (launch blocker in Germany)**
- Import cleanup: decoded links and assets, placeholders dropped, duplicates removed

**Should have (differentiators):**
- Tag filtering with skill↔project cross-links (the data already exists)
- Case studies for 2–3 flagship projects (ScaleNC/AWS, DTAD, Riddle Rush), with architecture diagrams
- Dynamic OG images
- Personality block ("character sheet", strengths)

**Defer (v2+):**
- Build-time PDF generation (print CSS covers about 80%)
- Contact form (needs new infrastructure)
- Analytics, RSS, motion polish
- Machine-assisted DE workflow

**Anti-features:** skill percentage bars, a cookie banner or tracking, a runtime-translated DE, a CMS, a live Notion API, the age line ("33-year-old"), and unreviewed client-confidential details or logos.

### Architecture Approach

The importer is a pipeline of pure, fixture-testable stages: `discover` (NFC, strip the hash, manifest) → `parse` (markdown pseudo-frontmatter, CSV, a dedicated index-page splitter) → `normalize` (merge by slug, drop placeholders, dedupe, PII allowlist) → `assets` (decode once, resolve, copy to `public/notion/<id>/`, rewrite to absolute URLs) → `localize` (EN, plus DE overrides over EN with `translated:false` fallback) → `validate` (shared Zod, collect all errors) → `emit` (deterministic, write-if-changed, a manifest for stale files) → `import-report.json`. IDs derive from titles, not Notion hashes. Generated and hand-authored files are kept separate, so re-imports are idempotent.

**Major components:**
1. **Template triage/de-templating** — rename the package, remove `fr`, hrcd and the unused modules, and fix `site.url`, locales and prerender routes.
2. **Shared Zod schema** — a unified `Entry` envelope with a `kind` discriminator, and optional fields by default.
3. **Importer** — the stages above, with a PII allowlist and a report.
4. **Per-locale collections** — a loop over `['en','de']`, with `asSeoCollection` kept for page collections.
5. **Section components** — `IntroContact`, `SkillsMatrix`, `ProjectGrid`, `ProjectDetail`, `CertificationList`, plus the catch-all `[...slug].vue` querying `*_${locale}`.

### Critical Pitfalls

1. **Building on a divergent baseline (P1)** — audit and strip the canvas scaffold first, and rewrite `content.config.ts` from scratch.
2. **PII published or committed (P2)** — strip `tel:`, obfuscate the email, add a build/CI grep check, and decide whether `notion-export/` stays tracked (history scrubbing needs `git filter-repo`).
3. **Filename as identity and broken assets (P3/P4/P20)** — NFC-normalise, slug from titles, fail on collisions and unresolved links, decode exactly once, and run the importer on Linux CI.
4. **German content with no source (P9)** — a reviewed DE overlay with EN fallback, `noindex` and no hreflang on untranslated pages, a stale-source hash, and no build-time MT.
5. **Schema too strict or too loose (P8) and a non-idempotent importer (P10)** — profile the real data first; the output must be deterministic and diff-clean on a re-run.

Also relevant: P5 (Notion HTML via an AST pass), P6 (CSV/page precedence), P7 (placeholders), P14 (timeline dates), P16 (client logos and NDA), P19 (don't over-engineer the importer).

## Implications for Roadmap

### Phase 1: Baseline Triage & De-templating
**Rationale:** The scaffold is a canvas copy, and everything else builds into its structure. Low risk, and it unblocks the rest.
**Delivers:** A package rename; Quasar, content-island, Studio, Resend and vue-sonner removed; `fr` content removed; locales switched to `en`/`de`; `site.url`/`name`/prerender fixed; `.nuxt`/`.data` untracked; pnpm and the `better-sqlite3` build approval checked; a decision on whether `notion-export/` stays tracked.
**Addresses:** Site identity placeholders.
**Avoids:** P1, P17.

### Phase 2: Unified Model & Importer Skeleton
**Rationale:** Model-first prevents rework. Profile the real data (field fill rates) before fixing the schema.
**Delivers:** The shared Zod schema; `discover` with an NFC, ID-keyed manifest; CLI, report and fixtures; vitest scoped to the importer.
**Uses:** tsx, zod, csv-parse.
**Avoids:** P3, P8, P19.

### Phase 3: Project Parsing, Normalization & Assets
**Rationale:** The most mechanical and highest-value piece. Assets must land before any rendering.
**Delivers:** Company and personal project records from md plus `_all.csv`, placeholders dropped, dates parsed, tags normalised, and assets copied and rewritten.
**Implements:** `parse/markdown`, `parse/csv`, `normalize`, `assets`.
**Avoids:** P4, P5, P6, P7, P15.

### Phase 4: Index-Page Parser & PII Safety
**Rationale:** The hardest parse (nested skills, asides, certs), so it comes after the simple pages prove the model. PII handling must precede any render.
**Delivers:** Profile, contact, strengths, skills (with years) and certifications. A phone denylist, an email policy, a `fixes.yml` for typos, and a PII grep check.
**Avoids:** P2, P18.

### Phase 5: Emit, Collections & EN Vertical Slice
**Rationale:** The first end-to-end result (`pnpm import:notion && pnpm dev`) proves the pipeline cheaply before DE.
**Delivers:** A deterministic emit with a stale-file manifest and a double-run diff test; per-locale collections; section components and detail pages; and a decided source for the work-experience timeline (see Gaps).
**Avoids:** P10, P14.

### Phase 6: German Localization & i18n
**Rationale:** It needs the translation policy decided, and it reuses the loop-generated collections.
**Delivers:** DE override files, the `translated:false` fallback with a notice, UI catalogs with a key-parity check, the switcher and hreflang, a DE coverage report, and the Nuxt UI `de` locale.
**Avoids:** P9, P11, P12.

### Phase 7: SEO, CV, Legal & Publish Gate
**Rationale:** The launch blockers and polish all depend on final identity and content.
**Delivers:** Per-locale SEO, OG, sitemap filtering and JSON-LD; the `/cv` page with print CSS and a hosted per-language PDF; Impressum and Datenschutz; an owner review of clients, logos and NDA details (a `public` flag); a Vercel `nuxt generate` deploy with a 404/link check and a PII grep; and tag filtering as the one differentiator.
**Avoids:** P13, P16, P2.

### Phase Ordering Rationale
- The dependency chain is schema → parse → normalize → assets → emit → collections → pages → localization → polish.
- De-templating comes first so nothing is built into the `fr` structure.
- EN end-to-end comes before DE.
- The riskiest parse (the index page) comes after the model is proven.
- The legal and PII gates sit at the end, but the PII redaction logic lives in Phase 4 so that nothing leaks earlier.

### Research Flags

Phases needing deeper research during planning (`/gsd-plan-phase --research-phase <N>`):
- **Phase 5:** Nuxt Content v3 specifics (SQLite on Vercel, `prefix` plus i18n routing, `asSeoCollection` constraints, `nuxt generate` plus `crawlLinks`).
- **Phase 6:** The i18n and content-collection integration (one collection per locale vs a `locale` field), the Nuxt UI locale export name, and the translation workflow (a product decision).
- **Phase 7:** @nuxtjs/seo with i18n and hreflang, the Impressum/DDG §5 requirements, and PDF generation if print CSS proves insufficient.

Standard patterns (skip research):
- **Phases 1, 2, 3 and 4:** remark/unified rewriting, CSV parsing, slugging and Zod schema design are well-documented. The work is data-specific and is covered by the fixtures.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH (versions, import approach) / MEDIUM (Vercel static, UI locale) | Versions verified via `npm view` and local inspection; docs not fetched |
| Features | MEDIUM | Content facts from the export are HIGH; portfolio conventions and the German legal points are general knowledge |
| Architecture | MEDIUM-HIGH | The export and repo were inspected; Nuxt Content/i18n behaviour is from the existing config plus prior knowledge |
| Pitfalls | MEDIUM | Export-specific items HIGH; framework behaviours MEDIUM |

**Overall confidence:** MEDIUM

### Gaps to Address

- **Work-experience timeline source conflict:** FEATURES.md reports about 9 dated entries (2015–2026) in the root page, while ARCHITECTURE.md and PITFALLS.md found no dated employers or roles in the export. Re-inspect the root page at Phase 2 or 4. If the data is absent, author `experience.yml` by hand (recommended) or add it to Notion and re-export.
- **German translation source:** decide hand-written vs machine-draft-then-review before Phase 6. The recommendation is a reviewed DE override layer, and an opt-in `import:translate` command only if wanted.
- **PII and publish decisions (owner):** remove the phone entirely (recommended), the email approach (obfuscation vs a form), whether to publish an Impressum address, whether `notion-export/` stays tracked, and which client projects and logos are safe to name.
- **Skills/certifications in the export:** the sources disagree on whether the index page holds them (FEATURES says yes, PITFALLS P8 says no). Confirm in Phase 4. Certification metadata (issuer, year, URL) needs to be added by hand either way.
- **Source typos and the `fixes.yml` policy** (`Nuxtt`, `Cocumber`, `Plattform`, mojibake): fix them in an owner-approved map, not by silent regex.
- **Stale `.planning/codebase/` docs:** treat them as unreliable. Optionally re-run the codebase mapping after Phase 1.
- **Unverified technical items:** whether `better-sqlite3` can be dropped on Node 22+, the Nuxt UI `de` locale export, and Vercel prerender specifics. Check these during Phases 1, 5 and 6.
- **Stray Notion files under `.planning/research/`** (STACK.md item 4): confirm they are intentional before committing.

## Sources

### Primary (HIGH confidence)
- Local inspection of `markuswagner.cloud/package.json`, `nuxt.config.ts`, `content.config.ts` and `content/`
- Local inspection of `notion-export/**` (the root page, project pages, the `_all.csv` files and assets)
- npm registry (`npm view`), 2026-12-06 (the package versions)
- `.planning/PROJECT.md`

### Secondary (MEDIUM confidence)
- Portfolio/CV conventions and anti-patterns (community practice)
- Nuxt Content v3 per-locale collections, @nuxtjs/i18n `prefix` strategy and @nuxtjs/seo integration (prior knowledge cross-checked against the existing config)

### Tertiary (LOW confidence, needs validation)
- The German Impressum (DDG §5) and GDPR specifics. Verify before launch.
- Nuxt Content on Vercel (static prerender and SQLite), and `node:sqlite` replacing `better-sqlite3`

---
*Research completed: 2026-12-06*
*Ready for roadmap: yes*
