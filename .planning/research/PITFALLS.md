# Domain Pitfalls

**Domain:** Notion-export-driven, bilingual (EN/DE) Nuxt 4 + Nuxt Content portfolio
**Researched:** 2026-12-06
**Overall confidence:** MEDIUM. Export-specific findings were verified by reading the actual `notion-export/` files and `markuswagner.cloud/nuxt.config.ts` (HIGH). General Nuxt Content/i18n behaviour comes from prior knowledge and was not re-verified against current docs (MEDIUM). Check the Nuxt Content and @nuxtjs/i18n docs at phase-planning time.

## Findings from this repo that change the plan

1. **`markuswagner.cloud/` is not the untouched starter that PROJECT.md describes.** Its `nuxt.config.ts` is a copy of the `my-canvas` (HugoRCD/canvas) config:
   - It uses locales `en`/`fr`, `site.url: https://canvas.hrcd.fr`, and Studio pointed at `HugoRCD/canvas`.
   - It loads `@content-island/nuxt`, `nuxt-quasar-ui`, `nuxt-studio`, `@nuxtjs/seo`, Resend and websocket Nitro hooks.
   - `content/en`, `content/fr` and `content.config.ts` already exist, with canvas schemas (`image: z.string().url()`, `readingTime`, and so on).
   - Reconcile this with PROJECT.md before phase 1 (see Pitfall 1).
2. **The export has a curly apostrophe in its folder name:** `Markus Wagner’s Portfolio` (U+2019). Hash suffixes are 32 hex characters.
3. **Metadata is not frontmatter.** Property blocks appear as body lines (`Tags: .NET, WPF`, `Images: Brother%20Truck%20Showcase/IMG_0831.jpg`, `Project Description:`), followed by a trailing "November 30, 2022 Add Picture" line (a Notion created-date plus button text).
4. **The root page contains the personal phone number** (`tel:004915257665249`) and email (`mailto:jobsearch@…`). It also has duplicated `<aside>` LinkedIn blocks, `<img>` icons hot-linked from icons8 and flaticon, and a job-seeking `<aside>` paragraph.
5. **There are two CSVs per database** (`X.csv` and `X_all.csv`), with a BOM on the first header, plus an orphan `Projects d212….csv`. `_all.csv` has richer columns (Technologies, URL, Milestone) than the pages. Some rows have no matching `.md`, for example "Cleaning Roboter Frontend" is a short row.
6. **Typos and mojibake are in the source** ("templateś", "noticeď", "Plattform", "Planing"). The German side will need translation of text that is already imperfect.
7. **Assets are scattered.** Many sit loose at the export root (`porsche.webp`, `LOGO.png`, `OIP.jpg`) and others in per-page folders (`Untitled.png`, `Untitled 1.png`). Some are `.gif`, `.svg` and `.webp`.
8. **There are no certifications, skills or work-experience pages in the export.** Only the intro, contact, and two project databases are there. Required sections such as skills, a work timeline and certifications must come from the root page, the cert images (`aws-solution-architect.png`) or authored content.

## Critical Pitfalls

### Pitfall 1: Building on a stale or divergent app baseline
**What goes wrong:** The import is written against an assumed "clean starter" while the app actually contains canvas schemas, French locales, Studio and Quasar. Result: schema collisions, `fr` routes shipping, and canvas branding or analytics leaking into production.
**Why it happens:** PROJECT.md and the real tree disagree.
**Consequences:** `content/en|fr` and the canvas `commonProjectSchema` (requires `image` as a URL and `link` as a URL) reject local images and projects with no URL. The build fails or content is silently dropped. Prerender `routes: ['/en','/fr']` 404s for German.
**Prevention:** Phase 1 should be a baseline audit plus strip-down:
- Decide which canvas modules to keep. Likely drop `nuxt-quasar-ui`, `@content-island/nuxt`, `nuxt-studio` and Resend unless wanted.
- Rewrite `content.config.ts` from scratch for the unified model.
- Change locales to `en`/`de`.
- Remove canvas content and the `fr` directory.
- Replace `site.url`, Studio repo and prerender routes.
**Detection:** `grep -ri "hrcd\|canvas\|fr" nuxt.config.ts content.config.ts`. A build that emits `/fr` routes.
**Phase:** Foundation / app baseline (phase 1).

### Pitfall 2: Personal phone, email and other PII published or committed by default
**What goes wrong:** The importer copies the root page verbatim, so `tel:` links and `mailto:` addresses go into the static HTML, sitemap and git history, and are then scraped.
**Why it happens:** The export is treated as safe because it was "the portfolio". Notion pages are often written for a private audience.
**Consequences:** Spam and phishing exposure, and a phone number you can't retract once it's in a public repo's history. CONCERNS.md already flags the export as committed.
**Prevention:**
- Put a PII policy in the importer before anything renders.
- Allowlist contact fields in a single config or env (`NUXT_PUBLIC_CONTACT_EMAIL`).
- Drop or redact phone numbers by default (a regex for `tel:` and `\+?\d{10,}`), and obfuscate the email or use a contact form or LinkedIn.
- Add a build-time check that fails if the output contains the phone number.
- Decide whether `notion-export/` stays tracked. If the repo may go public, `.gitignore` it or scrub it, and note that scrubbing history needs `git filter-repo`.
- Review job-seeking copy ("open to relocation") before publishing.
**Detection:** `grep -r "0049\|tel:" .output/public`. Run the same check in CI.
**Phase:** Import pipeline, content sanitisation. Final publish gate in release.

### Pitfall 3: Treating the filename as the identity (hash suffixes, unicode, spaces)
**What goes wrong:** Slugs such as `brother-truck-showcase-5bc050b0…` leak into URLs. Alternatively the hash is stripped naively and two pages collide (for example the `Untitled` pages, or a page and its same-named asset folder `Brother Truck Showcase/`). Re-exports also change nothing in hashes but may rename titles, so URLs drift.
**Why it happens:** A generic `replace(/ [0-9a-f]{32}/, '')` is used, which ignores folders and unicode normalisation (`Vögele` can arrive as NFD from macOS, which breaks cross-platform matching and slugs).
**Consequences:** Broken links, duplicate slugs that silently overwrite each other, and inconsistent URLs between EN and DE.
**Prevention:**
- Build a manifest first (a path → `{id, slug, title, parent}` map) from the hash, and key everything off the 32-hex ID.
- Normalise with `String.normalize('NFC')`, then slugify with a deterministic ASCII library (`ö→oe` or `o`, `@` → `at`, drop `’`).
- Fail the import on slug collision, and write the slug explicitly into frontmatter.
- Keep slugs stable across re-imports with a `slug-overrides.json`.
- Treat the path with the curly apostrophe as data: don't hard-code it, find it by glob.
**Detection:** Import prints collisions and counts (`N pages → N unique slugs`). A unit test over the real export.
**Phase:** Import pipeline, parsing and manifest.

### Pitfall 4: Broken internal links and asset references (URL-encoding)
**What goes wrong:** Links like `Brother%20Truck%20Showcase/IMG_0831.jpg` or `Company%20Projects/Foo%20<hash>.md` are left as-is or decoded once. Missing images, 404 internal links, and double-encoding all result.
**Why it happens:** Notion encodes with `%20` and `%C3%B6`, uses relative paths against the page's directory, and the `Images:` property is a comma-separated string of encoded paths. Assets also exist in the root folder, so the same image can be referenced from two relative bases.
**Consequences:** Blank hero images, and `<NuxtImg>` crashing on a non-existent source. Nuxt Content (MDC) won't resolve `../` paths against `public/`.
**Prevention:**
- `decodeURIComponent` exactly once, inside try/catch, on every link, image and `Images:` entry.
- Resolve against the source page directory.
- Look the target up in the manifest. Page links are rewritten to `/{locale}/…` slugs and assets are copied to `public/media/<page-slug>/<name>` (hashed or sanitised names).
- Fail loudly on unresolved targets, and keep an allowlist for known external URLs.
- Deduplicate assets by content hash.
- Reject hot-linked icon CDNs: either download them, replace them with a Nuxt UI icon (`i-lucide-mail`), or drop them.
- Handle `.gif`, `.svg` and `.webp` explicitly. Image optimisation can break animated GIFs, so serve them with `unoptimized`.
**Detection:** The importer emits a broken-link report. Run a link checker on prerender (`crawlLinks`) and fail on 404s.
**Phase:** Import pipeline, link and asset rewriting.

### Pitfall 5: Notion-specific HTML/markup passed through to the renderer
**What goes wrong:** `<aside>`, inline `<img width="40px">`, emoji-as-icon paragraphs, `<details>`, `<table>` and Notion callouts get rendered raw. Nuxt Content (MDC) either strips unknown HTML or mis-parses blank-line-sensitive blocks, and styling is inconsistent with Nuxt UI.
**Why it happens:** Regex cleanup is used instead of an AST pass. Nested `<aside>` with markdown inside also has blank-line parsing quirks.
**Consequences:** Contact blocks render as plain text, tracker icons add third-party requests, and the dark theme is broken by hard-coded sizes.
**Prevention:**
- Parse with `unified`/`remark` (plus `rehype-raw` where needed) and transform nodes. `<aside>` → `::callout` or a dedicated MDC component (`::contact-card`). Emoji lead → an `icon` prop. Strip inline `width`/`style`.
- Dedupe repeated blocks (the LinkedIn `<aside>` appears twice).
- Prefer to extract the intro and contact into structured data (`profile.json` or a page schema with `email`, `links[]`) instead of rendering Notion markup.
- Add a snapshot test per page type.
**Detection:** Grep output content for `<aside`, `<img`, `https://cdn-icons`.
**Phase:** Import pipeline, markdown transforms.

### Pitfall 6: Properties stored in the body, not frontmatter, and weak CSV/page reconciliation
**What goes wrong:** `Tags:`, `Images:`, `Project Description:` lines are left in the prose. Alternatively they're parsed with a loose regex that breaks on colons inside values ("Funny Moment: After…", URLs). The CSV and the page disagree (the CSV has `Technologies`, `URL`, `Milestone`, the page has `Tags`), and one source wins arbitrarily.
**Why it happens:** Notion database pages export properties as plain `Key: value` lines before the first blank line, and the CSV is a separate representation. The CSV has a BOM, quoted multi-line cells and commas inside values.
**Consequences:** Missing tech tags, duplicated text, wrong dates (the `Date` column is mostly empty, and "November 30, 2022 Add Picture" is a stray line), and schema failures.
**Prevention:**
- Parse the leading property block only, up to the first blank line or heading, against a known set of keys (anchored `^(Tags|Images|…):`).
- Use a real CSV parser (`csv-parse`, with `bom: true`, `relax_quotes`).
- Define precedence in writing: the `.md` body is authoritative for prose, and the `_all.csv` for structured fields. Join on normalised title, or on the hash if present.
- Remove trailing "Add Picture" or date-line noise.
- Split tags on `,` and trim.
- Ignore `X.csv` when `X_all.csv` exists, and log the orphan `Projects d212….csv` as unused.
- Report CSV rows with no page and pages with no CSV row.
**Detection:** The reconcile report lists unmatched rows. A schema test on every produced file.
**Phase:** Import pipeline, parsing and model mapping.

### Pitfall 7: Placeholder and empty pages imported as real content
**What goes wrong:** `Untitled`, `Project Title` (two of them) and the `Untitled.png` screenshots become pages, nav entries or sitemap URLs.
**Why it happens:** The importer processes every `.md`, and a schema with `nonempty()` titles lets "Untitled" and "Project Title" pass.
**Consequences:** Public "Untitled" pages, SEO junk, and wasted translation effort.
**Prevention:**
- Add an explicit denylist: title in `{Untitled, Project Title}` or body shorter than N characters after stripping properties. Report skips (don't silently drop them) and allow a manual `include` override.
- Drop orphaned `Untitled*.png` images that no real page references.
- Make `draft: true` the default for anything flagged, and exclude drafts from the sitemap and prerender.
**Detection:** The import summary shows `skipped: 3 placeholders`. A test asserts that no published page has these titles.
**Phase:** Import pipeline, filtering.

### Pitfall 8: Schema too strict (rejects reality) or too loose (hides gaps)
**What goes wrong:** A schema copied from canvas demands `image: url()`, `readingTime`, `description` and `date` for everything, yet many rows have no date, no URL, no images, and no description. The build fails or someone fills in fake values. In the opposite direction, everything is optional and pages render with holes.
**Why it happens:** The "unified model" is designed top-down instead of from the data. Zod's `.optional()` only differs from `.default()` when you decide it consciously.
**Consequences:** Failed `nuxt prepare`, fake dates, and components that crash on `undefined`.
**Prevention:**
- Inspect the real data: count the populated fields per CSV column before fixing the schema.
- Use one base schema (`title`, `slug`, `locale`, `kind`, `summary`, `tags[]`, `technologies[]`, `images[]`, `links[]`, `period?`, `draft`) with `kind` as a discriminator instead of many collections.
- Required: title, slug, locale, kind. Everything else is optional with a defined empty UI state.
- Types should be `z.string().url()` for external URLs only. Local images are paths.
- Use `date` as `z.coerce.date()` and parse "November 30, 2022" in the importer, not in the schema.
- Generate the files, then run `nuxt prepare` as the importer's final check.
**Detection:** The Zod error output from content build. The report counts missing optional fields per kind.
**Phase:** Content model design (before import writes files).

### Pitfall 9: German content has no source, so the pipeline fakes or fails
**What goes wrong:** One of three outcomes: (a) DE routes are empty, (b) English text is copied into `de/` and presented as German, or (c) machine translation is auto-run at build time, causing non-deterministic output, API-key dependency and unreviewed text with the owner's name on it.
**Why it happens:** The export is EN only. The i18n framework is set up before content strategy.
**Consequences:** `/de` 404s or duplicate-content SEO penalties, hreflang that points to untranslated pages, and mistranslated technical terms.
**Prevention:**
- Decide the policy up front. Recommended: keep a committed, human-reviewed translations layer (`content/de/**` or `translations/de.yml` keyed by the page ID/slug), seeded by an optional one-off MT script and reviewed by the owner. Don't translate at build time.
- The importer generates `en` from Notion and only *merges* DE overrides. A page with no DE falls back to EN with `translated: false`, a visible "English only" notice, `noindex` on the DE variant and no hreflang for it.
- Have the importer re-run detect stale DE (store a source-text hash in DE frontmatter, and warn when EN changed).
- Don't translate proper nouns, tech names and client names. Add a glossary.
- Fix source typos in EN first, because they carry over into DE.
- German-only requirements: Impressum and Datenschutz are legally required for a German-based personal site (this is a legal obligation. Verify with a professional). Scope them as an explicit deliverable.
**Detection:** A coverage report: `de: 9/14 pages translated`. A test asserting DE pages never equal their EN source unless flagged.
**Phase:** Content strategy / i18n (before the roadmap commits to "complete DE").

### Pitfall 10: Importer overwrites hand-edited content, and isn't idempotent
**What goes wrong:** Re-running the import clobbers manual fixes (typo corrections, DE translations, redacted contact data), or leaves stale files for pages deleted in Notion.
**Why it happens:** Generated and authored files share a directory.
**Consequences:** Silent loss of work, and a diff full of noise on each run.
**Prevention:**
- Separate directories: `content/.generated/` (git-ignored or committed but never hand-edited) versus `content/overrides/`, merged at the importer's final step. Alternatively use `<!-- generated -->` headers.
- Output must be deterministic (sorted keys, stable ordering, no timestamps), so a re-run produces an empty git diff.
- Clean the generated directory at the start of each run.
- Add `pnpm import:notion` and a dry-run flag.
**Detection:** Run the import twice and `git diff --exit-code`.
**Phase:** Import pipeline architecture (the first import phase).

## Moderate Pitfalls

### Pitfall 11: i18n routing and Nuxt Content querying are wired separately
**What goes wrong:** Pages call `queryCollection('content')` without filtering by locale, so EN and DE both appear in lists. Or the locale is derived from the path inconsistently (`/en/projects/foo` vs `de/…`), and the language switcher links to a slug that doesn't exist in the other language.
**Prevention:**
- Use one collection per locale or a `locale` field, and query with `.where('locale','=',locale.value)`.
- Keep the same slug in both languages (so the switcher is `switchLocalePath`) or store an explicit `translationKey`.
- Use `strategy: 'prefix'`, as the existing config does. Prefer `prefix_except_default` only if bare `/` for English is wanted, and decide it once because it changes every URL.
- Handle the root `/` redirect (`detectBrowserLanguage` with a cookie) without breaking prerender or bots.
- Verify `routeRules` and `prerender.routes` include every locale.
**Phase:** i18n and routing.

### Pitfall 12: UI strings and content live in two systems and drift
**What goes wrong:** Navigation labels, section headings ("Work Experience", "Skills") and aria text sit in `i18n/locales/*.json` while content sits in markdown. Missing keys appear as raw key paths in German. The canvas locale files probably still hold French strings and canvas copy.
**Prevention:** Replace the locale files wholesale. Enable `@nuxtjs/i18n`'s missing-key warning in dev and fail CI when `en` and `de` key sets differ (a small script or `i18n-ally`). Lazy-load the locale messages.
**Phase:** i18n and routing.

### Pitfall 13: SEO and metadata for two languages
**What goes wrong:** Titles and descriptions come from the starter ("Nuxt Starter Template", canvas.hrcd.fr). Missing `hreflang`/`x-default`, wrong canonical, a sitemap that only lists one locale, and OG images with English text on German pages. `og:locale` stays `en_US`.
**Prevention:** Set `site.url`, `site.name`, and `language` per locale. Use `@nuxtjs/seo` with `i18n: true` support. Check the generated `<link rel="alternate">`. Replace logo, favicon and menu. Exclude draft/untranslated pages from the sitemap.
**Phase:** Branding and SEO.

### Pitfall 14: Content timestamps and ordering for the "work experience timeline"
**What goes wrong:** Almost no dates exist in the export (the `Date` column is empty, only a stray created-date line). Timeline sorting then falls back to alphabetical or file order, and "created date in Notion" gets shown as when the project took place.
**Prevention:** Treat the timeline as authored data (`experience.yml`: employer, role, start, end, bullets, and `projects[]` linking by slug). Link projects to employers using the `Milestone`/company metadata. Don't derive dates from the export's edit/created times. Support `present` for ongoing roles, and localise date formatting with `Intl.DateTimeFormat(locale)`.
**Phase:** Content model, then the timeline section.

### Pitfall 15: Image weight and format problems
**What goes wrong:** Raw exports include `.jpeg`, `.webp`, large PNG screenshots and GIFs of unknown size. They are served unoptimised, hurt Lighthouse and layout-shift, and logos with no alt text get an empty or filename-based alt.
**Prevention:** Use `@nuxt/image` for local images with explicit width/height or aspect ratio. Make alt text required in the model (`images: [{src, alt}]`, with a fallback to the project title, and with DE alt text translated). Keep GIFs unoptimised or convert them to video. Limit the asset copy to referenced files only (the root has many unreferenced images).
**Phase:** Assets and rendering.

### Pitfall 16: Logo and third-party brand usage
**What goes wrong:** Client and employer logos (Porsche, Daimler, Kärcher, easyJet, NXP) are shown as endorsement without permission. Copyright and trademark issues, and possible NDA breaches on "Company Projects".
**Prevention:** Owner review of which clients and screenshots can be public. Add a per-item `public: true` flag in the model, default false for company projects until confirmed. Use text names where logos aren't cleared.
**Phase:** Content review / publish gate.

## Minor Pitfalls

### Pitfall 17: Leftover starter/tooling noise
**What goes wrong:** Committed `.nuxt/` and `.data/` (CONCERNS.md), the pnpm version mismatch between apps, no `.env.example`, and a Dockerfile or compose files that point at canvas.
**Prevention:** Fix `.gitignore` and untrack the artefacts in phase 1. Standardise the pnpm version used. Document the required env vars. Remove unused compose files.

### Pitfall 18: Typos and mojibake carried through
**What goes wrong:** "templateś", "noticeď", "Plattform" are published and then translated.
**Prevention:** Add a one-off, owner-approved correction map in the overrides layer (not code regexes). Run a spellcheck (`cspell`) over the generated EN content.

### Pitfall 19: Over-engineering the importer
**What goes wrong:** A generic "Notion → anything" tool is built for a one-off, ~12-page export, and takes more effort than the site.
**Prevention:** Scope the importer to this export's structure (two databases plus a root page). Keep it a single TypeScript script run with `tsx`, with one fixture-based test (the real export, since CONCERNS.md notes there is no test framework, and vitest only for importer code). Live Notion API sync is out of scope.

### Pitfall 20: Windows/macOS path issues
**What goes wrong:** Filenames with `@`, `’`, `ö` and spaces behave differently across file systems (macOS NFD) and CI (Linux, NFC).
**Prevention:** Normalise to NFC on read, and write only ASCII filenames. Run the importer in CI on Linux to prove it.

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| App baseline / cleanup | P1 canvas leftovers (fr locale, canvas schemas, Studio, URLs); P17 | Audit and strip before any import work; rewrite `content.config.ts`, locales and `site` |
| Content model | P8 schema mismatch with real data; P14 no dates | Profile the data first; one base schema with `kind`; authored `experience` data |
| Import: parse and manifest | P3 hash/slug/unicode; P6 body properties and CSV; P7 placeholders | ID-keyed manifest, NFC, collision failure, real CSV parser, denylist with report |
| Import: transform and assets | P4 encoded links; P5 aside/HTML; P15 images | AST transforms, decode once, unresolved-link failure, copy referenced assets only |
| Import: safety | P2 PII; P10 idempotence and overwrite | PII redaction plus build check; generated/override split; deterministic diff test |
| i18n and content strategy | P9 no German source; P11 query and routing; P12 UI string drift | Reviewed DE overlay with EN fallback and `noindex`; locale-filtered queries; key parity check |
| Branding and SEO | P13 hreflang and starter metadata | `@nuxtjs/seo` i18n, per-locale metadata, sitemap filtering |
| Publish gate | P2, P16 PII, client logos, Impressum/Datenschutz | Checklist: grep for phone and email, client approval, legal pages |

## Research flags
- **Needs deeper phase research:** the Nuxt Content v3 collection and i18n pattern (one collection per locale vs a `locale` field) and the current `@nuxtjs/i18n` + `@nuxtjs/seo` integration, since both change often. The German-translation workflow (P9) is a product decision and not purely technical.
- **Standard patterns, unlikely to need research:** remark/unified link rewriting, CSV parsing, slugification, Zod schema design.

## Sources

- Direct inspection of `notion-export/` (root page, `Brother Truck Showcase` page, both `_all.csv` files, filenames) and `markuswagner.cloud/nuxt.config.ts` / `content.config.ts`. HIGH.
- `.planning/PROJECT.md` and `.planning/codebase/CONCERNS.md`. HIGH for project facts.
- Nuxt Content, @nuxtjs/i18n, @nuxtjs/seo and Notion export behaviour: general knowledge, not re-fetched this session. MEDIUM. Validate during phase planning.
