# Roadmap: Markus Wagner Portfolio (markuswagner.cloud)

## Overview

Turn the Canvas template copy in `markuswagner.cloud/` into a bilingual (EN/DE) portfolio generated from `notion-export/`. The order is: strip the template, fix the model and importer skeleton, parse the messy data safely, ship an EN vertical slice, add German, then add the CV, legal pages and publish gate.

## Phases

- [x] **Phase 1: De-template** - Strip Canvas branding and unused modules, switch fr to de, confirm static deploy (completed 2026-12-06)
- [x] **Phase 2: Model + importer skeleton** - Shared Zod schema, per-locale collections, offline importer CLI, vitest (completed 2026-12-06)
- [x] **Phase 3: Parsing, assets, PII** - Parse pages/CSVs/index page, clean Notion artifacts, allowlist contact data (completed 2026-12-06)
- [x] **Phase 4: EN vertical slice** - Render all six sections in English end to end (completed 2026-12-07)
- [x] **Phase 5: i18n** - DE with EN fallback, switcher, hreflang, override structure (completed 2026-12-14)
- [x] **Phase 5.1: Design polish & Playwright E2E** *(INSERTED)* - Fix UI audit blockers (containers, hero avatar, prose/links, 404, SEO/nav/hierarchy) and add browser E2E test suite (completed 2026-12-14)
- [x] **Phase 6: CV, legal, publish gate** - Print CV and PDF, Impressum/Datenschutz, publish checklist (completed 2026-12-14)
- [ ] **Phase 7: AI Portfolio Assistant & `/llms.txt`** - Interactive grounded Q&A assistant ("Ask AI about Markus's portfolio/CV") + `/llms.txt` machine-readable profile
- [ ] **Phase 9: Discovery Tour** - Interactive bilingual portfolio discovery tour built with Nuxt UI v4 primitives, triggered via a hybrid first-visit toast invite and a subtle replay button
- [ ] **Phase 10: Design Refresh & Content** - Improve existing designs across all page types, adjust content (Notion source + i18n overrides), and add new homepage sections, visual variants and richer components
- [ ] **Phase 11: Key Client Logos, Live Sets & Per-Element Skeletons** - Extract 8 Notion Key Client logos + My Sound (SoundCloud & Mixcloud) click-to-load embeds and replace fixed route skeleton overlay with per-element `USkeleton` loaders
- [ ] **Phase 12: Posts & Real-Time Comments** - Bilingual Nuxt Content posts + Vercel Serverless-compatible real-time comments (SSE/managed realtime) with static fallback

## Phase Details

### Phase 1: De-template
**Goal**: `markuswagner.cloud/` is a clean Nuxt 4 site with Markus Wagner identity, `en`/`de` locales and no Canvas leftovers
**Depends on**: Nothing (first phase)
**Requirements**: BASE-01, BASE-02, BASE-03
**Success Criteria** (what must be TRUE):
  1. No Hugo Richard identity (sample projects/articles exempt), canvas.hrcd.fr URLs, Quasar, content-island or Studio remain in the source or dependencies (Resend is kept per D-09)
  2. The site builds and runs with `en` and `de` locales, and the `fr` locale and content are gone
  3. `nuxt generate` completes and produces a static output deployable to Vercel
  4. The site shows Markus Wagner naming and metadata, not template placeholders
**Plans**: 4/4 plans complete
Plans:
- [x] 01-01-PLAN.md — Remove modules (Quasar, content-island, Studio, vue-sonner), toasts to useToast, repoint Resend form, site URL, root route
- [x] 01-02-PLAN.md — fr→de swap (config, collections, types, content copy, German i18n)
- [x] 01-03-PLAN.md — Hugo identity replacement, text logo, LICENSE/Docker/CI cleanup, fix copilot-instructions
- [x] 01-04-PLAN.md — Verification: typecheck, lint, generate, leftover greps
**UI hint**: yes

### Phase 2: Model + importer skeleton
**Goal**: One small frontmatter schema is shared by the importer and Nuxt Content, and `pnpm import:notion` runs offline and writes cleaned Notion markdown that Nuxt Content renders as-is
**Depends on**: Phase 1
**Requirements**: MODEL-01, MODEL-02, MODEL-03, IMPORT-01, IMPORT-06
**Success Criteria** (what must be TRUE):
  1. The importer and `content.config.ts` import the same Zod schema module
  2. A record with only `id` and `title` validates, and sparse real Notion data does not fail the build
  3. `*_en` and `*_de` collections exist and are built from the same schema
  4. `pnpm import:notion` runs with no network and writes committed output to `content/` and `public/notion/`
  5. `pnpm test` runs vitest on the importer parsers
**Plans**: 3/3 plans complete
Plans:
- [x] 02-01-PLAN.md — Gated install (tsx, vitest, gray-matter), shared Zod frontmatter schema + tests, `id` experiment
- [x] 02-02-PLAN.md — Offline importer (tracer + heading split + cleaning), deterministic writer, `import:notion`, committed output, idempotency
- [x] 02-03-PLAN.md — Loop-generated `*_en`/`*_de` collections + glob exclusions, minimal imported-page route, `pnpm generate` check

### Phase 3: Parsing, assets, PII
**Goal**: The importer turns the real Notion export into clean, validated records with working assets and no leaked contact data
**Depends on**: Phase 2
**Requirements**: IMPORT-02, IMPORT-03, IMPORT-04, IMPORT-05
**Success Criteria** (what must be TRUE):
  1. Page `Key: value` headers and `*_all.csv` metadata merge into single records, despite BOMs, NFC/NFD names, hash suffixes and URL-encoded paths
  2. Every asset referenced in imported content resolves under `public/notion/`, and unresolved links fail the import
  3. `Untitled`/`Project Title` placeholders and orphan CSVs are dropped and listed in the import report
  4. Intro, skills, certifications and work experience are extracted from the root page where present
  5. Only allowlisted contact details appear in output, the phone number is absent by default, and a check fails if it appears
**Plans**: 3/3 plans complete
Plans:
- [x] 03-01-PLAN.md — CSV parser, merge into project frontmatter by normalized title, schema extension
- [x] 03-02-PLAN.md — Asset/link integrity (fail on unresolved), placeholder/orphan drops, deterministic import report
- [x] 03-03-PLAN.md — Profile page from intro, contact allowlist, PII test, strict idempotency gate

### Phase 4: EN vertical slice
**Goal**: Visitors can read the full portfolio in English, generated from the import
**Depends on**: Phase 3
**Requirements**: SECT-01, SECT-02, SECT-03, SECT-04, SECT-05, SECT-06
**Success Criteria** (what must be TRUE):
  1. `pnpm import:notion && pnpm dev` shows a home page with intro and contact, and skills
  2. A work experience timeline is visible
  3. Company projects and personal projects/articles each have a list and detail pages with working images
  4. Certifications are listed
  5. A second import run produces no diff in `content/`
**Plans**: 5/5 plans complete
Plans:
- [x] 04-01-PLAN.md — Importer: split experience into per-role entries, role schema fields, drop external images, regenerate (wave 1)
- [x] 04-02-PLAN.md — Routes/collections: /works and /writing lists + detail pages, remove /imported (wave 2)
- [x] 04-03-PLAN.md — Experience timeline page, certifications/education on About (wave 3)
- [x] 04-04-PLAN.md — Home: intro + contact, skills, experience teaser, featured projects (wave 4)
- [x] 04-05-PLAN.md — Canvas sample removal + final verification gate (wave 5)
**UI hint**: yes

### Phase 5: i18n
**Goal**: German routes work with correct fallback behaviour, ready for DE text to be added later
**Depends on**: Phase 4
**Requirements**: I18N-01, I18N-02, I18N-03
**Success Criteria** (what must be TRUE):
  1. Every `/de` page renders, using EN content where no DE text exists, and a fallback report lists those pages
  2. A language switcher moves between equivalent pages, and `hreflang` tags are present
  3. Fallback DE pages carry `noindex`
  4. A hand-edited DE override file replaces fields of the EN record and survives a re-import
**Plans**: 4/4 plans complete
Plans:
- [x] 05-01-PLAN.md — Importer: DE override merge over EN records + deterministic fallback report (wave 1)
- [x] 05-02-PLAN.md — Runtime: merge-by-id fallback in useImported + sourceLocale/noindex wiring (wave 2)
- [x] 05-03-PLAN.md — hreflang en/de/x-default via layout locale head + switcher equivalence (wave 3)
- [x] 05-04-PLAN.md — Phase 5 verification gate script (wave 4)
**UI hint**: yes

### Phase 5.1: Design polish & Playwright E2E *(INSERTED)*
**Goal**: Resolve the Phase 4 UI audit blockers (page containers, hero image fallback, detail typography, raw URL/checklist cleanup, 404 page, nav/SEO/heading hierarchy) and establish a repeatable Playwright browser E2E test suite against the generated static site
**Depends on**: Phase 5
**Requirements**: UI-POLISH, E2E-01
**Success Criteria** (what must be TRUE):
  1. `/works`, `/writing`, and all project/writing detail pages render inside the shared `max-w-4xl` page container with styled prose and readable external link labels (no horizontal overflow on mobile 375px)
  2. Home hero renders cleanly with zero broken `<img>` elements (`naturalWidth > 0` across all pages), and the experience teaser shows scannable compact cards rather than duplicating `/experience` verbatim
  3. 404 page renders high-contrast visible action buttons redirecting to the active locale root; navbar items are localized with visible labels on desktop; `<title>` and absolute `hreflang` URLs (`i18n.baseUrl`) are consistent without build warnings
  4. `pnpm test:e2e` runs Playwright against the generated static output covering EN/DE navigation, language switcher slug preservation, zero broken images/console errors, no mobile horizontal overflow, 404 recovery, and contact form UX
**Plans**: 2/2 plans complete
Plans:
- [x] 05.1-01-PLAN.md — Design polish: containers, hero avatar fallback, detail prose & link cleanup, 404, SEO/nav/typography
- [x] 05.1-02-PLAN.md — Playwright E2E test suite against generated static output + full verification
**UI hint**: yes

### Phase 6: CV, legal, publish gate
**Goal**: The site is safe and legally ready to publish, with a printable CV in each language
**Depends on**: Phase 5
**Requirements**: CV-01, CV-02, LEGAL-01, LEGAL-02
**Success Criteria** (what must be TRUE):
  1. `/cv` and `/de/cv` print cleanly to a CV layout
  2. A downloadable PDF CV is hosted for each language
  3. Impressum and Datenschutz pages are reachable from the footer in both languages
  4. A publish gate checklist records the PII review, client/logo clearance and the `notion-export/` tracking decision, all signed off
**Plans**: 4/4 plans complete
Plans:
- [x] 06-01-PLAN.md — Bilingual print-friendly CV (`/en/cv`, `/de/cv`, `/cv` redirect, `@media print` A4, CV nav) (wave 1)
- [x] 06-02-PLAN.md — Reproducible Playwright PDF CV generator (`pnpm generate:cv`), hosted EN/DE PDFs, download CTAs (wave 2)
- [x] 06-03-PLAN.md — Bilingual Impressum (§ 5 DDG) & Datenschutz (DSGVO) with `[OWNER TODO: ...]` placeholders + footer links (wave 3)
- [x] 06-04-PLAN.md — Publish gate checklist, `scripts/check-phase6.sh`, and Playwright E2E `tests/e2e/phase6.spec.ts` (wave 4)
**UI hint**: yes

### Phase 7: AI Portfolio Assistant & `/llms.txt`
**Goal**: Provide a grounded, interactive "Ask AI about Markus's portfolio/CV" Q&A assistant backed strictly by imported portfolio records, plus static `/llms.txt` and `/llms-full.txt` machine-readable profile endpoints for AI agents and recruiters
**Depends on**: Phase 6
**Requirements**: AI-01, AI-02, AI-03, AI-04
**Success Criteria** (what must be TRUE):
  1. `/llms.txt` and `/llms-full.txt` are generated deterministically from imported Notion collections with zero non-allowlisted PII and valid links
  2. Interactive portfolio Q&A assistant answers recruiter/visitor questions in EN and DE grounded strictly in Markus Wagner's imported portfolio/CV records with citations and graceful out-of-scope refusal
  3. Server endpoint enforces input validation, rate limiting, PII/prompt-injection guardrails, and degrades cleanly when API key is unset (matching Resend contact-form pattern)
  4. Automated eval suite (code-based grounding/PII/citation checks + LLM-judge faithfulness rubric over reference dataset) passes CI thresholds
**Plans**: 1/1 complete
Plans:
- [x] 07-01-PLAN.md — Deterministic /llms.txt & /llms-full.txt generation + assistant endpoint skeleton + guardrails + client UI + eval suite
**UI hint**: yes

### Phase 8: Motion & Design Polish
**Goal**: Add purposeful motion and a cohesive design pass so the portfolio feels alive and refined without hurting performance, accessibility or the static build
**Depends on**: Phase 7
**Requirements**: ANIM-01, ANIM-02, ANIM-03, ANIM-04
**Success Criteria** (what must be TRUE):
  1. Below-the-fold content reveals on scroll with a short, subtle animation; `prefers-reduced-motion` disables it and the page remains fully readable
  2. Interactive controls (nav, buttons, cards, links) have clear hover/focus/active states with visible focus rings and no layout shift from animation
  3. A design pass unifies typography, spacing, color and components across EN/DE routes, hero, lists and detail pages; `pnpm test:e2e`, `pnpm lint` and `pnpm typecheck` stay green
  4. A loading mask covers assistant responses and route transitions in the existing visual language, with reduced-motion/accessibility handling
**Plans**: 3
Plans:
- [x] 08-01-PLAN.md — Tracer: v-reveal directive, motion.css, one section, reduced-motion/no-js e2e projects
- [x] 08-02-PLAN.md — Accessible interactive states: focus rings, keyboard behaviour, motion guards, i18n keys
- [x] 08-03-PLAN.md — Design tokens and loading masks plus section-level reveal applications
**UI hint**: yes

### Phase 9: Discovery Tour
**Goal**: Guide first-time and returning visitors through the portfolio's key controls and sections with an accessible, bilingual (EN/DE) discovery tour built on Nuxt UI v4 primitives, triggered via a non-blocking first-visit toast invite plus an always-available subtle replay button
**Depends on**: Phase 8
**Requirements**: TOUR-01, TOUR-02, TOUR-03, TOUR-04
**Success Criteria** (what must be TRUE):
  1. On a visitor's first visit (when no prior tour dismissal/completion is stored in `localStorage`), a non-blocking Nuxt UI toast invites them to start the discovery tour with Start and Dismiss actions, and never re-prompts once started or dismissed
  2. A subtle, accessible trigger button lets any visitor start or replay the discovery tour at any time on desktop and mobile, and stays hidden in `@media print` and unobtrusive alongside existing chrome controls
  3. Stepping through the tour highlights real, mounted UI controls/sections (skipping targets hidden by feature flags such as `assistant-beta` or missing on the current route) with Nuxt UI popover/card chrome, step progress, Next/Back/Skip/Done controls, keyboard navigation (Esc/Arrows), and full EN/DE i18n copy
  4. The tour respects `prefers-reduced-motion`, degrades safely with JavaScript disabled (no broken markup or stuck overlays), causes zero layout shift or console errors, and is covered by unit + Playwright E2E tests
**Plans**: 4/4 plans executed
Plans:
**Wave 1**
- [x] 09-01-PLAN.md — Feature flag (`discovery-tour` default `false`), pure tour engine, EN/DE i18n namespace & Vitest unit suite (wave 1)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 09-02-PLAN.md — Tracer: shared tour composable, ClientOnly spotlight overlay & bottom-left mobile/print-safe toaster shell (wave 2)

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 09-03-PLAN.md — Flag-gated replay trigger (`TourTrigger`), reactive zero-step empty notice & full keyboard, focus-trap/restore, `<UKbd>`, `ResizeObserver`/AOS settle, live locale sync, reduced-motion & print hardening (wave 3)

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 09-04-PLAN.md — Playwright flag helpers, `reduced-motion`/`no-js` config, 4-profile flag-off/flag-on E2E suite & full zero-regression CI gate (wave 4)
**UI hint**: yes

### Phase 10: Design Refresh & Content
**Goal**: Raise the visual quality of every existing surface (home/hero, section lists, detail pages, CV/print, navigation/footer/command palette) based on the latest UI reviews, adjust content via the Notion source and i18n overrides, and add new designs: new homepage sections, alternative visual variants/themes and richer components
**Depends on**: Phase 9
**Requirements**: DSGN-01, DSGN-02, DSGN-03, DSGN-04
**Success Criteria** (what must be TRUE):
  1. Open findings from the latest UI reviews (04/08/09-UI-REVIEW.md) are resolved across home/hero, section lists, detail pages, CV/print and navigation/footer/command palette in EN and DE
  2. Content is adjusted through the Notion export (re-imported) and i18n override files, never hand-edited generated content; importer and PII allowlist checks stay green
  3. New homepage sections (e.g. stats, timeline, testimonials), alternative visual variants/themes and richer components (cards, galleries, case-study layouts) render from imported data with EN/DE parity
  4. Motion/reduced-motion, accessibility, print, static build, `pnpm test:e2e`, `pnpm lint` and `pnpm typecheck` stay green with no layout shift
**Plans**: 2/4 plans executed

Plans:
- [x] 10-01-PLAN.md — Tracer: build fix (`useContentSearchIndex` async) + neo variant theme end-to-end (DSGN-04) (wave 1)
- [x] 10-02-PLAN.md — Chrome↔navbar collision at 768px /de + mobile toast↔dialog overlap on tour Start (DSGN-01) (wave 1)
- [ ] 10-03-PLAN.md — Typography/spacing deviations (gap-3, toast title, tooltip, button scales) + command palette visual redesign (DSGN-01) (wave 2)
- [ ] 10-04-PLAN.md — Notion re-import + EN/DE content adjustment + PII re-review (DSGN-02; DSGN-03 deferred) (wave 2)
**UI hint**: yes

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. De-template | 4/4 | Complete    | 2026-12-06 |
| 2. Model + importer skeleton | 3/3 | Complete    | 2026-12-06 |
| 3. Parsing, assets, PII | 3/3 | Complete    | 2026-12-06 |
| 4. EN vertical slice | 5/5 | Complete    | 2026-12-07 |
| 5. i18n | 4/4 | Complete    | 2026-12-14 |
| 5.1. Design polish & Playwright E2E | 2/2 | Complete    | 2026-12-14 |
| 6. CV, legal, publish gate | 4/4 | Complete    | 2026-12-14 |
| 7. AI Portfolio Assistant & /llms.txt | 1/1 | Complete    | 2026-12-18 |
| 8. Motion & Design Polish | 3/3 | Complete | 2026-12-18 |
| 9. Discovery Tour | 4/4 | In Progress | — |
| 10. Design Refresh & Content | 2/4 | In Progress | — |
| 11. Key Client Logos, Live Sets & Per-Element Skeletons | 6/9 | Blocked | - |
| 12. Posts & Real-Time Comments | 7/7 | In Progress | - |

### Phase 11: Key Client Logos, Live Sets & Per-Element Skeletons
**Goal**: Extract and render the 8 Key Client logos (`# Key Clients: Our Success Stories`) and Live Sets / My Sound (SoundCloud playlist + Mixcloud player) deterministically from `notion-export/` via `importer/` with GDPR-safe click-to-load embeds and EN/DE parity, and replace the fixed full-screen route skeleton overlay (`data-route-mask`) with contextual per-element `USkeleton` loaders matching each rendered surface
**Depends on**: Phase 10
**Requirements**: CLNT-01, SOUND-01, SKEL-01
**Success Criteria** (what must be TRUE):
  1. `pnpm import:notion` deterministically extracts all 8 Key Client logos and the SoundCloud + Mixcloud embeds from `notion-export/` into `public/notion/` and structured imported content, passing idempotency and PII checks with zero diff on re-run
  2. All 8 Key Client logos render cleanly in a responsive, accessible, print-safe grid across dark, light, and neo themes with EN/DE copy
  3. SoundCloud playlist and Mixcloud live set render via privacy/GDPR-safe click-to-load facades (`<iframe>` mounted only after user click) with external fallback links and EN/DE disclosure copy (zero third-party requests on initial load)
  4. The fixed full-screen `[data-route-mask]` skeleton overlay is replaced with contextual per-element `<USkeleton>` loaders matching rendered geometry, preserving zero CLS, `prefers-reduced-motion`, print hiding, accessibility, and green Vitest, Playwright, lint, typecheck, and static generate checks
**Plans**: 6/9 plans executed

Plans:
**Wave 1**
- [x] 11-01-PLAN.md — Tracer: Zod schema extension, pure audio embed allowlist, fail-closed importer extraction & asset pruning (wave 1)
- [x] 11-02-PLAN.md — EN/DE i18n copywriting for Key Clients, Live Sets, section loading & Datenschutz (wave 1)
- [ ] 11-07-PLAN.md — Eight-logo inventory, fail-closed Phase 6 gate, and owner/legal checkpoints (wave 1; blocked at Task 2)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 11-03-PLAN.md — HomeKeyClients & HomeLiveSets components wired into Home.vue (wave 2)
- [x] 11-04-PLAN.md — Remove `[data-route-mask]` overlay & add inline skeletons to HomeIntro/HomeSkills/HomeProjects (wave 2)
- [x] 11-05-PLAN.md — Inline skeletons for ImportedList, ExperienceTimeline, ProjectDetail, cv.vue, About & Certifications (wave 2)
- [ ] 11-08-PLAN.md — Title-less audio metadata and provider fallback verification (wave 2; depends on 11-07)
- [ ] 11-09-PLAN.md — Read-only requirements/clearance tracer and owner/legal checkpoint (wave 2; depends on 11-07)

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 11-06-PLAN.md — Unit/importer tests, Playwright E2E migration & Phase 11 verification gate (wave 3)

**Cross-cutting constraints:** <!-- gsd:generated -->
- Client logo plates reserve h-24 geometry before lazy images decode so CLS remains 0
- All 8 Key Client <img> elements load with naturalWidth > 0 across EN and DE routes
- German disclosure and button labels fit inside the 180px mobile Mixcloud facade without clipping or overlapping controls
- Embed card falls back cleanly to provider display name when optional title is omitted
- With JavaScript disabled, no iframe or stuck skeleton renders and external links remain usable
- Every skeleton uses as='span' role='presentation' aria-hidden='true' bg-accented animate-pulse motion-reduce:animate-none print:hidden inside a container with aria-busy='true' and polite sr-only t('global.section_loading') text (reduced-motion, print, loading coverage, SKEL-01, D-05)
- Per-element skeleton widths are fluid (w-full, fractional w-3/4, max-w-xl) matching owning containers with zero horizontal overflow at 375px mobile (overflow coverage)

**UI hint**: yes

### Phase 12: Posts & Real-Time Comments
**Goal**: Add a bilingual Posts section backed by Nuxt Content (`content/{en,de}/posts/`) and a real-time Comments section compatible with Vercel Serverless (persistent store + SSE/realtime updates, degrading gracefully on static GitHub Pages builds) with input validation, anti-spam guardrails, and EN/DE parity
**Depends on**: Phase 11
**Requirements**: POST-01, COMM-01, COMM-02
**Success Criteria** (what must be TRUE):
  1. Bilingual Posts list and detail routes render from `content/{en,de}/posts/` with tags, SEO/`hreflang`, and EN/DE fallback parity (`noindex, follow` on fallback DE pages)
  2. Real-time Comments work end-to-end on Vercel Serverless (persistent store + SSE or managed realtime) and degrade gracefully to a clear unavailable/read-only state on static GitHub Pages builds with zero console errors
  3. Comment endpoints and forms enforce Zod validation, XSS-safe plain-text rendering, server-side rate limiting, anti-spam controls, and automated unit + E2E test coverage
**Plans**: 7/7 plans executed planned across 5 waves

Plans:
**Wave 1**
- [x] 12-01-PLAN.md — Tracer: shared Zod v4 schemas, posts_en/posts_de collections, seed EN/DE posts, usePosts, search, FolioMeta, PostList, /posts routes, @upstash/redis (gated by T-12-SC), nuxt.config.ts hooks, .env.example
- [x] 12-02-PLAN.md — EN/DE i18n copy for Posts, Comments, Auth0, navigation, legal disclosures; messages.ts registration

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 12-03-PLAN.md — Auth0 OIDC PKCE handlers + useAuth composable gated by authEnabled
- [x] 12-04-PLAN.md — Site-wide PageBreadcrumb, Posts Navbar/Footer/Home links, datenschutz legal section

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 12-05-PLAN.md — Upstash Redis store, atomic Lua dual rate limiter, moderation, conditional server/comments/* SSE handlers

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 12-06-PLAN.md — Client Comments (useComments, AuthBar, Item, Form, Section), wire breadcrumb + comments into posts/[slug].vue

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 12-07-PLAN.md — Vitest unit/server tests, Playwright E2E phase12.spec.ts, full CI/build/GitHub Pages gate
**UI hint**: yes
