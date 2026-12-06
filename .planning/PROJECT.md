# Markus Wagner Portfolio (markuswagner.cloud)

## What This Is

A bilingual (English + German) portfolio/CV website for Markus Wagner, built as a Nuxt 4 app in `markuswagner.cloud/`. Its content is generated from the Notion markdown export in `notion-export/` by a build-time import script that normalizes every page into one unified content model for Nuxt Content.

## Core Value

The Notion export is the single source of truth: running the import produces a complete, correctly structured portfolio/CV on markuswagner.cloud without hand-copying content.

## Requirements

### Validated

- ✓ Nuxt 4 + Nuxt UI + Nuxt Content + i18n portfolio template (Canvas, en/fr, Zod collections) — existing (`markuswagner.cloud/`)

### Active

- [ ] Build-time script imports `notion-export/` markdown/CSV into Nuxt Content files
- [ ] All imported pages map to one unified, schema-validated content model (Zod collections)
- [ ] Sections rendered: intro & contact, skills, work experience timeline, company projects, personal projects & articles, certifications
- [ ] English and German content/routes (i18n)
- [ ] Notion-specific artifacts (URL-encoded links, asset paths, empty/placeholder pages) are cleaned during import
- [ ] Strip Canvas template branding/content (Hugo Richard profile, canvas.hrcd.fr, fr locale, unused modules) and replace with Markus Wagner identity

### Out of Scope

- `my-canvas/` — now an empty directory; the Canvas template lives in `markuswagner.cloud/`
- Live Notion API sync — the export is the source; re-import manually
- Test framework introduction — none exists; add only where the import model needs it

## Context

- Brownfield repo with two Nuxt apps; codebase map in `.planning/codebase/`
- `markuswagner.cloud/` is the Canvas template copy (package name `my-canvas`, en/fr content, Hugo Richard placeholders); `my-canvas/` is empty
- `.planning/codebase/` map predates this move and is partly stale
- `notion-export/` contains the portfolio index page, `Company Projects/` and `Personal Projects and Articles/` pages, CSV indexes, and media assets; includes `Untitled`/`Project Title` placeholder pages
- Export contains personal contact details — review before publishing

## Constraints

- **Tech stack**: Nuxt 4, Nuxt UI, Nuxt Content, pnpm — already chosen in `markuswagner.cloud/`
- **Data model**: All imported markdown must conform to one unified model — enforces consistent rendering
- **Languages**: English + German — German content needs translation source

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| `markuswagner.cloud` is the site (Canvas template already moved in; `my-canvas/` empty) | User direction | — Pending |
| Build-time import script from `notion-export/` into Nuxt Content | User choice; keeps Notion as source of truth | — Pending |
| Unified content model for all imported markdown | User requirement | — Pending |
| English + German | User choice | — Pending |

---
*Last updated: 2026-12-06 after initialization*
