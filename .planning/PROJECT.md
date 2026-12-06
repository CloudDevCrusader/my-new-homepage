# Markus Wagner Portfolio (markuswagner.cloud)

## What This Is

A bilingual (English + German) portfolio/CV website for Markus Wagner, built as a Nuxt 4 app in `markuswagner.cloud/`. Its content is generated from the Notion markdown export in `notion-export/` by a build-time import script that normalizes every page into one unified content model for Nuxt Content.

## Core Value

The Notion export is the single source of truth: running the import produces a complete, correctly structured portfolio/CV on markuswagner.cloud without hand-copying content.

## Requirements

### Validated

- ✓ Nuxt 4 + Nuxt UI + Nuxt Content app scaffold with lint/typecheck CI — existing (`markuswagner.cloud/`)
- ✓ Reference implementation of a localized, schema-validated Nuxt Content portfolio — existing (`my-canvas/`)

### Active

- [ ] Build-time script imports `notion-export/` markdown/CSV into Nuxt Content files
- [ ] All imported pages map to one unified, schema-validated content model (Zod collections)
- [ ] Sections rendered: intro & contact, skills, work experience timeline, company projects, personal projects & articles, certifications
- [ ] English and German content/routes (i18n)
- [ ] Notion-specific artifacts (URL-encoded links, asset paths, empty/placeholder pages) are cleaned during import
- [ ] Replace starter-template placeholder content (title, SEO, template menu, logo) with portfolio identity

### Out of Scope

- Changes to `my-canvas/` — reference/template only, not deployed
- Live Notion API sync — the export is the source; re-import manually
- Test framework introduction — none exists; add only where the import model needs it

## Context

- Brownfield repo with two Nuxt apps; codebase map in `.planning/codebase/`
- `markuswagner.cloud/` is currently the untouched Nuxt UI starter
- `notion-export/` contains the portfolio index page, `Company Projects/` and `Personal Projects and Articles/` pages, CSV indexes, and media assets; includes `Untitled`/`Project Title` placeholder pages
- Export contains personal contact details — review before publishing

## Constraints

- **Tech stack**: Nuxt 4, Nuxt UI, Nuxt Content, pnpm — already chosen in `markuswagner.cloud/`
- **Data model**: All imported markdown must conform to one unified model — enforces consistent rendering
- **Languages**: English + German — German content needs translation source

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| `markuswagner.cloud` is the site; `my-canvas` is reference only | User direction | — Pending |
| Build-time import script from `notion-export/` into Nuxt Content | User choice; keeps Notion as source of truth | — Pending |
| Unified content model for all imported markdown | User requirement | — Pending |
| English + German | User choice | — Pending |

---
*Last updated: 2026-12-06 after initialization*
