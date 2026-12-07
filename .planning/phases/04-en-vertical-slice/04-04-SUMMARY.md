---
phase: 04-en-vertical-slice
plan: 04
subsystem: home-ui
tags: [nuxt, home, profile, skills, experience, projects, contact]
requires: [04-01, 04-02, 04-03]
provides:
  - "Home page: profile intro + allowlisted contact, skills, experience teaser, featured projects"
affects: [04-05, 05-i18n]
tech-stack:
  added: []
  patterns: [content-component composition via useImported, minimark body slice for the hero paragraph, per-type scheme-guarded contact links]
key-files:
  created:
    - markuswagner.cloud/app/components/home/Intro.vue
    - markuswagner.cloud/app/components/home/Skills.vue
    - markuswagner.cloud/app/components/home/ExperienceTeaser.vue
  modified:
    - markuswagner.cloud/app/components/content/Home.vue
    - markuswagner.cloud/app/components/home/Social.vue
    - markuswagner.cloud/app/components/home/Projects.vue
    - markuswagner.cloud/content/en/1.index.md
decisions:
  - "Hero renders only the opening profile paragraph via a minimark slice; the full bio stays on /about"
  - "HomeSocial renders contact entries from profile frontmatter with a per-type scheme guard (mailto/tel/https)"
  - "Featured projects = first 3 company + first 2 personal by `order` (no new frontmatter field, importer unchanged)"
  - "Section titles reuse content titles and existing i18n navigation keys; no new i18n keys added"
metrics:
  duration: ~3min
  completed: 2026-12-07
status: complete
actuals:
  tokens: 3510
  tasks: 2
  commits: 2
plan_head_before: 4513818cfdec02ff9214be3b5d859d36c4a14207
plan_head_after: 4b5fb8fcc65d49afa9f4f2b58812111c1001b3c4
requirements-completed: [SECT-01, SECT-02, SECT-03, SECT-04, SECT-05]
coverage:
  - id: D1
    description: "Home hero renders the site name, opening profile paragraph and allowlisted contact links"
    requirement: SECT-01
    verification:
      - kind: e2e
        ref: "nuxt generate; grep -q 'Markus' and 'mailto:' in .output/public/en.html"
        status: pass
    human_judgment: false
  - id: D2
    description: "Skills section renders the imported skills body inside a titled section"
    requirement: SECT-02
    verification:
      - kind: e2e
        ref: "nuxt generate; grep -qi 'skills' in .output/public/en.html"
        status: pass
    human_judgment: false
  - id: D3
    description: "Experience teaser shows the 3 most recent roles plus a see-all link to /experience"
    requirement: SECT-03
    verification:
      - kind: e2e
        ref: "nuxt generate; grep -q '/experience' and role titles in .output/public/en.html"
        status: pass
    human_judgment: false
  - id: D4
    description: "Featured company projects link to /works/<slug> detail pages from the imported collection"
    requirement: SECT-04
    verification:
      - kind: e2e
        ref: "nuxt generate; grep -q '/works/' in .output/public/en.html"
        status: pass
    human_judgment: false
  - id: D5
    description: "Featured personal projects/articles link to /writing/<slug> detail pages"
    requirement: SECT-05
    verification:
      - kind: e2e
        ref: "nuxt generate; grep -q '/writing/' in .output/public/en.html"
        status: pass
    human_judgment: false
---

# Phase 4 Plan 4: Home from imported content Summary

The home page now renders the imported profile intro with allowlisted contact, the skills body, a 3-role experience teaser and five featured projects from the imported collection — replacing the Canvas hero slots and the Canvas projects/FAQ blocks.

## Tasks

| Task | Name | Commit |
| ---- | ---- | ------ |
| 1 | Tracer: home hero from the imported profile | b2b56f8 |
| 2 | Skills, experience teaser and featured projects on home | 4b5fb8f |

Tracer gate: Task 1 `<verify>` is automated-only (typecheck + lint) and was re-run clean; the end-to-end proof (generated `en.html`) was produced by Task 2's `generate`.

## Verification

- `pnpm typecheck`: exit 0; `pnpm lint`: exit 0.
- `pnpm generate` (Node 26 via mise): exit 0, 116 routes prerendered in ~6.5s.
- Grep gate on `.output/public/en.html` passed: `Markus`, `skills`, `/experience`, `/works/`, `/writing/`, `mailto:` all present; `hugo` absent (grep exit 1).
- Rendered output confirms: h1 `Markus Wagner`; the profile opening paragraph; `Skills` section; `Experience` teaser with 3 roles; `Works` featured list with 3 company (`/en/works/...`) + 2 personal (`/en/writing/...`) links; `mailto:jobsearch@markuswagner.cloud`; zero `faq` occurrences.

## Files Created/Modified

- `app/components/home/Intro.vue` — loads `profile_<locale>`; renders site-name h1, first profile paragraph, availability, contact icons and the contact CTA.
- `app/components/home/Social.vue` — renders contact entries from profile frontmatter; only `mailto:`/`tel:`/`https:` hrefs per type (T-04-09).
- `app/components/home/Skills.vue` — renders `skills_<locale>` body via ContentRenderer in a titled section.
- `app/components/home/ExperienceTeaser.vue` — `ExperienceTimeline` with `limit=3` plus a see-all link to `/experience`.
- `app/components/home/Projects.vue` — reads the imported `project_<locale>` collection (3 company + 2 personal), linking to `/works/<slug>` and `/writing/<slug>`; see-more links to both lists.
- `app/components/content/Home.vue` — composes intro → skills → experience teaser → featured projects; hero slots and Faq block removed.
- `content/en/1.index.md` — stripped to a bare `::home` block (Hugo hero copy gone).

## Deviations from Plan

None - plan executed as written. The hero paragraph choice (opening paragraph only) and featured selection (3 company + 2 personal by `order`) are the discretionary calls the plan delegated; both are recorded in Decisions.

## Known Stubs

None.

## Threat Flags

None — the contact block renders only Phase 3 allowlisted profile frontmatter with per-type scheme guards; images remain `/notion/` only.

## Next Phase Readiness

- Home sections ready; `/de` already renders the same components using the EN fallback (the DE `1.index.md` still carries unused hero slots, which plan 04-05 removes with the remaining Canvas samples).
- Plan 04-05 must remove the Canvas `projects_*`, `faq_*`, `articles_*` collections/components and run the final verification gate.

## Self-Check: PASSED
