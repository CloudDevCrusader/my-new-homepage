# Phase 11: Key Client Logos, Live Sets & Per-Element Skeletons - Context

**Gathered:** 2026-12-28
**Status:** Ready for replanning — owner/legal clearance pending

<domain>
## Phase Boundary

Phase 11 extracts and renders the 8 Key Client logos (`# Key Clients: Our Success Stories`) and the Live Sets / My Sound section (`### My Sound`: SoundCloud playlist + Mixcloud player) deterministically from `notion-export/` via `importer/`, and replaces the fixed full-screen route skeleton overlay (`[data-route-mask]` in `app/app.vue`) with contextual per-element `<USkeleton>` loaders matching each section/component being rendered — with EN/DE parity, GDPR/DSGVO-safe click-to-load embeds, theme compatibility, reduced-motion, print safety, and zero layout shift.

The Key Clients UI is hidden behind a dedicated feature flag that defaults to off. The flag controls rendering only; deterministic import and asset copying remain unchanged. Posts + Real-Time Comments remain intentionally split into Phase 12.

</domain>

<decisions>
## Implementation Decisions

### Key Client Logos (CLNT-01)
- **D-01:** Extract all 8 Key Client logos (`ritter-sport.webp`, `zermatt.jpeg`, `daimler.jpeg`, `porsche.webp`, `landeshauptstadt_stuttgart_logo.jpeg`, `kornwestheim.jpg`, `kaercher.webp`, `dnb.webp`) from `# Key Clients: Our Success Stories` in `notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md` via `importer/`, copying verified assets into `public/notion/` and writing structured imported data (no hand-copied assets or hardcoded client arrays in Vue). — **Reversibility: reversible** — the importer contract is local and can be changed without a runtime migration.
- **D-02:** When the Key Clients feature flag is enabled, render a responsive, theme-aware Key Clients logo section with EN/DE informational copy, accessible alt text, print-safe layout, and zero layout shift. — **Reversibility: reversible** — rendering and copy changes are local to the section and locale dictionaries.
- **D-08:** Add a dedicated Key Clients feature flag defaulting to **off** so the section is hidden initially, following the existing feature-flag pattern. — **Reversibility: reversible** — the flag and its default can be changed locally without a data migration.
- **D-09:** The flag controls **rendering only**. The importer continues to extract all eight logos and copy their assets into `public/notion/`; it does not skip extraction or prune assets while the flag is off. — **Reversibility: reversible** — importer behavior remains unchanged and the rendering gate can be removed independently.
- **D-10 [informational]:** Owner/legal clearance for public display remains a prerequisite before enabling the Key Clients section or production launch. A hidden UI does not remove imported profile data or public assets, and hiding is not permission. No client filtering, asset pruning, or anonymized inventory is an implementation branch. — **Process/legal gate; human decision required.**

### Key Clients Copy

- **D-11:** When the Key Clients flag is eventually enabled, use **informational framing** rather than promotional advertising claims; exact EN/DE wording remains to be written with full key parity. — **Reversibility: reversible** — locale copy can be revised without changing the importer or content model.

### Live Sets / My Sound (SOUND-01)

- **D-03:** Extract the Live Sets / My Sound embeds under `### My Sound` in `notion-export/` (SoundCloud playlist `1631144494` and Mixcloud `diox_dj`) deterministically in `importer/` into structured imported data (validated embed allowlist: `w.soundcloud.com`, `player-widget.mixcloud.com`). — **Reversibility: reversible** — embed parsing and allowlist changes are local to the importer.
- **D-04:** Render Live Sets / My Sound using privacy/GDPR-safe click-to-load facades (`<iframe>` loads ONLY after explicit user click, with a direct external link fallback and EN/DE disclosure copy so initial page loads make zero third-party requests and stay DSGVO-compliant with `datenschutz.vue`). — **Reversibility: reversible** — facade and disclosure changes are local to the audio components and locale dictionaries.

### Per-Element Skeleton Loaders (SKEL-01)

- **D-05:** Remove the fixed full-screen route skeleton overlay (`[data-route-mask]` in `app/app.vue` and its global overlay trigger) and replace it with contextual per-element `<USkeleton>` loaders rendered inline inside each async/loading section or element so loading states match the exact geometry of the elements being rendered with zero CLS, `prefers-reduced-motion`, `print:hidden`, and accessible `aria-busy` / polite status text. Transition, announcement, focus, and print behavior is refined by D-12 through D-19. — **Reversibility: costly** — undoing the overlay removal touches app shell, pages, and many section components.
- **D-12:** During slow client-side navigation, **keep the outgoing page visible** until the new page is ready; do not immediately replace loaded outgoing content with skeletons. — **Reversibility: costly** — undoing this behavior affects app-shell navigation and multiple section loading branches.
- **D-13:** Announce route loading **once at route level** with a polite status. Do not emit duplicate polite announcements from every route-driven section skeleton; independent local loading states may retain their own status text. This supersedes the per-section route-loading announcements in `11-UI-SPEC.md`. — **Reversibility: reversible** — announcement placement is local to the app shell and loading wrappers.
- **D-14:** After clicking **Load player**, move keyboard focus to the **Unload player** button. — **Reversibility: reversible** — focus management is local to the audio card.
- **D-15:** After clicking **Unload player**, keep the **browser-default focus behavior**; this is an intentional asymmetric choice and should not be silently changed to match D-14. — **Reversibility: reversible** — the behavior is local to the audio card.
- **D-16:** Load all eight client logos with **eager loading** so immediate printing includes every image; this trades earlier initial network fetches for reliable print output. — **Reversibility: reversible** — the image loading attribute is local to the logo grid.
- **D-17:** When printing during a loading transition, **force real page content to remain visible in print** whenever it exists; skeletons remain print-hidden. This prevents blank or incomplete printed output. — **Reversibility: costly** — print visibility rules span the app shell, pages, and multiple section components.
- **D-18:** While a clicked audio iframe is loading, keep it **hidden or transparent** so the inline skeleton remains visible. — **Reversibility: reversible** — iframe visibility is local to the audio card state.
- **D-19:** When a clicked audio player fails to load, transition the loading slot to an **inline error state with an external provider fallback** instead of leaving an endless skeleton or automatic retry loop. — **Reversibility: reversible** — error-state handling is local to the audio card.

### Engineering & Verification Guardrails

- **D-06:** Keep `schemas/content-frontmatter.ts`, `content.config.ts`, `importer/`, and `pnpm check:idempotent` deterministic and offline; preserve 100% EN/DE i18n key parity, PII allowlist compliance (phone off by default), and zero new npm packages. — **Reversibility: reversible** — these constraints preserve existing offline tooling and dependencies.
- **D-07:** Update unit/importer tests (`tests/importer/`, `tests/unit/`) and Playwright E2E specs (`tests/e2e/motion.spec.ts` updated from `[data-route-mask]` to per-element skeletons + new specs for client logos and click-to-load live sets) across desktop, mobile, reduced-motion, and no-js. Include coverage for the new flag, navigation, focus, print, and error-fallback decisions. — **Reversibility: reversible** — tests are additive and do not change runtime contracts.

### Claude's Discretion

- Exact feature-flag key and wiring, following the existing `discovery-tour` / `assistant-beta` pattern.
- Exact EN/DE informational copy and i18n key names for the Key Clients section.
- Exact shared schema shape for extracted client and audio data, keeping backward compatibility with sparse records.
- Technical mechanics for focus restoration, load timers, print CSS, and iframe visibility, subject to D-12 through D-19.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, Requirements & State
- `.planning/ROADMAP.md` Phase 11 — goal, dependencies, success criteria (`CLNT-01`, `SOUND-01`, `SKEL-01`)
- `.planning/REQUIREMENTS.md` `CLNT-01`, `SOUND-01`, `SKEL-01`
- `.planning/PROJECT.md` — project constraints and source-of-truth model
- `.planning/STATE.md` — current blocked state and owner/legal checkpoint
- `.planning/phases/12-posts-real-time-comments/12-CONTEXT.md` — Posts + Comments explicitly split to Phase 12

### Phase 11 Artifacts
- `.planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-CONTEXT.md` — updated decisions from this discussion
- `.planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-UI-SPEC.md` — locked UI geometry, embed slots, copy contract, and skeleton baseline; read together with D-12 through D-19 refinements
- `.planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-UAT.md` — G-11-2 and G-11-4 open issues
- `.planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-REVIEW.md` — WR-01 through WR-08 and informational findings
- `.planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-07-PLAN.md` — fail-closed clearance gate and owner checkpoint
- `.planning/debug/owner-logo-display-clearance.md` — root cause and human-only legal decision
- `.planning/phases/06-cv-legal-publish-gate/PUBLISH-CHECKLIST.md` — Phase 6 owner/legal sign-off scope

### Prior Phase Context
- `.planning/phases/10-design-refresh-content/10-CONTEXT.md` — theme and Notion-first decisions
- `.planning/phases/09-discovery-tour/09-CONTEXT.md` — feature-flag pattern and accessibility baseline
- `.planning/phases/04-en-vertical-slice/04-CONTEXT.md` — home section and imported-content conventions

### Notion Source
- `notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md` — source sections for Key Clients and My Sound
- `notion-export/Markus Wagner’s Portfolio/` — source logo assets

### Codebase Files
- `schemas/content-frontmatter.ts` — shared Zod schema
- `content.config.ts` — per-locale collection definitions
- `importer/` — offline Notion ETL and asset copying
- `importer/client-clearance.json` — eight-logo clearance inventory
- `scripts/check-phase6.sh` — fail-closed publish gate
- `scripts/check-client-logo-clearance.mjs` — per-logo clearance validator
- `app/app.vue` — route mask removal, route announcement, and print behavior
- `app/plugins/` — route loading state management
- `app/components/home/` — Key Clients, Live Sets, and home section skeletons
- `app/components/home/KeyClients.vue` — logo grid and eager image loading
- `app/components/home/LiveSets.vue` — audio facade, iframe, focus, and error states
- `app/utils/audioEmbeds.ts` — audio URL validation and parsing
- `app/components/project/ImportedList.vue` — list skeletons
- `app/components/experience/Timeline.vue` — timeline skeletons
- `app/components/project/Detail.vue` — detail skeletons
- `app/pages/cv.vue` — CV skeletons and print behavior
- `app/pages/datenschutz.vue` — privacy notice
- `server/api/flags.get.ts` — feature-flag API
- `app/composables/useFeatureFlags.ts` — client feature-flag state
- `i18n/locales/en/` — English locale dictionaries
- `i18n/locales/de/` — German locale dictionaries
- `tests/e2e/motion.spec.ts` — existing route-mask assertions to migrate
- `tests/e2e/phase11.spec.ts` — Phase 11 E2E coverage

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Existing feature-flag API/composable pattern (`server/api/flags.get.ts`, `app/composables/useFeatureFlags.ts`) for the default-off Key Clients flag.
- Nuxt UI v4 `USkeleton`, `UButton`, and `UAlert` primitives for inline loading and error states.
- Deterministic offline importer and shared Zod schema for structured client/audio data.
- Existing route-loading plugin with `SHOW_DELAY_MS = 150` as a non-blocking navigation signal.

### Established Patterns
- Fail-closed importer validation, strict audio-host allowlists, EN/DE key parity, semantic Nuxt UI tokens, reduced-motion, print, and no-JS/static safety.
- Existing `discovery-tour` default-off flag pattern for hiding the Key Clients section without changing imported data.

### Integration Points
- `app/components/content/Home.vue` — home section composition and conditional Key Clients rendering.
- `app/app.vue` — single route-level announcement and print-safe outgoing-content behavior.
- `app/components/home/LiveSets.vue` — Load/Unload focus, iframe visibility, loading skeleton, and error fallback.
- `app/components/home/KeyClients.vue` — default-off section gate and eager logo images.
- `scripts/check-phase6.sh` — owner/legal clearance enforcement before launch.
- `tests/e2e/phase11.spec.ts` and `tests/e2e/motion.spec.ts` — verification of the new behavior.

</code_context>

<specifics>
## Specific Ideas

- The default-off Key Clients flag is intentional; hidden UI is not legal clearance.
- Focus behavior is intentionally asymmetric: Load moves focus to Unload; Unload keeps browser-default focus.
- Eager logo loading and forced real-content printing are deliberate print-reliability choices.
- Open review/UAT items not selected for discussion remain visible in `11-UAT.md` and `11-REVIEW.md`.

</specifics>

<deferred>
## Deferred Ideas

- Posts + Real-Time Comments remain in Phase 12.

### Open Follow-ups (not decided in this discussion)
- Audio title omission and localization semantics (`G-11-4`, `WR-04`, `IN-01`).
- Broader player-failure timeout/retry policy beyond the captured error-fallback decision (`WR-01`).
- Remaining technical code-review warnings not selected for discussion; see `11-REVIEW.md`.

</deferred>

---

*Phase: 11-Key Client Logos, Live Sets & Per-Element Skeletons*
*Context gathered: 2026-12-28*
