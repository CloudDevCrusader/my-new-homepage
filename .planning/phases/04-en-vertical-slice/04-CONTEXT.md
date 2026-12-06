# Phase 4: EN vertical slice - Context

**Gathered:** 2026-12-06
**Status:** Ready for planning

<domain>
## Phase Boundary

Visitors can read the full portfolio in English, generated from the import: home (intro, contact, skills, experience teaser, featured projects), an experience timeline, company projects and personal projects/articles (lists plus detail pages with working images), and certifications. Canvas sample content is removed. German behaviour is Phase 5; CV/legal is Phase 6.

</domain>

<decisions>
## Implementation Decisions

- **D-01 Home:** Hero (name, intro, allowlisted contact from the profile page) + skills + experience teaser + featured projects. Keep the Canvas look and components where they fit.
- **D-02 Experience:** The importer splits the single experience page into per-role entries (`content/en/experience/<slug>.md`) with frontmatter for from/to dates, company, position, logo and kind (freelance/part-time); the body keeps Core Business and Tasks as cleaned markdown. The site renders a styled timeline (dates, logo, position, core business, tasks). This extends the Phase 2 importer; the shared frontmatter schema gains the optional role fields. Education stays under its own type.
- **D-03 Projects:** Two lists, company projects at `/works` and personal projects/articles at `/writing`, each with detail pages. The split uses the `kind` captured from the `_all.csv` merge in Phase 3 (company or personal).
- **D-04 Routes:** Detail pages live at `/works/<slug>` and `/writing/<slug>`; the `/imported/[type]/[slug]` route is removed. The importer's collection `prefix` is updated accordingly, and prerender entries follow.
- **D-05 Canvas removal:** Remove all Canvas sample collections and content (sample projects/*.json, articles, faq, sample about/contact/works/writing markdown, unused components) in this phase. Keep the layout, nav, footer and the contact form with Resend (Phase 1 D-09). Pages that remain (about, contact) are driven by imported content or minimal static copy.
- **D-06 Idempotency:** `pnpm import:notion` stays idempotent; a second run produces no diff in `content/` (`pnpm check:idempotent`).
- **D-07 Images:** All images come from `public/notion/` via the Phase 3 asset pipeline; no external image URLs in rendered content.
- **D-08 Locale scope:** English only here; the `de` collections stay empty and fall back to EN (Phase 5 owns the fallback behaviour and switcher).

### the agent's Discretion
Component structure, timeline visuals, how "featured" projects are chosen (frontmatter flag or order), and navigation labels, as long as the Canvas look is kept.

</decisions>

<canonical_refs>
- `.planning/ROADMAP.md` Phase 4, `.planning/REQUIREMENTS.md` SECT-01..SECT-06
- `.planning/phases/02-model-importer-skeleton/02-CONTEXT.md`, `.planning/phases/03-parsing-assets-pii/03-CONTEXT.md`
- `markuswagner.cloud/importer/`, `markuswagner.cloud/schemas/content-frontmatter.ts`, `markuswagner.cloud/content.config.ts`
- `notion-export/` (source of truth)
</canonical_refs>

<deferred>
- DE content, switcher, hreflang, noindex (Phase 5)
- `/cv`, PDF, Impressum/Datenschutz, publish checklist (Phase 6)
</deferred>
