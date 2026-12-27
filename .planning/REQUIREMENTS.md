# Requirements: markuswagner.cloud

**Core value:** A bilingual (EN/DE) portfolio/CV generated from `notion-export/` through a unified content model.

## v1 Requirements

### Site baseline
- [x] **BASE-01**: Strip Canvas template branding, Hugo Richard identity (sample projects/articles exempt), canvas.hrcd.fr URLs and unused modules (Quasar, content-island, Studio) from `markuswagner.cloud/`; Resend is kept
- [x] **BASE-02**: Replace the `fr` locale with `de`; site builds with `en` and `de`
- [x] **BASE-03**: Static generation (`nuxt generate`) deploys to Vercel

### Unified model
- [x] **MODEL-01**: One small shared Zod frontmatter schema module is used by both the importer and `content.config.ts`
- [x] **MODEL-02**: Only `id` and `title` are required in frontmatter; the page body is rendered as markdown
- [x] **MODEL-03**: Per-locale collections (`*_en`, `*_de`) are built from the same schema

### Importer
- [x] **IMPORT-01**: `pnpm import:notion` runs offline and writes committed output to `content/` and `public/notion/`
- [x] **IMPORT-02**: Parses `Key: value` page headers, merges `*_all.csv` metadata, and handles BOM, NFC normalization, hash suffixes and URL-encoded asset paths
- [x] **IMPORT-03**: Placeholder pages (`Untitled`, `Project Title`) and orphan CSVs are dropped and reported
- [x] **IMPORT-04**: Extracts intro, skills, certifications and work experience from the root page where present
- [x] **IMPORT-05**: Contact details are published only through an explicit allowlist; the phone number is off by default
- [x] **IMPORT-06**: Vitest covers the parsers

### Content and sections
- [x] **SECT-01**: Intro & contact
- [x] **SECT-02**: Skills
- [x] **SECT-03**: Work experience timeline
- [x] **SECT-04**: Company projects
- [x] **SECT-05**: Personal projects & articles
- [x] **SECT-06**: Certifications

### i18n
- [x] **I18N-01**: EN is the complete source; DE falls back to EN with a fallback report
- [x] **I18N-02**: Language switcher and `hreflang`; fallback DE pages are `noindex`
- [x] **I18N-03**: Hand-edited DE override files merge over the EN record (structure only; the DE text comes later)

### Print CV and legal
- [x] **CV-01**: Print-friendly `/cv` page in each language
- [x] **CV-02**: Hosted PDF per language
- [x] **LEGAL-01**: Impressum and Datenschutz pages
- [x] **LEGAL-02**: Publish gate checklist (PII review, client/logo clearance, `notion-export/` tracking decision)

### Motion & design
- [x] **ANIM-01**: Subtle, reduced-motion-aware scroll reveal for below-the-fold sections
- [x] **ANIM-02**: Accessible interactive states (hover/focus/active) with visible focus rings across nav, buttons and cards
- [x] **ANIM-03**: Design polish pass unifying typography, spacing, color and components across locales and page types
- [x] **ANIM-04**: Loading mask for assistant responses and route transitions, matching the design system, with reduced-motion/accessibility handling

### Discovery tour
- [x] **TOUR-01**: Hybrid trigger: non-blocking first-visit Nuxt UI toast invite (persisted in `localStorage` so it prompts once) plus a subtle always-available trigger/replay button
- [x] **TOUR-02**: Interactive multi-step discovery tour built on Nuxt UI v4 primitives (`UPopover`/`UCard`/`UButton`/`UKbd`/`UProgress`/`useToast`) with zero third-party tour libraries, spotlighting mounted portfolio controls/sections and dynamically skipping feature-flagged or absent targets
- [x] **TOUR-03**: Full bilingual EN/DE localization, keyboard navigation (Escape/ArrowLeft/ArrowRight), focus management, `prefers-reduced-motion` support, print hiding, and safe no-JS/SSR degradation
- [x] **TOUR-04**: Automated unit and Playwright E2E test coverage verifying first-visit toast persistence, button replay, step progression, keyboard dismissal, and zero regressions on existing routes

### Design refresh & content
- [ ] **DSGN-01**: Improve existing designs on home/hero, section lists, detail pages, CV/print and navigation/footer/command palette, resolving open UI-review findings
- [ ] **DSGN-02**: Adjust content via the Notion source (re-import) and i18n overrides with EN/DE parity
- [ ] **DSGN-03**: Add new homepage sections (e.g. stats, timeline, testimonials) and richer components (cards, galleries, case-study layouts) driven by imported data
- [ ] **DSGN-04**: Add alternative visual variants/themes without regressing accessibility, motion, print or the static build

### Key client logos, live sets & per-element skeletons
- [ ] **CLNT-01**: Extract the 8 Key Client logos from notion-export/ deterministically into public/notion/ and imported content, rendering a responsive, theme-aware, accessible client logo section in EN and DE
- [ ] **SOUND-01**: Extract My Sound / Live Sets embeds (SoundCloud playlist + Mixcloud player) from notion-export/ deterministically and render privacy/GDPR-safe click-to-load audio embed cards with external fallback links in EN and DE
- [ ] **SKEL-01**: Replace the fixed full-screen route skeleton overlay (data-route-mask) with contextual per-element USkeleton loaders matching each section/component being rendered, preserving reduced-motion, print hiding, accessibility, and zero layout shift

### Posts & real-time comments
- [ ] **POST-01**: Bilingual Posts section backed by Nuxt Content (content/{en,de}/posts/) with list and detail routes, tags, SEO/hreflang, and EN/DE fallback parity
- [ ] **COMM-01**: Real-time Comments section per post using a Vercel Serverless-compatible persistent store + realtime update channel (SSE or managed realtime), degrading gracefully on static GitHub Pages builds
- [ ] **COMM-02**: Comment submission enforces Zod validation, plain-text/XSS-safe rendering, rate limiting, anti-spam controls, and EN/DE UI feedback

## v2 (deferred)
- DE translation content (translation workflow undecided)
- Tag filtering from skill to project
- Contact form
- Open-to-work banner, photo

## Out of scope
- Runtime Notion API or CMS (Studio, content-island)
- Machine translation in the build
- Skill percentage bars
- Publishing confidential client details

## Traceability
| Requirement | Phase | Status |
|---|---|---|
| BASE-01, BASE-02, BASE-03 | Phase 1: De-template | Complete |
| MODEL-01, MODEL-02, MODEL-03, IMPORT-01, IMPORT-06 | Phase 2: Model + importer skeleton | Complete |
| IMPORT-02, IMPORT-03, IMPORT-04, IMPORT-05 | Phase 3: Parsing, assets, PII | Complete |
| SECT-01, SECT-02, SECT-03, SECT-04, SECT-05, SECT-06 | Phase 4: EN vertical slice | Complete |
| I18N-01, I18N-02, I18N-03 | Phase 5: i18n | Complete |
| CV-01, CV-02, LEGAL-01, LEGAL-02 | Phase 6: CV, legal, publish gate | Complete |
| ANIM-01, ANIM-03, ANIM-04 | Phase 8: Motion & design polish | Complete |
| ANIM-02 | Phase 8: Motion & design polish | Complete |
| TOUR-01, TOUR-02, TOUR-03, TOUR-04 | Phase 9: Discovery Tour | Planned |
| DSGN-01, DSGN-02, DSGN-03, DSGN-04 | Phase 10: Design Refresh & Content | Pending |
| CLNT-01, SOUND-01, SKEL-01 | Phase 11: Key Client Logos, Live Sets & Per-Element Skeletons | Pending |
| POST-01, COMM-01, COMM-02 | Phase 12: Posts & Real-Time Comments | Pending |

Coverage: 43/43 requirements mapped, no orphans.
