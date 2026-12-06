# Technology Stack

**Project:** Markus Wagner bilingual (EN+DE) portfolio: Notion export → Nuxt Content v3
**Researched:** 2026-12-06
**Scope:** Only what must be ADDED to the existing Nuxt 4 + Nuxt UI starter. The scaffold is not re-researched.

## ⚠️ Repo findings that change the plan (verified by inspection, HIGH)

1. **`markuswagner.cloud/` is NOT an untouched Nuxt UI starter.** Its `package.json` is named `my-canvas` (author HugoRCD). `nuxt.config.ts` is the my-canvas one: Quasar (`nuxt-quasar-ui`), `nuxt-studio`, `@content-island/nuxt`, `vue-sonner`, `@nuxtjs/seo`, French locale (`en`/`fr`), site url `canvas.hrcd.fr`. `content.config.ts` has `content_fr`/`articles_fr`/`projects_fr`/`faq_fr` collections and `content/en` + `content/fr` directories.
2. **`my-canvas/` is effectively empty** (just the directory). The "reference model" at `my-canvas/content.config.ts` does not exist. The closest reference is `markuswagner.cloud/content.config.ts`, which has a per-locale collection pair pattern (`*_en`, `*_fr`), `asSeoCollection`, and Zod 4 schemas.
3. `.planning/codebase/STACK.md` describes two separate apps with different versions. It is inaccurate for the current tree. Treat it as stale.
4. `.planning/research/` already holds the Notion export files in a stray subfolder. Confirm that is intentional and not committed twice.

**Roadmap implication:** The first phase must be a **"strip the my-canvas scaffold"** step. Remove Quasar, content-island, vue-sonner, Studio (optional), the `fr` locale and the HugoRCD content. Rename the package, then add the features below. Otherwise the portfolio ships with dead dependencies and French routes.

## Recommended Stack

### Already present, keep (versions from npm registry, HIGH)

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| nuxt | 4.7.x | Framework | Already chosen |
| @nuxt/ui | 4.13.1 | UI components | Already chosen; provides `UPage*`, `UTimeline`, `UBadge`, `UContentSurround` etc. for the timeline and project cards |
| @nuxt/content | 3.17.0 | Content layer | Already chosen; v3 collections are SQLite-backed with Zod schemas |
| @nuxtjs/i18n | 10.8.0 | EN/DE routing | Already present; the current standard i18n module for Nuxt 4 |
| @nuxt/image | 2.2.1 | Image optimisation | Already present; handles `webp`/`jpeg`/`png` conversion and responsive sizes |
| zod | 4.6.7 | Schema validation | Already present. Nuxt Content v3 accepts Zod 4 in `defineCollection` (the existing config uses it) |

### Import script (NEW, devDependencies)

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| tsx | 4.23.15 | Run `scripts/import-notion.ts` directly | Zero-config TS execution on Node 26 (installed); lets the script import the same Zod schemas as `content.config.ts` |
| csv-parse | 7.0.3 | Parse the Notion `*_all.csv` files | Streaming, spec-compliant, handles quoted multi-line cells. Use `bom: true` because the exports start with a UTF-8 BOM (observed in the files) |
| gray-matter | 4.0.3 | Emit frontmatter (`matter.stringify`) | Stable, tiny and ubiquitous. Used for output only |
| zod | 4.6.7 | Validate every record **before** writing | Import fails loudly at import time rather than at `nuxt build` |
| fast-glob or `node:fs` `glob` | built-in preferred | Walk the export | Node 22+ has `fs.glob`; no dependency needed |

Notion export format observed (HIGH, from the actual files):
- Pages are `Title <32-hex-id>.md`. They have **no YAML frontmatter**. Properties appear as `Key: value` lines directly after the `# H1`, e.g. `Project Description:`, `My Participation:`, `Tags:`, `Technologies:`, `URL:`, `Milestone:`.
- The `*_all.csv` files carry the full property set (`Name,Date,Images,Milestone,My Participation,Project Description,Tags,Technologies,URL`). The non-`_all` CSV files are partial views. **Use `_all.csv` as the structured source and the `.md` for body text.**
- Assets are in the folder root and in `<Page Title>/` subfolders, referenced with URL-encoded paths.
- Placeholders: `Untitled …md`, `Project Title …md`, and an extra `Projects d212….csv`.

Do **not** write a general Notion-to-markdown converter. The input is already markdown. The script's job is: parse property lines → frontmatter, strip the hash suffix to make slugs, decode and rewrite asset links, drop placeholders, copy assets, validate. Plain string handling plus csv-parse is enough. (Confidence: HIGH)

### Content processing in Nuxt (no new packages needed)

| Concern | Approach | Why |
|---------|----------|-----|
| Collections | `defineCollection` with `type: 'page'` (markdown bodies: projects/articles) and `type: 'data'` (skills, experience, certifications, profile as YAML/JSON) | Matches the existing pattern. Use one shared Zod base schema plus `.extend()` per type for the "unified model" |
| Per-locale | Collections per locale (`projects_en`, `projects_de`), built in a loop from a `locales = ['en','de']` array | The Nuxt Content i18n doc recommends one collection per locale, or a `locale` field via a `source` prefix. A loop avoids the duplication seen in the current file. Confidence: MEDIUM-HIGH |
| Directory layout | `content/en/**`, `content/de/**` with `source.prefix: '/en'` / `'/de'` | Aligns with i18n `strategy: 'prefix'` |
| Querying | `queryCollection(\`projects_${locale}\`)` via a small `useLocalizedCollection` composable | Keeps the pages locale-agnostic |
| SEO | `@nuxtjs/seo` (3.4.0, already present) plus `asSeoCollection` | Already wired; update `site.url` to `https://markuswagner.cloud` and `defaultLocale` |

### i18n (@nuxtjs/i18n 10.8.0)

- Locales `en` (`en-US`) and `de` (`de-DE`). Remove `fr`. `strategy: 'prefix'` (the current choice) is fine. Consider `prefix_except_default` only if bare `/` URLs for English are wanted. Keep `prefix` for simplicity and hreflang symmetry.
- UI strings live in `i18n/locales/{en,de}.json`. Page content lives in Content collections. Do not mix the two.
- `detectBrowserLanguage` with a cookie is already configured. Keep it with `redirectOn: 'root'`.
- Nuxt UI 4 ships its own locale messages. Wire `de` via `import { de } from '@nuxt/ui/locale'` and pass it to `UApp :locale`. (Confidence: MEDIUM; verify the exact export name at implementation.)

### German content source

The export has English-only content. There is no translation source. Decision needed in the roadmap:
- **Recommended:** the import script generates `content/en/**` from Notion. `content/de/**` is **hand-maintained or LLM-drafted, then human-reviewed, and committed**, keyed by the same slug. A schema check in the import script (or a `pnpm check:i18n` script) verifies every EN slug has a DE counterpart.
- **Not recommended:** runtime or build-time machine translation (DeepL/Google API in CI). It adds secrets and flaky builds and produces unreviewed German on a CV.
- Optional: a `translations/de/*.yml` overlay that the import merges onto Notion data for fields such as titles and descriptions. This keeps Notion as the single source while DE text lives in git. (Confidence: MEDIUM; design choice.)

### Images and assets

| Concern | Approach | Why |
|---------|----------|-----|
| Location | Import script copies referenced assets to `markuswagner.cloud/public/img/notion/<slug>/…` with sanitised, ASCII, lowercase filenames, and rewrites links to `/img/notion/...` | Notion names contain spaces, umlauts (`Vögele`), and `’` in the root folder name. Normalising avoids URL-encoding bugs |
| Rendering | `<NuxtImg>` / `<NuxtPicture>` with `format="webp"`, explicit `width`/`height`, `loading="lazy"` | `@nuxt/image` 2.2.1 default `ipx` provider works on Vercel |
| Markdown images | Use Nuxt Content's `ProseImg` override mapped to `NuxtImg` | Body images get optimisation without per-article work |
| GIFs/SVG | Serve as-is (`unoptimized`/skip IPX) | IPX does not meaningfully optimise them. Consider converting large GIFs (`chrome_*.gif`, `kuk-is.gif`) to mp4 or webp manually |
| Unused | Delete orphan assets (OIP.jpg, R.png, …) not referenced by any page | The export has duplicates and orphans; don't ship them |

### Deployment (Vercel)

| Technology | Purpose | Why |
|------------|---------|-----|
| Vercel (Git integration, preset auto-detected) | Hosting | Already the target. `@vercel/analytics` and `@vercel/speed-insights` were in the earlier STACK notes. Verify they're still wanted |
| `nuxt generate` (full prerender) | Output | Content is fully static and rebuilt on re-import. Prerendering avoids running the SQLite database in a serverless function. Needs `nitro.prerender.crawlLinks: true` and an explicit route list for both locales. Confidence: MEDIUM (verify against the Nuxt Content "Vercel deployment" docs when planning) |
| pnpm 11.x pinned via `packageManager` | Package manager | Vercel honours it via corepack. Note `better-sqlite3` needs its native build approved in the pnpm workspace's `onlyBuiltDependencies` (pnpm 10+ blocks postinstall scripts by default); check `pnpm-workspace.yaml` |
| Node 22 or newer on Vercel | Runtime | Nuxt Content v3 can use the built-in `node:sqlite`, so `better-sqlite3` may be removable. Confidence: LOW-MEDIUM; verify before removing |

Add scripts: `"import:notion": "tsx scripts/import-notion.ts"`. Keep imported output **committed** to git so that Vercel builds do not need `notion-export/` (it contains personal contact data; keep the raw export out of the deploy, and decide whether to commit it at all).

### Supporting libraries (only if the need appears)

| Library | Version | Purpose | When to use |
|---------|---------|---------|-------------|
| @nuxt/content built-in MDC | n/a | Components in markdown | Use `::` MDC rather than adding remark plugins |
| @nuxtjs/sitemap + robots | via `@nuxtjs/seo` | Sitemap with hreflang | Already included in `@nuxtjs/seo` |
| @iconify-json/lucide, simple-icons | current | Tech-stack badges | Only if icons are needed for the Technologies field |
| vitest | current | Tests for the import and the Zod model | Only if the import logic grows. The project says "add tests only where the import model needs it", so a few vitest cases for slugging, link decoding and placeholder detection fit that rule |

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Import source | Notion export (md/CSV) + custom script | `notion-to-md` / `@notionhq/client` live API | Out of scope per PROJECT.md. Needs tokens, and the export already exists |
| Markdown parse | Plain string handling + csv-parse | unified/remark pipeline for the import | The script only needs line-level property parsing. A full AST is overkill. Nuxt Content already parses the output |
| CSV | csv-parse 7 | papaparse 5.7.1 | Papaparse is browser-oriented. csv-parse has better Node streaming and BOM handling |
| i18n content | Per-locale collections | Single collection with a `locale` field | Per-locale collections are the documented approach and keep queries simple. A field is workable but needs filtering everywhere |
| i18n module | @nuxtjs/i18n | Hand-rolled routing, `nuxt-content-i18n`-style community modules | The official module is the standard and is already installed |
| Hosting output | `nuxt generate` | SSR on Vercel serverless | Needs SQLite at runtime for a purely static site |
| German | Reviewed, committed DE files | Auto-translate in the build | Quality, cost, reproducibility |
| Runner | tsx | ts-node, or a Nuxt module/hook that imports during build | tsx is simplest. A build hook would silently re-import on every build and fight the "manual re-import" decision |

## What NOT to use

- **Quasar / `nuxt-quasar-ui`, `@content-island/nuxt`, `vue-sonner`, `izitoast`/`nuxt-toast`, `resend`, French content**: leftovers from the copied scaffold. They add bundle weight and are unrelated to the portfolio. (HIGH that they are in the current package.json; they are unneeded for the portfolio.)
- **`nuxt-studio`**: it is a browser CMS that edits files in git. It conflicts with "Notion is the source of truth" because edits would be overwritten on re-import. Remove it, or restrict it to the DE files only.
- **Live Notion API / `@notionhq/client`**: out of scope.
- **Runtime translation or i18n of content through JSON message files**: the content belongs in Content collections.
- **Committing hash-suffixed Notion filenames as slugs**: they leak into URLs and break on re-export.

## Installation

```bash
cd markuswagner.cloud

# Import tooling
pnpm add -D tsx csv-parse gray-matter

# Remove scaffold leftovers (verify nothing imports them first)
pnpm remove nuxt-quasar-ui quasar @quasar/extras @content-island/nuxt vue-sonner resend

# Optional
pnpm add -D vitest
```

## Confidence summary

| Area | Confidence | Notes |
|------|------------|-------|
| Package versions | HIGH | Verified with `npm view` on 2026-12-06 (content 3.17.0, i18n 10.8.0, image 2.2.1, ui 4.13.1, zod 4.6.7, csv-parse 7.0.3, gray-matter 4.0.3, tsx 4.23.15) |
| Import approach | HIGH | Based on direct inspection of the export files |
| Per-locale collections | MEDIUM-HIGH | Matches the existing config and documented pattern. Not re-verified against live docs in this pass |
| Vercel static prerender and SQLite specifics | MEDIUM | Needs a docs check during deployment-phase planning |
| Nuxt UI locale wiring | MEDIUM | Verify the export name |
| DE translation strategy | MEDIUM | Product decision for the user |

## Sources

- Local inspection: `markuswagner.cloud/package.json`, `nuxt.config.ts`, `content.config.ts`; `notion-export/**` (md, csv). HIGH
- npm registry (`npm view <pkg> version`), 2026-12-06. HIGH
- Nuxt Content v3, @nuxtjs/i18n and @nuxt/image docs: not fetched in this pass. Recommendations from those areas rest on prior knowledge cross-checked against the existing config. Marked MEDIUM above.
