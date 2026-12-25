# Phase 10: Design Refresh & Content - Context

**Gathered:** 2026-12-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 10 raises the visual quality of every existing surface (home/hero, section lists, detail pages, CV/print, navigation/footer/command palette) based on open UI-review findings; adjusts content via Notion source re-import and i18n overrides with EN/DE parity; adds new homepage sections (stats, timeline, testimonials), richer components (cards, galleries, case-study layouts), and alternative visual variants/themes — without regressing accessibility, motion, print, or the static build. Depends on Phase 9 (Discovery Tour).

</domain>

<decisions>
## Implementation Decisions

### Visual variants/themes (DSGN-04)
- **D-01:** Extend existing theme picker (`usePortfolioTheme` + `themes.ts`); add variant themes to the same picker — **Reversibility: reversible** — additive CSS/theme entries, cheap to undo.
- **D-02:** 2-3 variants (light/dark/neo) — **Reversibility: reversible** — variants are additive theme entries.
- **D-03:** Opt-in only; current default theme stays unchanged — **Reversibility: reversible** — no migration or default change needed.
- **D-04:** Variant toggle lives inside `ThemePicker.vue` — **Reversibility: reversible** — component-internal change.

### UI-review findings (DSGN-01)
- **D-05:** Build-breaking + collisions first — fix `await` in `useContentSearchIndex.ts:87:20`, chrome↔navbar collision at 768px (/de), mobile toast↔dialog overlap on tour Start — **Reversibility: costly** — build fixes touch runtime code; collisions touch layout across breakpoints.
- **D-06:** Broader redesign pass across all surfaces — home/hero, section lists, detail pages, CV/print, navigation/footer/command palette — **Reversibility: costly** — redesign touches many components and pages.
- **D-07:** EN+DE parity for all redesign fixes — **Reversibility: reversible** — i18n changes are additive.
- **D-08:** Include command palette (`/tour`, help, page search, navbar toggle) in the redesign — **Reversibility: reversible** — palette is additive UI.
- **D-09:** Fix typography/spacing deviations (toast title, tooltip, button scales, off-scale `gap-3`) in the same pass as collisions — **Reversibility: reversible** — CSS-only changes.

### Content adjustment (DSGN-02)
- **D-10:** Mixed approach: Notion re-import + i18n overrides + MDC pages — **Reversibility: reversible** — content source choice is configurable.
- **D-11:** EN-first, DE catch-up parity — EN content adjusted first; DE parity completed in a follow-up pass — **Reversibility: reversible** — DE catch-up can be added later.
- **D-12:** Full PII re-review for adjusted content — phone stays off by default, allowlist check runs on all adjusted content — **Reversibility: reversible** — review is a process step.
- **D-13:** Notion/i18n only; no hand-authored MDC content — **Reversibility: reversible** — MDC authoring can be added later.

### the agent's Discretion
- Exact variant color palettes and CSS token values for light/dark/neo
- Exact redesign scope per surface (which components to touch on each page)
- Exact DE catch-up content and timing
- PII allowlist update specifics for adjusted content

### Folded Todos
None.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap & Requirements
- `.planning/ROADMAP.md` Phase 10 — goal, dependencies, success criteria (DSGN-01..DSGN-04)
- `.planning/REQUIREMENTS.md` DSGN-01..DSGN-04 — design refresh & content requirements

### Prior Phase Context (locked decisions to carry forward)
- `.planning/phases/09-discovery-tour/09-CONTEXT.md` — feature flag gating pattern (`discovery-tour`, default `false`), Nuxt UI v4 only (no third-party libs), accessibility/i18n/motion/print/static safety, localStorage persistence
- `.planning/phases/04-en-vertical-slice/04-CONTEXT.md` — home sections (hero, skills, experience teaser, featured projects), `/works` and `/writing` routes, English-only scope
- `.planning/phases/03-parsing-assets-pii/03-CONTEXT.md` — PII allowlist, contact allowlist, asset integrity

### UI Reviews (open findings to resolve)
- `.planning/phases/09-discovery-tour/09-UI-REVIEW.md` — Phase 09 UI review (18/24): chrome↔navbar collision, toast↔dialog overlap, gap-3, typography deviations
- `.planning/phases/04-en-vertical-slice/04-UI-REVIEW.md` — Phase 04 UI review findings
- `.planning/phases/08-motion-design-polish/08-UI-REVIEW.md` — Phase 08 UI review findings

### Codebase Conventions & Structure
- `.planning/codebase/CONVENTIONS.md` — naming, styling, Vue/Nuxt UI patterns (2-space, no semicolons, single quotes, `use*` composables, PascalCase components)
- `.planning/codebase/STRUCTURE.md` — directory layout, where to add new code
- `.planning/codebase/STACK.md` — Nuxt 4, Nuxt UI 4.13.3, Tailwind 4.3.5, Vue 3.5, Nuxt Content

### Implementation Assets (to read before planning)
- `schemas/content-frontmatter.ts` — shared Zod v4 frontmatter schema
- `app/components/settings/ThemePicker.vue` — existing theme picker to extend with variants
- `app/composables/usePortfolioTheme.ts` — 5-theme palette engine
- `app/utils/themes.ts` — theme registry
- `app/composables/useImported.ts` — allowlisted content queries with EN fallback & hasFallback tracking
- `importer/overrides/de/` — German override directory
- `importer/contact-allowlist.json` — PII allowlist for contact details
- `i18n/locales/en/` and `i18n/locales/de/` — locale dictionaries
- `app/pages/`, `app/components/`, `app/layouts/default.vue` — surfaces to redesign

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `ThemePicker.vue` — existing theme picker (5 themes: dracula, catppuccin, etc.) to extend with variants
- `usePortfolioTheme.ts` + `themes.ts` — 5-theme palette engine; theme state persisted in localStorage
- `useImported.ts` — allowlisted Nuxt Content queries with EN fallback & hasFallback tracking
- `contact-allowlist.json` — PII allowlist; email and LinkedIn allowed by default, phone excluded
- Nuxt UI v4 components (UCard, UButton, UBadge, UAlert, UForm, UTooltip, UIcon, USeparator) with semantic Tailwind tokens (bg-default, bg-elevated, text-default, text-muted, text-toned, text-highlighted, text-primary)
- AOS (`nuxt-aos` 1.2.6) for scroll reveal animations
- View Transitions experimental (`experimental.viewTransition: true` in nuxt.config.ts)

### Established Patterns
- Feature flag gating (`discovery-tour`, default `false`) in `server/api/flags.get.ts` and `app/composables/useFeatureFlags.ts` — matching the existing `assistant-beta` pattern
- Nuxt UI v4 only; no third-party tour/libs
- Accessibility, i18n, motion (`prefers-reduced-motion`), print (`@media print`), static/no-JS safety
- 2-space indentation, no semicolons, single quotes, Tailwind/Nuxt UI semantic tokens
- `script setup lang="ts"` with type-based `defineProps<>()`

### Integration Points
- `app/layouts/default.vue` — persistent chrome, i18n SEO `<head>`, `<AssistantDrawer>`, navbar/settings area
- `app/pages/` — file-based routes auto-prefixed with `/en` and `/de` by `@nuxtjs/i18n`
- `app/components/content/` — MDC block components (Home, About, Contact, Experiences)
- `content/en/` and `content/de/` — localized MDC collections (importer-owned + hand-authored pages)
- `i18n/locales/en/` and `i18n/locales/de/` — locale dictionaries (contact.json, cv.json, global.json, legal.json, navigation.json, writing.json)

</code_context>

<specifics>
## Specific Ideas

- Variant names: light/dark/neo (2-3 variants)
- Variant toggle inside `ThemePicker.vue`
- Build-breaking `await` in `app/composables/useContentSearchIndex.ts:87:20` (`const { data } = await useAsyncData()` inside non-async function) — introduced by commit `2a4b769`, breaks `pnpm generate`
- Chrome↔navbar collision at 768px (/de) — 4-button top-left chrome group collides with centered navbar
- Mobile toast↔dialog overlap on tour Start
- Off-scale `gap-3` spacing (not on the {4, 8, 16, 24, 32, 48, 64} scale)
- Toast title 14px/500 (spec 16/600), tooltip 12px/400 (spec 12/600), tour buttons 12px/500 (spec 400/600)

</specifics>

<deferred>
## Deferred Ideas

- New homepage sections (stats, timeline, testimonials) — not discussed in this session; can be revisited in a future discuss-phase for Phase 10
- Multi-route guided tours that auto-navigate across `/works`, `/experience`, `/cv` mid-tour (from Phase 9 deferred)
- Analytics event tracking per tour step (from Phase 9 deferred)
- DE translation content (v2, deferred per REQUIREMENTS.md v2 section)
- Tag filtering from skill to project, contact form, open-to-work banner, photo (v2 deferred)

</deferred>

---

*Phase: 10-Design Refresh & Content*
*Context gathered: 2026-12-25*
