# Architecture Patterns

**Domain:** Notion-export → Nuxt Content import pipeline feeding a bilingual (EN/DE) Nuxt 4 portfolio
**Researched:** 2026-12-06
**Overall confidence:** MEDIUM-HIGH. Export structure and repo state were inspected directly (HIGH). Nuxt Content v3 and i18n behaviour is from the existing config plus prior knowledge, not re-verified against current docs (MEDIUM).

## Findings That Change the Plan (read first)

These contradict `PROJECT.md` and `.planning/codebase/ARCHITECTURE.md`.

1. **`markuswagner.cloud/` is not the untouched Nuxt UI starter.** It is a full copy of the "canvas" portfolio template. Evidence:
   - `package.json` has `"name": "my-canvas"`.
   - It contains `content.config.ts` (9 collections), `content/{en,fr}`, `i18n/` (en/fr), and `app/pages/[...slug].vue`.
   - It carries Resend, `nuxt-studio`, `@content-island/nuxt`, and `nuxt-quasar-ui`.
   - `nuxt.config.ts` still points at `canvas.hrcd.fr` and the `HugoRCD/canvas` repo.
   
   So "replace starter placeholder content" is really "gut and re-point a template." Template content (FR locale, stack icons, FAQ, `public/projects/*.webp`, Studio config, hrcd email handler) must be removed or replaced.
2. **`my-canvas/` is empty** (only an empty `.nuxt/`). The "reference implementation" now lives inside `markuswagner.cloud/`. Use `markuswagner.cloud/content.config.ts` as the working pattern.
3. **The template's locales are `en`/`fr`; the project needs `en`/`de`.** Collection names, `i18n` config, content folders and message catalogs all need a `fr`→`de` swap.
4. **The export has no German content and no work-experience timeline.** There are no dated employers or roles, only "Company Projects". PROJECT.md lists a work-experience timeline section. The importer cannot produce it from the export (see Gaps).

## Export Anatomy (what the importer must parse)

Root: `notion-export/Markus Wagner’s Portfolio/`. The apostrophe is U+2019 (a typographic quote). On macOS, file names may be NFD-normalised.

| Source | Shape | Maps to |
|--------|-------|---------|
| `Markus Wagner’s Portfolio <32hex>.md` (sits **beside** the folder) | One long page: intro blockquote, `<aside>` contact blocks, key strengths list, resume link, skills (nested bullet lists with `(8y+)` prefixes), certifications (image embeds) | `profile`, `contact`, `skills`, `certifications`, `strengths` |
| `Company Projects/<Title> <32hex>.md` (8 pages incl. placeholders) | `# Title`, then `Key: value` pseudo-frontmatter lines (`Project Description:`, `My Participation:`, `Tags:`, `Images:`), optionally a trailing date line (`November 30, 2022 Add Picture`) | `project` (kind=company) |
| `Personal Projects and Articles/<Title> <hex>.md` (4 pages) | Same pseudo-frontmatter (`Project Description`, `Tags`), plus a Notion template checklist left in | `project` (kind=personal/article) |
| `*.csv` and `*_all.csv` (5 files) | UTF-8 **with BOM**. Columns: `Name, Date, Images, Milestone, My Participation, Project Description, Tags, Technologies, URL`. Tags are comma-joined inside quotes. | Authoritative metadata for projects: `Technologies`, `URL`, `Milestone`, `Date` |
| `<Title>/` sibling folders (`Brother Truck Showcase/IMG_0830.jpg`) | Per-page attachments | Assets |
| Root-level images (~36: png/jpg/webp/gif/svg) | Logos, certifications, project shots | Assets |
| `Untitled …md`, `Project Title …md`, and the `Projects … .csv` rows | Placeholders / template residue | **Drop** |

Join problems:
- Titles in CSV differ from page titles: `AWS Success Story: ScaleNC` (CSV) vs `AWS Success Story ScaleNC` (file), and `"Apollo KPI Dashboard "` with a trailing space.
- `Images:` values are URL-encoded relative paths (`Brother%20Truck%20Showcase/IMG_0831.jpg`).
- The `_all.csv` and plain `.csv` differ (the `_all` file contains the extra columns). Prefer `_all.csv`.
- One-page-per-project data exists twice (markdown body + CSV row). Merge them; do not pick one.

## Recommended Architecture

A **committed-output, offline generator**: a standalone TypeScript script run manually (`pnpm import:notion`) that writes deterministic files into `content/` and `public/`. It is not a Nuxt module and does not run during `nuxt build`.

Reasons:
- The export lives outside the app directory.
- Re-import is manual (the project rules out live Notion sync).
- Generated content stays reviewable in git diffs. This matters because the export contains personal data that must be vetted before publishing.
- Nuxt Content only ever sees plain, schema-valid files, so the importer and the site are decoupled.

```
notion-export/                         (read-only input, never mutated)
      │
      ▼
┌──────────────────────── scripts/import-notion/ ───────────────────────┐
│ 1 discover → 2 parse → 3 normalize → 4 assets → 5 localize →          │
│ 6 validate (shared Zod) → 7 emit → report                             │
└───────────────────────────────────────────────────────────────────────┘
      │ writes                                  │ reads
      ▼                                         ▼
content/{en,de}/…  public/notion/…       content/i18n-overrides/de/*.yml
      │                                   (hand-written DE translations)
      ▼
content.config.ts (imports same Zod schemas) → queryCollection() → pages
```

### Component Boundaries

| Component | Responsibility | Communicates With |
|-----------|---------------|-------------------|
| `discover` | Walk the export, NFC-normalise paths, strip the `<32hex>` suffix, classify files (index page / company / personal / csv / asset), produce a manifest | `parse` |
| `parse/markdown` | Convert one `.md` to a **raw record**: H1 title, pseudo-frontmatter key/values, body AST. Handles `<aside>`, `- [ ]` checklists, empty links `[](…)` | `normalize` |
| `parse/csv` | Parse CSV (strip BOM, quoted commas), split `Tags`/`Technologies` into arrays, trim names | `normalize` (merge) |
| `parse/index-page` | Dedicated section splitter for the portfolio root page: intro, contact asides, strengths, resume, skills tree, certifications | `normalize` |
| `normalize` | Merge md + CSV by a slug key (`slugify(NFKD, strip punctuation, trim)`), emit **Unified Model** records (see below), drop placeholders, clean artifacts | `assets`, `validate` |
| `assets` | Resolve every image reference (body + `Images:` + CSV) to a real file, copy into `public/notion/<slug>/…` with sanitised names, rewrite to absolute `/notion/...` URLs, record misses | `normalize` (rewrite), `report` |
| `localize` | Produce EN (identity) and DE records. DE = merge of `overrides/de/<slug>.yml` over EN; falls back to EN flagged `translated: false` | `validate` |
| `schema` (shared package-local module `content/schemas.ts`) | The single Zod definition of the Unified Model, imported by **both** the importer and `content.config.ts` | `validate`, `content.config.ts` |
| `emit` | Write `.md` (frontmatter + cleaned body) for page-type content and `.json`/`.yml` for data collections, deterministic ordering, `_generated` header, stable file names | Filesystem |
| `report` | Print and write `import-report.json`: dropped pages, unresolved assets, untranslated DE entries, PII hits, schema failures. Non-zero exit on errors | Developer / CI |
| Nuxt Content collections | Validate again at build, index, serve | Pages |
| Pages/components | Render sections from collections | Nuxt Content |

Keep parse logic pure (string in → object out) so it can be unit-tested with fixtures. The project has no test framework. Adding Vitest scoped to `scripts/import-notion/**` is justified by the PROJECT.md clause "add only where the import model needs it".

### The Unified Model

One discriminated schema, defined once in Zod. Every imported thing is an `Entry` with a common envelope; the `kind` field selects the payload.

```ts
// content/schemas.ts  (imported by importer AND content.config.ts)
import { z } from 'zod'

const Envelope = z.object({
  id: z.string(),                 // stable slug, locale-independent: "brother-truck-showcase"
  title: z.string().min(1),
  summary: z.string().default(''),
  order: z.number().int().default(0),
  source: z.object({ file: z.string(), notionId: z.string().optional() }),
  translated: z.boolean().default(true),   // false = DE fell back to EN
})

export const ProjectSchema = Envelope.extend({
  kind: z.enum(['company', 'personal', 'article']),
  role: z.string().optional(),        // "My Participation"
  milestone: z.string().optional(),
  funFact: z.string().optional(),     // "Funny Moment"
  date: z.string().optional(),        // ISO; parsed from CSV or trailing line
  tags: z.array(z.string()).default([]),
  technologies: z.array(z.string()).default([]),
  url: z.string().url().optional(),
  images: z.array(z.object({ src: z.string().startsWith('/'), alt: z.string() })).default([]),
})
// SkillGroup {group, items:[{name, years?, notes[]}]}, Certification {title, image},
// Profile {name, intro, strengths[], resumeUrl, availabilityNote}, Contact {email?, linkedin, ...}
```

Rules:
- `id` is derived from the title, never from the Notion hash, so re-exports don't churn paths.
- Optional fields are optional on purpose. Notion data is sparse (most CSV rows have empty `Date`/`URL`), and the schema must not force invented values. The template's `.nonempty()` on `description`/`date`/`image` would reject nearly every project.
- Dates are normalised to ISO at import (`November 30, 2022` → `2022-11-30`).

## Data Flow

1. **Discover.** Walk `notion-export/`. Normalise Unicode (NFC) before any string comparison, because macOS exports may produce NFD names, and `’` vs `'` mismatches break joins. Strip trailing ` <32hex>` from file stems. Pair `Foo.md` with folder `Foo/` for attachments.
2. **Parse.**
   - Markdown: use `unified` + `remark-parse` + `remark-gfm` (and `remark-stringify` for re-serialising), or `markdown-it`. Convert pseudo-frontmatter by scanning the lines directly after the H1 for `^([A-Za-z ]+):\s*(.*)$` until the first blank line or heading. Map known keys (`Project Description`, `My Participation`, `Funny Moment`, `Tags`, `Images`) to fields. Unknown keys go to a warnings list.
   - CSV: use `csv-parse` with `bom: true`, `columns: true`, `relax_quotes`.
3. **Normalize.**
   - Merge page and CSV row by slug. Precedence: CSV for structured fields (`technologies`, `url`, `milestone`, `date`), page for the body and long text. On conflict, log it.
   - Drop pages whose title is `Untitled` / `Project Title`, pages with an empty body, and template residue (the 3-item checklist, `[](https://app.notion.com)`).
   - Strip the checklist and the trailing `Add Picture` text.
   - Convert `<aside>` blocks: contact asides become structured `contact` entries (icon `<img>` discarded). The "actively seeking" aside becomes `profile.availabilityNote`.
   - De-duplicate the repeated LinkedIn aside.
   - Parse the skills nested list into `{group, items[{name, years, notes}]}`. Use the regex `^\*\*\((\d+(?:[.,]\d+)?)y\+?\)\*\*\s*(.+)$` (also handles `(1,5y)` and unbolded `4y Nuxtt`). Fix visible typos only via an explicit `fixes.yml` map (`Nuxtt`, `Cocumber`), never silently.
4. **Assets.** For each image reference from three sources (markdown `![](…)`, `Images:` field, CSV `Images` column):
   - `decodeURIComponent` once. Guard with try/catch, because a literal `%` in a name would throw.
   - NFC-normalise, then resolve against (a) the page's sibling folder, (b) the export root, (c) a basename index. Match case-insensitively as a last resort.
   - Copy to `public/notion/<entry-id>/<slug-filename>`. The filename is lowercased, spaces become `-`, and original extension is kept. If two inputs collide, append a short content hash.
   - Rewrite the reference to `/notion/<entry-id>/<file>`. Never emit relative paths. Nuxt Content pages are served from a different path than the source file, so relative paths break.
   - Skip `https://` references (Notion's own icon CDN `img.icons8.com`, `flaticon`). Decorative icon `<img>` are dropped, not hot-linked.
   - Fail the report on unresolved local assets. `aws-business-accredited 1.png` shows the space-plus-digit duplicate-name pattern, so assert uniqueness after slugging.
   - Large media (many jpg/webp at full size): optionally run through `sharp` at import, or leave to `@nuxt/image` at render time (preferred, since it keeps originals).
5. **Localize.**
   - EN = normalised record.
   - DE = `{...EN, ...override}` where override comes from `content/i18n-overrides/de/<id>.yml` (hand-written or machine-draft-then-reviewed). If no override exists, fall back to EN and set `translated: false`, and list it in the report.
   - Do not call a translation API inside the importer by default. It makes the build non-deterministic and needs keys. If machine translation is wanted, make it a separate opt-in command (`import:translate`) that writes override files for human review.
   - Language-neutral fields (`tags`, `technologies`, `url`, `images`, `date`) are copied, not translated.
6. **Validate.** Parse every record with the shared Zod schema. Collect all failures (don't stop at the first), print them, exit 1.
7. **Emit.** Page-type content as markdown (frontmatter = model fields, body = cleaned markdown). Data content as JSON/YAML. Sort keys and entries deterministically. Write only if the content changed, to keep git diffs minimal. Remove stale generated files via a manifest of previously generated paths (`content/.generated-manifest.json`), never `rm -rf content`, so hand-written content is safe.

## Output Layout and Collections

```
markuswagner.cloud/content/
  en/ index.md                  # profile + intro (page)
  en/projects/<id>.md           # kind=company|personal|article (page → detail routes)
  en/skills.yml  en/certifications.yml  en/contact.yml   # data
  de/ …same tree…
  i18n-overrides/de/<id>.yml    # hand-maintained (not generated)
markuswagner.cloud/public/notion/<entry-id>/<file>
```

Collections (in `content.config.ts`), following the template's per-locale duplication but generated with a loop so `en`/`de` cannot drift:

```ts
const locales = ['en', 'de'] as const
const collections = Object.fromEntries(locales.flatMap(l => [
  [`pages_${l}`,    defineCollection({ type: 'page', source: { include: `${l}/*.md`, prefix: `/${l}` }, schema: PageSchema })],
  [`projects_${l}`, defineCollection({ type: 'page', source: { include: `${l}/projects/*.md`, prefix: `/${l}/projects` }, schema: ProjectSchema })],
  [`skills_${l}`,   defineCollection({ type: 'data', source: `${l}/skills.yml`, schema: SkillsSchema })],
  [`certs_${l}`,    defineCollection({ type: 'data', source: `${l}/certifications.yml`, schema: CertsSchema })],
]))
```

Notes:
- Projects use `type: 'page'` so they get detail routes and rendered bodies. The template used `type: 'data'` JSON for project cards, which cannot hold a markdown body.
- Keep the `exclude` of nested folders explicit when `pages_*` and `projects_*` overlap (the template does this with `exclude`).
- `asSeoCollection` from `@nuxtjs/seo/content` is already in use. Keep it for page collections, since it requires `title`/`description` handling. Generate `description` from `summary` to satisfy it.
- Content collection names are only known at build time, so the `[...slug].vue` page must pick `pages_${locale}` / `projects_${locale}` dynamically via the `useI18n()` locale.

## Integration with Pages and i18n

- Reuse the template's catch-all `app/pages/[...slug].vue` and `queryCollection(\`projects_${locale.value}\`).path(route.path).first()`. Add small section components: `IntroContact`, `SkillsMatrix`, `ProjectGrid` (filtered by `kind`), `ProjectDetail`, `CertificationList`.
- i18n: change `locales` to `en`/`de`, `language: 'de-DE'`, keep `strategy: 'prefix'`, and make sure `i18n/locales/de/*` catalogs exist for UI chrome. UI strings (nav, headings) belong in i18n catalogs. Imported content strings belong in content files. Never mix.
- Sections map to collections: intro/contact → `pages_*` + `contact`; skills → `skills_*`; company projects → `projects_*` where `kind=company`; personal projects/articles → `kind in (personal, article)`; certifications → `certs_*`.
- Prerender: `nitro.prerender.routes: ['/en', '/de']`, `crawlLinks: true`. Add a `de`→`en` content-missing fallback only if `translated:false` entries should still render (they should, with a visible "not translated" flag in dev only).
- Static hosting: Nuxt Content v3 uses SQLite (`better-sqlite3` is already a dep). Check the deploy target supports that, or use `nuxt generate`. The template also ships a Dockerfile.

## Patterns to Follow

### Pattern 1: Single shared schema
**What:** One Zod module is imported by the importer and by `content.config.ts`.
**When:** Always. It is the "unified model" requirement made mechanical.
**Why:** Importer validation and Nuxt Content validation can never disagree, and a model change is a one-file change.

### Pattern 2: Pure parse functions + fixture tests
**What:** `parseProjectPage(md: string): RawProject`, `parseSkills(md): SkillGroup[]`, `resolveAsset(ref, ctx)`.
**When:** All parse and normalise logic. Snapshot-test against 4-5 real export pages (Brother Truck, ScaleNC with CSV conflict, Riddle Rush, the placeholder pages, the index page).

### Pattern 3: Manifest + report, not silent cleanup
**What:** Everything dropped, rewritten, or guessed is recorded in `import-report.json`.
**Why:** Notion exports are messy. A silent drop of a real project looks identical to a correct drop of a placeholder.

### Pattern 4: Override-file localisation
**What:** DE text lives in separate hand-edited files merged over EN at import.
**Why:** Re-import never overwrites translations. Untranslated items are visible in the report.

### Pattern 5: PII allowlist/redaction at the emit boundary
**What:** `contact` fields pass through an explicit `publish` allowlist in config (e.g. email yes, mobile phone `tel:` no unless opted in).
**Why:** The export includes a personal mobile number and a Google Docs resume link. The importer must not publish them by default.

## Anti-Patterns to Avoid

### Anti-Pattern 1: Reading `notion-export/` at Nuxt build time (custom module/hook)
**Why bad:** Couples the site build to a non-app folder, makes CI builds depend on private export data, and hides generated content from review.
**Instead:** Offline script, committed output.

### Anti-Pattern 2: Regex over whole markdown for everything
**Why bad:** Nested lists, code spans, and `<aside>` HTML break regex. Mangled bodies are hard to notice.
**Instead:** Parse to AST, transform nodes, serialise. Use targeted regex only for single lines (pseudo-frontmatter, `(8y+)`).

### Anti-Pattern 3: Keying on Notion hash or CSV order
**Why bad:** Hashes change across exports and the CSV has title variants (`:` and trailing spaces).
**Instead:** Slug key from normalised title, with a manual `aliases.yml` for stubborn mismatches.

### Anti-Pattern 4: Relative asset links in emitted markdown
**Why bad:** Resolve against the page URL, not the file, so images 404.
**Instead:** Absolute `/notion/...` under `public/`.

### Anti-Pattern 5: Auto-translating inside the importer
**Why bad:** Non-deterministic, key-dependent, unreviewed output on a job-seeking CV.
**Instead:** Override files, optional separate translate command.

### Anti-Pattern 6: Keeping template `.nonempty()` schemas
**Why bad:** Rejects sparse real data, which pushes people to invent filler text.
**Instead:** Required only for `id`, `title`; the rest optional with defaults.

## Build Order (implications for phases)

Dependencies: schema → parse → normalize → assets → emit → collections → pages → localisation → polish.

1. **Template triage & de-templating of `markuswagner.cloud/`.** Resolve the findings above: rename package, remove FR/hrcd content, Studio, content-island, unneeded Resend handler, quasar if unused; swap `fr`→`de` config; fix site URL and SEO. Do this first because it determines the target directory structure. *Low risk, unblocks everything.*
2. **Unified model + importer skeleton.** Shared Zod schema, `discover`, CLI entry, report, fixtures. No output yet.
3. **Parsers + normalizer for projects** (company + personal, CSV merge, placeholder drop). Highest-value and most mechanical; delivers the project sections.
4. **Asset pipeline.** Can run in parallel with 3 after `discover`, but must land before any page renders images.
5. **Index-page parser** (profile, contact, skills, certifications). Hardest parse (nested lists, asides), so after the simple pages prove the model. Includes PII allowlist.
6. **Emit + collections + core pages** (EN only). First end-to-end vertical slice: `pnpm import:notion && pnpm dev` shows EN portfolio.
7. **DE localisation.** Overrides mechanism, `de` collections via the locale loop, i18n catalogs, language switcher, fallback flags. Needs translation source decided (see Gaps).
8. **Missing sections + polish.** Work-experience timeline (needs new source data), SEO/OG, sitemap, a11y, deploy.

Phase ordering rationale: model-first prevents rework in every later stage; de-templating first avoids building into a `fr` structure; EN end-to-end before DE proves the pipeline cheaply; the root page is deferred because its parse is the riskiest.

## Scalability Considerations

Scale here is content volume, not traffic. Static output means traffic is a hosting concern only.

| Concern | Today (~12 entries, ~40 images) | ~100 entries | ~1000+ entries |
|---------|--------------------------------|--------------|----------------|
| Import runtime | <1 s, single pass | Still seconds | Parallelise asset copy; cache by hash |
| Image weight | Raw jpg/png in `public/` | `@nuxt/image` for resizing | Pre-optimise at import (`sharp`) |
| Collections | Per-locale loop | Same | Add pagination/tag indexes |
| Re-import diffs | Small | Write-if-changed keeps diffs small | Same |
| Locales | 2 | Loop supports more | Same; translation workflow is the cost |

## Gaps / Needs Phase-Specific Research

- **Work experience timeline:** no source in the export. Decide: hand-authored `experience.yml` (outside the importer, same schema family), or add to Notion and re-export. This is a requirements decision, not a technical one.
- **German translation source:** the export is English-only (with a few German-language companies). Decide hand-written vs machine-draft-then-review before phase 7.
- **Notion export variants:** CSV/markdown format and `_all.csv` behaviour vary by export date. Fixtures should be copied from this export so format drift is caught.
- **Nuxt Content v3 specifics** (SQLite on the chosen host, `prefix` + i18n route behaviour, `asSeoCollection` constraints): verify against current docs during phase 6.
- **Privacy review:** the phone number, Google Docs resume link, and "actively seeking" copy need an owner decision before publish.
- **Typos in source content** (`Nuxtt`, `Cocumber`, `Plattform`, `noticeď`): decide whether to fix via `fixes.yml` or in Notion.

## Sources

- Direct inspection of `notion-export/` (file tree, index page, project pages, CSVs): HIGH
- `markuswagner.cloud/content.config.ts`, `nuxt.config.ts`, `package.json`, `content/` tree: HIGH
- `.planning/PROJECT.md`, `.planning/codebase/ARCHITECTURE.md` (partly stale, see Findings): HIGH/MEDIUM
- Nuxt Content v3 collections/`prefix`/`queryCollection` behaviour, `@nuxtjs/i18n` prefix strategy: prior knowledge plus the working template config, not re-fetched: MEDIUM
