# Phase 11: Key Client Logos, Live Sets & Per-Element Skeletons - Context

**Gathered:** 2026-12-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 11 extracts and renders the 8 Key Client logos (`# Key Clients: Our Success Stories`) and the Live Sets / My Sound section (`### My Sound`: SoundCloud playlist + Mixcloud player) deterministically from `notion-export/` via `importer/`, and replaces the fixed full-screen route skeleton overlay (`[data-route-mask]` in `app/app.vue`) with contextual per-element `<USkeleton>` loaders matching each section/component being rendered — with EN/DE parity, GDPR/DSGVO-safe click-to-load embeds, theme compatibility, reduced-motion, print safety, and zero layout shift. Depends on Phase 10.

Posts + Real-Time Comments are intentionally split into Phase 12 (`12-CONTEXT.md`).

</domain>

<decisions>
## Implementation Decisions

### Key Client Logos (CLNT-01)
- **D-01:** Extract all 8 Key Client logos (`ritter-sport.webp`, `zermatt.jpeg`, `daimler.jpeg`, `porsche.webp`, `landeshauptstadt_stuttgart_logo.jpeg`, `kornwestheim.jpg`, `kaercher.webp`, `dnb.webp`) from `# Key Clients: Our Success Stories` in `notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md` via `importer/`, copying verified assets into `public/notion/` and writing structured imported data (no hand-copied assets or hardcoded client arrays in Vue). — **Reversibility: reversible**
- **D-02:** Render a responsive, theme-aware Key Clients logo section (legible on dark, light, and neo themes via subtle light surface plates or adaptive framing, `prefers-reduced-motion` safe, accessible alt text, print-safe) with EN/DE i18n copy. — **Reversibility: reversible**

### Live Sets / My Sound (SOUND-01)
- **D-03:** Extract the Live Sets / My Sound embeds under `### My Sound` in `notion-export/` (SoundCloud playlist `1631144494` and Mixcloud `diox_dj`) deterministically in `importer/` into structured imported data (validated embed allowlist: `w.soundcloud.com`, `player-widget.mixcloud.com`). — **Reversibility: reversible**
- **D-04:** Render Live Sets / My Sound using privacy/GDPR-safe click-to-load facades (`<iframe>` loads ONLY after explicit user click, with a direct external link fallback and EN/DE disclosure copy so initial page loads make zero third-party requests and stay DSGVO-compliant with `datenschutz.vue`). — **Reversibility: reversible**

### Per-Element Skeleton Loaders (SKEL-01)
- **D-05:** Remove the fixed full-screen route skeleton overlay (`[data-route-mask]` in `app/app.vue` and its global overlay trigger) and replace it with contextual per-element `<USkeleton>` loaders rendered inline inside each async/loading section or element so loading states match the exact geometry of the elements being rendered with zero CLS, `prefers-reduced-motion`, `print:hidden`, and accessible `aria-busy` / polite status text. — **Reversibility: costly**

### Engineering & Verification Guardrails
- **D-06:** Keep `schemas/content-frontmatter.ts`, `content.config.ts`, `importer/`, and `pnpm check:idempotent` deterministic and offline; preserve 100% EN/DE i18n key parity, PII allowlist compliance (phone off by default), and zero new npm packages. — **Reversibility: reversible**
- **D-07:** Update unit/importer tests (`tests/importer/`, `tests/unit/`) and Playwright E2E specs (`tests/e2e/motion.spec.ts` updated from `[data-route-mask]` to per-element skeletons + new specs for client logos and click-to-load live sets) across desktop, mobile, reduced-motion, and no-js. — **Reversibility: reversible**

### the agent's Discretion
- Exact layout/placement of the Key Clients logo grid and Live Sets / My Sound section on home and/or dedicated section components (respecting the existing `portfolio-shell`, spacing scale `{4,8,16,24,32,48,64}`, and Nuxt UI v4 primitives)
- Exact frontmatter/data structure inside the shared schema (`schemas/content-frontmatter.ts`) for extracted client logos and audio embeds, keeping backward compatibility with sparse records
- Exact per-element skeleton shapes and dimensions matching each component (`HomeIntro`, `HomeSkills`, `HomeProjects`, `ImportedList`, `Timeline`, `Detail`, `cv.vue`)
- Exact EN/DE i18n key names and copywriting text (100% parity)
- Exact visual treatment of client logo plates across all 8 portfolio themes (`dracula`, `neo`, `light`, `dark`, and the Catppuccin themes)

### Folded Todos
None.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap & Requirements
- `.planning/ROADMAP.md` Phase 11 — goal, dependencies, success criteria (`CLNT-01`, `SOUND-01`, `SKEL-01`)
- `.planning/REQUIREMENTS.md` `CLNT-01`, `SOUND-01`, `SKEL-01`
- `.planning/phases/12-posts-real-time-comments/12-CONTEXT.md` — Posts + Comments explicitly split to Phase 12

### Notion Source (Single Source of Truth)
- `notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md` — lines 432–449 (`# Key Clients: Our Success Stories`, 8 logo images) and lines 484–489 (`### My Sound`, SoundCloud playlist + Mixcloud embeds)
- `notion-export/Markus Wagner’s Portfolio/` — source image files for all 8 client logos (`ritter-sport.webp`, `zermatt.jpeg`, `daimler.jpeg`, `porsche.webp`, `landeshauptstadt_stuttgart_logo.jpeg`, `kornwestheim.jpg`, `kaercher.webp`, `dnb.webp`)

### Prior Phase Context & UI Contracts
- `.planning/phases/10-design-refresh-content/10-UI-SPEC.md` — locked Nuxt UI v4 spacing/typography/color/copywriting contracts
- `.planning/phases/10-design-refresh-content/10-CONTEXT.md` — theme variants (`neo`/`light`/`dark`) and Notion-first rule
- `.planning/phases/08-motion-design-polish/08-CONTEXT.md` — motion, reduced-motion, focus rings, and loading mask baseline
- `.planning/phases/06-cv-legal-publish-gate/06-CONTEXT.md` — DSGVO/Datenschutz constraints & client/logo clearance note

### Codebase Files
- `schemas/content-frontmatter.ts` — shared Zod schema module
- `content.config.ts` — per-locale collection definitions
- `importer/` — offline Notion ETL (`run.ts`, parsers, asset copying, idempotency)
- `app/app.vue` — current fixed `[data-route-mask]` skeleton overlay to remove/replace
- `app/plugins/` — route loading state management plugin
- `app/components/home/` — home page sections (`Intro`, `Skills`, `Projects`, etc.)
- `app/components/project/ImportedList.vue` — filterable project/writing list
- `app/components/experience/Timeline.vue` — experience timeline
- `app/components/project/Detail.vue` — project/writing detail view
- `app/pages/cv.vue`, `app/pages/datenschutz.vue` — CV and privacy notice
- `i18n/locales/en/`, `i18n/locales/de/` — locale dictionaries
- `tests/e2e/motion.spec.ts` — existing route mask assertions to migrate

</canonical_refs>
