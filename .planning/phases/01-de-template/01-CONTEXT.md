# Phase 1: De-template - Context

**Gathered:** 2026-05-17
**Status:** Ready for planning

<domain>
## Phase Boundary

Turn the Canvas template copy in `markuswagner.cloud/` into a clean Nuxt 4 site with Markus Wagner identity, `en`/`de` locales, and a working `nuxt generate`. No importer or model work (Phases 2+).

</domain>

<decisions>
## Implementation Decisions

### Pages and components
- **D-01:** Keep the layout, nav, home, works, about, contact and articles shell (`app/pages`, `app/components`). Content is swapped, structure is not removed.

### Modules
- **D-02:** Module removal is decided per module during planning. Candidates: Quasar, content-island, Studio, Resend, vue-sonner, better-sqlite3. A module is dropped only if nothing the kept shell needs depends on it. The researchers recommend dropping Studio.

### Placeholder content and identity
- **D-03:** Keep the Canvas sample projects and articles as placeholders until importer output replaces them (Phase 4).
- **D-04:** Replace ALL Hugo Richard identity now: name, bio, URLs (canvas.hrcd.fr), socials, metadata, package `name`/`author`. This satisfies roadmap criteria 1 and 4 for identity; sample projects/articles are exempt.

### Locales
- **D-05:** Replace `fr` with `de` (`i18n/`, `content/fr` becomes `content/de` or is removed). DE content may fall back to EN (see REQUIREMENTS I18N-01).

### Visual design
- **D-06:** Keep the Canvas look. Only swap colors, logo and fonts.

### Added during planning
- **D-07:** Site URL is `https://markuswagner.cloud`.
- **D-08:** Logo is a neutral text logo "Markus Wagner"; keep the primary color; refine later.
- **D-09:** Keep the contact form and Resend (reverses the research recommendation to drop them). Resend stays a dependency; the form is repointed to Markus Wagner.
- **D-10:** Remove the `LICENSE` file. (Note: the code is derived from Apache-2.0 Canvas; the owner accepted this.)
- **D-11:** Remove Hugo's `analytics.hrcd.fr` script now; own analytics comes later.
- **D-12:** Remove the `routeRules['/'] = { prerender: false }` workaround or add a root redirect so the static output resolves `/`.

### the agent's Discretion
- Order of module removal, DE locale file layout, and how the DE nav labels are produced.

</decisions>

<canonical_refs>
## Canonical References

- `.planning/ROADMAP.md` — Phase 1 goal and success criteria
- `.planning/REQUIREMENTS.md` — BASE-01..03
- `.planning/PROJECT.md` — constraints and decisions
- `.planning/research/SUMMARY.md`, `.planning/research/STACK.md` — strip-first guidance, module recommendations

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `markuswagner.cloud/app/components/*` (layout, home, about, project, ArticleCard, Spotlight*): the design system to keep
- `markuswagner.cloud/content.config.ts`, `nuxt.schema.ts`: collections to be rewired in Phase 2

### Established Patterns
- Modules in `nuxt.config.ts`: `@nuxt/ui`, `@nuxtjs/i18n`, `@nuxtjs/seo`, `@nuxt/content`, `@nuxt/image`, `@nuxt/scripts`, plus Studio, vue-sonner, content-island, nuxt-quasar-ui
- Content in `content/en`, `content/fr`, `content/stack.json`; `i18n/` holds locale files
- Scripts: `generate`, `typecheck`, `lint` (no test runner)

### Integration Points
- `nuxt.config.ts` modules and `i18n` locales; `app/app.config.ts` branding; `public/` assets; `Dockerfile` and `.github/workflows` leftovers

</code_context>

<specifics>
## Specific Ideas

None beyond the decisions above.

</specifics>

<deferred>
## Deferred Ideas

- Dockerfile/CI cleanup was not selected for discussion; the planner decides.
- Visual redesign: not in v1.

</deferred>
