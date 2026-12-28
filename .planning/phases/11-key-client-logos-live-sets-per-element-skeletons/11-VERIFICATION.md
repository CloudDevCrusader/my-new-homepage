---
phase: 11-key-client-logos-live-sets-per-element-skeletons
verified: 2026-12-28T01:02:00Z
status: human_needed
score: 25/26 must-haves verified
covered_files:
  - .planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-01-PLAN.md
  - .planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-01-SUMMARY.md
  - .planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-02-PLAN.md
  - .planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-02-SUMMARY.md
  - .planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-03-PLAN.md
  - .planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-03-SUMMARY.md
  - .planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-04-PLAN.md
  - .planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-04-SUMMARY.md
  - .planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-05-PLAN.md
  - .planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-05-SUMMARY.md
  - .planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-06-PLAN.md
  - .planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-06-SUMMARY.md
  - app/app.vue
  - app/components/about/Certifications.vue
  - app/components/content/About.vue
  - app/components/content/Home.vue
  - app/components/experience/Timeline.vue
  - app/components/home/Intro.vue
  - app/components/home/KeyClients.vue
  - app/components/home/LiveSets.vue
  - app/components/home/Projects.vue
  - app/components/home/Skills.vue
  - app/components/project/Detail.vue
  - app/components/project/ImportedList.vue
  - app/pages/cv.vue
  - app/utils/audioEmbeds.ts
  - content/de/profile/profile.md
  - content/en/profile/profile.md
  - i18n/locales/de/global.json
  - i18n/locales/de/legal.json
  - i18n/locales/en/global.json
  - i18n/locales/en/legal.json
  - import-report.md
  - importer/profile.ts
  - importer/run.ts
  - playwright.config.ts
  - public/notion/daimler.jpeg
  - public/notion/dnb.webp
  - public/notion/kaercher.webp
  - public/notion/kornwestheim.jpg
  - public/notion/landeshauptstadt-stuttgart-logo.jpeg
  - public/notion/porsche.webp
  - public/notion/ritter-sport.webp
  - public/notion/zermatt.jpeg
  - schemas/content-frontmatter.ts
  - tests/e2e/motion.spec.ts
  - tests/e2e/phase11.spec.ts
  - tests/importer/profile.test.ts
  - tests/importer/schema.test.ts
  - tests/unit/audio-embeds.test.ts
covered_digest: "v4:sha256:02b30f449cfb9fd68c385e9d59c2ce776a8690a657bf6f496f1bcf76648b77a3"
behavior_unverified: 1
overrides_applied: 0
behavior_unverified_items:
  - truth: "Embed card falls back cleanly to provider display name when optional title is omitted (11-03 backstop)"
    test: "Render HomeLiveSets.vue with an audioEmbeds entry that omits `title` (or temporarily remove `title` from a profile record in a test fixture) and inspect the card header text."
    expected: "Card header displays `SoundCloud` or `Mixcloud` (from `audioProviderLabel(entry.provider)`) with no blank label or `undefined`."
    why_human: "Marked `verification: backstop` in 11-03-PLAN.md. `displayTitle()` in `app/components/home/LiveSets.vue:60-62` and optional schema/helper unit tests exist, but no automated test renders `HomeLiveSets.vue` with `title` omitted (generated EN/DE profile.md both emit explicit titles)."
human_verification:
  - test: "Visual legibility and aesthetic balance of all 8 Key Client logo plates across all 8 themes"
    expected: "All 8 logos (`Ritter Sport`, `Zermatt`, `Daimler`, `Porsche`, `Landeshauptstadt Stuttgart`, `Stadt Kornwestheim`, `Kärcher`, `Deutsche Nationalbibliothek`) appear crisp, centered, and balanced inside uniform white plates on `dracula`, `catppuccin-mocha`, `catppuccin-macchiato`, `catppuccin-frappe`, `catppuccin-latte`, `neo`, `light`, and `dark` across desktop and mobile."
    why_human: "Automated E2E verified computed `rgb(255, 255, 255)` plate background across 5 themes (`dracula`, `neo`, `light`, `dark`, `catppuccin-latte`). All 8 themes and subjective visual balance/contrast require human visual review (from `11-VALIDATION.md`)."
  - test: "Owner NDA / public display clearance for all 8 client logos"
    expected: "Site owner confirms legal permission to display all 8 client logos publicly before production launch (cross-reference Phase 6 `PUBLISH-CHECKLIST.md`)."
    why_human: "Legal and owner authorization cannot be verified programmatically (from `11-VALIDATION.md`)."
  - test: "Real third-party audio playback inside clicked SoundCloud and Mixcloud iframes"
    expected: "Click `Load SoundCloud player` and `Load Mixcloud player` on `/en` and `/de`: players render cleanly within their fixed slots, audio plays without console/sandbox errors (check `WR-07` `allow-popups-to-escape-sandbox`), and `Unload player` cleanly tears down the frame."
    why_human: "E2E intercepts external hosts with synthetic HTML to stay offline/deterministic; live third-party streaming, cookies/storage under `sandbox`, and region availability require manual testing (from `11-VALIDATION.md`). Also confirms `WR-01` real-world blocked-iframe behavior (currently no timeout fallback)."
  - test: "Omitted optional embed title DOM fallback (11-03 backstop)"
    expected: "When an `audioEmbeds` entry omits `title`, `HomeLiveSets.vue` header renders `SoundCloud` or `Mixcloud` with no blank label."
    why_human: "Code path exists in `app/components/home/LiveSets.vue:60-62` and unit/schema tests accept omitted `title`, but no automated component/E2E test mounts `HomeLiveSets.vue` with `title` omitted."
  - test: "Print immediately before scrolling & slow-navigation print/a11y check (from 11-REVIEW.md WR-05/WR-08)"
    expected: "Open `/en` fresh and invoke Print immediately without scrolling — confirm all 8 client logos render (check `WR-08` `loading='lazy'` behavior) and concise readable SoundCloud/Mixcloud links appear."
    why_human: "E2E scrolls logos into view before checking `naturalWidth > 0`, and checks print skeletons only when idle (not mid-navigation)."
---

# Phase 11: Key Client Logos, Live Sets & Per-Element Skeletons — Verification Report

**Phase Goal:** Extract and render the 8 Key Client logos (`# Key Clients: Our Success Stories`) and Live Sets / My Sound (SoundCloud playlist + Mixcloud player) deterministically from `notion-export/` via `importer/` with GDPR-safe click-to-load embeds and EN/DE parity, and replace the fixed full-screen route skeleton overlay (`data-route-mask`) with contextual per-element `USkeleton` loaders matching each rendered surface.
**Phase Requirements:** `CLNT-01`, `SOUND-01`, `SKEL-01`
**Verified:** 2026-12-28T01:02:00Z
**HEAD Verified:** `aa00e0f` (code baseline `85f605c`; `aa00e0f` added `11-REVIEW.md` only)
**Status:** `human_needed`
**Re-verification:** No — initial verification

## Verified Baseline (run on HEAD `85f605c`)

| Check | Command | Result |
| ----- | ------- | ------ |
| Unit & importer tests | `pnpm test` (Vitest) | **37/37 files, 276/276 passed** |
| Import idempotency | `pnpm check:idempotent` | **`integrity: ok`, `idempotent: ok`, `34 asset(s)`** |
| Typecheck | `pnpm typecheck` | **PASS** |
| Lint | `pnpm lint` | **PASS** |
| Static build | `pnpm generate` | **PASS (136 prerendered routes)** |
| Playwright E2E | `pnpm exec playwright test tests/e2e/portfolio.spec.ts tests/e2e/motion.spec.ts tests/e2e/phase11.spec.ts` | **133 passed, 53 skipped, 0 failed** |
| SSG skeleton-leak check (direct inspection) | Inspect `.output/public/{en,de}.html` | `en.html` (127,503 B): `mask=false`, `skel=false`, `clients=true`; `de.html` (127,711 B): `mask=false`, `skel=false`, `clients=true` |

## Goal Achievement

### Observable Truths (`11-01`..`11-06` consolidated + 5 `11-03` backstop statements)

| # | Truth | Plan | Status | Evidence |
| - | ----- | ---- | ------ | -------- |
| 1 | `schemas/content-frontmatter.ts` stays zod-only, keeps `CONTENT_TYPES` unchanged, and defines optional `clients[]` and `audioEmbeds[]` (with optional `title`) | 11-01 | ✓ VERIFIED | Direct read: sole `import { z } from 'zod'`, 6-item `CONTENT_TYPES` tuple intact, optional `clients` (lines 38–42) and `audioEmbeds` (lines 44–50); `tests/importer/schema.test.ts` asserts purity & shapes |
| 2 | `app/utils/audioEmbeds.ts` enforces strict HTTPS + exact hostname allowlist (`w.soundcloud.com`, `player-widget.mixcloud.com`), excludes `indify.co`, and rejects `http:`, `javascript:`, `data:`, `vbscript:`, `//`, and substring spoofs | 11-01 | ✓ VERIFIED | Direct read: `ALLOWED_AUDIO_EMBED_HOSTS` `ReadonlyMap` (lines 14–17), `startsWith('//')`, `url.protocol === 'https:'`; tested by `tests/unit/audio-embeds.test.ts`. *(Hardening note: `WR-02`)* |
| 3 | Importer deterministically extracts all 8 Key Client logos with proper-noun labels (no extensions), sanitizes `landeshauptstadt_stuttgart_logo.jpeg` → `/notion/landeshauptstadt-stuttgart-logo.jpeg`, retains all 8 past pruning, and propagates to DE profile | 11-01 | ✓ VERIFIED | Direct read: `importer/profile.ts:12-21,82-98`, `importer/run.ts:192-204`, `content/{en,de}/profile/profile.md:15-38`, all 8 files verified in `public/notion/`, `import-report.md` shows `34 asset(s)` & `integrity: ok` |
| 4 | Importer deterministically extracts SoundCloud playlist & Mixcloud embeds with non-numeric slug IDs (`soundcloud-playlist`, `mixcloud-diox-dj`) passing PII checks | 11-01 | ✓ VERIFIED | Direct read: `content/{en,de}/profile/profile.md:39-51` contain exact non-numeric IDs & zero `indify.co`; `tests/importer/pii.test.ts` passes in baseline. *(Hardening note: `WR-04`)* |
| 5 | `### My Sound` extraction fails closed on non-HTTPS, dangerous schemes, protocol-relative `//`, and disallowed hosts | 11-01 | ✓ VERIFIED | Direct read: `importer/profile.ts:100-143` extracts markdown link targets + bare scheme/dangerous/protocol-relative URLs and throws if `parseAudioEmbed` returns `null`; covered by `tests/importer/profile.test.ts:110-128`. *(Edge case note: `WR-03` quoted `//`)* |
| 6 | Missing/unresolved client logo asset paths fail deterministically via `registerAsset`/`resolveAsset` | 11-01 | ✓ VERIFIED | Direct read: `importer/profile.ts:86` calls `registerAsset(ref, exportDir, ctx)` and throws if `clients.length === 0` (lines 95–97) |
| 7 | Sparse records without `clients`/`audioEmbeds` remain valid; zero new npm packages; `importer/split.ts` untouched | 11-01 | ✓ VERIFIED | `git diff --name-only 18b3acb..HEAD` confirms `package.json`, `pnpm-lock.yaml`, `importer/split.ts` untouched; `tests/importer/schema.test.ts` asserts sparse `{ id, title }` valid |
| 8 | EN/DE `global.json` have 100% key parity for `section_loading`, `clients.*`, `sound.*` with `{provider}` tokens intact; `messages.ts` untouched | 11-02 | ✓ VERIFIED | Direct read of `i18n/locales/{en,de}/global.json` (130 lines each, matching flattened keys & `{provider}` tokens); `messages.ts` untouched; `tests/unit/audio-embeds.test.ts:107-155` |
| 9 | EN/DE `legal.json` updates `datenschutz.external_links.body` for click-consent SoundCloud/Mixcloud loading and wires into `app/pages/datenschutz.vue` | 11-02 | ✓ VERIFIED | Direct read of `i18n/locales/{en,de}/legal.json:76` and `app/pages/datenschutz.vue:116-118`; verified on `/en/datenschutz` & `/de/datenschutz` in `tests/e2e/phase11.spec.ts:255-268` |
| 10 | `HomeKeyClients.vue` renders all 8 logos in responsive `<ul>` grid (`grid-cols-2 gap-4 sm:grid-cols-4 print:grid-cols-4 print:gap-2`) with uniform `bg-white` `h-24` plates (`data-testid="client-logo-plate"`), `:zoomable="false"`, `max-h-14`, proper-noun `alt`, zero filenames | 11-03 | ✓ VERIFIED | Direct read of `app/components/home/KeyClients.vue:67-91`; grep confirmed zero `<ol>`, `experience-logo-badge`, `zoomable-image-trigger`, `gap-3`/`space-y-3`/`p-3` |
| 11 | `HomeKeyClients.vue` hides via `v-if` when empty, handles 0/1/8 items with zero 375px overflow, and preserves `portfolio.spec.ts` selector counts | 11-03 | ✓ VERIFIED | `v-if="showSkeleton || clients.length"` + `v-if="clients.length"`, `assertNoHorizontalOverflow` in `phase11.spec.ts:40`, `portfolio.spec.ts` passed in baseline |
| 12 | Key Client white plates stay legible across tested themes and print in a 4-column white-plate grid with `break-inside-avoid` | 11-03 | ✓ VERIFIED | `app/components/home/KeyClients.vue:74-78`; `phase11.spec.ts:44-70` verifies 5 themes (`dracula`, `neo`, `light`, `dark`, `catppuccin-latte`) and 4-column print grid *(3 remaining Catppuccin themes & visual balance → human verification)* |
| 13 | *[backstop]* Client logo plates reserve `h-24` geometry before lazy images decode so CLS remains 0 | 11-03 | ✓ VERIFIED | Exercised by `tests/e2e/phase11.spec.ts:15-40` asserting `96px` height before and after decode on `/en` and `/de` |
| 14 | *[backstop]* All 8 Key Client `<img>` elements load with `naturalWidth > 0` across EN and DE routes | 11-03 | ✓ VERIFIED | Exercised by `tests/e2e/phase11.spec.ts:21-36` across all 4 projects. *(Immediate-print caveat: `WR-08`)* |
| 15 | `HomeLiveSets.vue` hides when empty, validates via `resolveSafeAudioEmbed`, and renders `https://` `target="_blank" rel="noopener noreferrer"` external fallback links | 11-03 | ✓ VERIFIED | Direct read: `app/components/home/LiveSets.vue:15-20,192-203`; verified in `tests/e2e/phase11.spec.ts:86-96` |
| 16 | `HomeLiveSets.vue` renders 0 `<iframe>` & 0 third-party requests initially; clicking `Load` mounts only clicked provider's sandboxed `<iframe>` at exact slot height (`300px` / `180px sm:120px`) with `Unload player` | 11-03 | ✓ VERIFIED | Direct read: `app/components/home/LiveSets.vue:208-290`; `phase11.spec.ts:74-184`. *(Notes: `WR-06` focus/z-index, `WR-07` `allow-popups-to-escape-sandbox`)* |
| 17 | `HomeLiveSets.vue` renders inline `<USkeleton>` while loading and compact `sm:h-[120px]`-fit `<UAlert role="alert">` on error with external fallback | 11-03 | ✓ VERIFIED | Direct read: `app/components/home/LiveSets.vue:228-277`; `phase11.spec.ts:186-226`. *(Real-browser limitation: `WR-01` missing load timeout)* |
| 18 | *[backstop]* German disclosure and button labels fit inside the 180px mobile Mixcloud facade without clipping or overlapping controls | 11-03 | ✓ VERIFIED | Exercised by `tests/e2e/phase11.spec.ts:104-142` (`mobile` 375px `/de`) |
| 19 | *[backstop]* Embed card falls back cleanly to provider display name when optional `title` is omitted | 11-03 | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | `displayTitle()` (`LiveSets.vue:60-62`) and optional schema/helper unit tests exist, but no test mounts `HomeLiveSets.vue` with `title` omitted (see Human Verification) |
| 20 | *[backstop]* With JavaScript disabled, no `<iframe>` or stuck skeleton renders and external links remain usable | 11-03 | ✓ VERIFIED | Exercised by `tests/e2e/phase11.spec.ts:75-101` on `no-js` project (`playwright.config.ts:52`) and `tests/e2e/motion.spec.ts:685-692` |
| 21 | Print media hides facades, iframes, and skeletons while showing concise readable fallback text | 11-03 | ✓ VERIFIED | Direct read: `LiveSets.vue:206,292-304`; `phase11.spec.ts:228-253`. *(Polish note: `WR-04` SoundCloud `api.soundcloud.com` print label)* |
| 22 | `Home.vue` places `HomeKeyClients` after `HomeSkills` and `HomeLiveSets` after `HomeProjects`, separated by `<USeparator />` | 11-03 | ✓ VERIFIED | Direct read: `app/components/content/Home.vue:28-50` *(Minor note: `IN-02` unconditional separators)* |
| 23 | `[data-route-mask]` & `[data-testid="route-loading-skeleton"]` removed from `app/app.vue`; `route-loading.client.ts`, `AssistantChatSkeleton.vue`, `ImageLightbox.vue` untouched; standalone `sr-only` polite live region preserved | 11-04 | ✓ VERIFIED | Direct read: `app/app.vue:1-35`; repo-wide grep for `data-route-mask\|route-loading-skeleton` in `app/`, `schemas/`, `importer/` returned `NONE`; protected files unchanged in `git diff 18b3acb..HEAD` |
| 24 | Contextual inline `<USkeleton>` loaders implemented across `HomeIntro`, `HomeSkills`, `HomeProjects`, `ImportedList`, `ExperienceTimeline` (`compact` + full), `ProjectDetail`, `cv.vue` (single root preserved), `About`, and `Certifications` with `v-show` AOS preservation, `motion-reduce:animate-none`, `print:hidden`, and zero SSG leaks | 11-04, 11-05 | ✓ VERIFIED | Direct read of all 9 files + `section-skeleton-{intro,skills,projects,clients,sound,list,timeline,detail,cv,about,certifications}` confirmed; zero `lazy: true`; `cv.vue` single root intact; SSG HTML clean; `motion.spec.ts` passed. *(Notes: `WR-05` 7 `aria-live` regions / slow-nav print risk)* |
| 25 | Wave 0 unit/importer tests, 4-project `playwright.config.ts`, migrated `motion.spec.ts` (including cancelled slow-nav AOS check), and `phase11.spec.ts` implemented | 11-06 | ✓ VERIFIED | Direct read of `tests/unit/audio-embeds.test.ts`, `tests/importer/profile.test.ts`, `tests/importer/schema.test.ts`, `playwright.config.ts`, `tests/e2e/motion.spec.ts`, `tests/e2e/phase11.spec.ts` |
| 26 | Full verification gate passes on baseline `85f605c` | 11-06 | ✓ VERIFIED | Vitest 37/37 (276/276), `check:idempotent` (`integrity: ok`, `idempotent: ok`, `34 asset(s)`), `typecheck`, `lint`, `generate` (136 routes), Playwright 133 passed / 53 skipped / 0 failed |

**Score:** 25/26 truths verified (1 present, behavior-unverified)

### Backstop Truths Reconciliation (`11-03-PLAN.md`)

| # | Backstop Statement | Automated Evidence | Status |
| - | ------------------ | ------------------ | ------ |
| 1 | Client logo plates reserve `h-24` geometry before lazy images decode so CLS remains 0 | `tests/e2e/phase11.spec.ts:15-40` (96px before & after decode on `/en`, `/de`) | ✓ VERIFIED |
| 2 | All 8 Key Client `<img>` elements load with `naturalWidth > 0` across EN and DE routes | `tests/e2e/phase11.spec.ts:21-36` (scrolls all 8 into view across 4 projects) | ✓ VERIFIED |
| 3 | German disclosure and button labels fit inside the 180px mobile Mixcloud facade without clipping or overlapping controls | `tests/e2e/phase11.spec.ts:104-142` (`mobile` 375×812 `/de`) | ✓ VERIFIED |
| 4 | Embed card falls back cleanly to provider display name when optional `title` is omitted | Helper & schema tests only (`audio-embeds.test.ts:75-82`, `schema.test.ts:46-52`); no DOM render test | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED |
| 5 | With JavaScript disabled, no iframe or stuck skeleton renders and external links remain usable | `tests/e2e/phase11.spec.ts:75-101` (`no-js` project) + `tests/e2e/motion.spec.ts:685-692` | ✓ VERIFIED |

### Required Artifacts

| Artifact | Exists | Substantive | Wired | Data Flows | Status |
| -------- | ------ | ----------- | ----- | ---------- | ------ |
| `schemas/content-frontmatter.ts` | ✓ | ✓ | ✓ | ✓ | ✓ VERIFIED |
| `app/utils/audioEmbeds.ts` | ✓ | ✓ | ✓ | ✓ | ✓ VERIFIED |
| `importer/profile.ts` | ✓ | ✓ | ✓ | ✓ | ✓ VERIFIED |
| `importer/run.ts` | ✓ | ✓ | ✓ | ✓ | ✓ VERIFIED |
| `content/{en,de}/profile/profile.md` | ✓ | ✓ | ✓ | ✓ | ✓ VERIFIED |
| `import-report.md` | ✓ | ✓ | ✓ | N/A | ✓ VERIFIED |
| `public/notion/{8 logo files}` | ✓ | ✓ (6.8K–199K) | ✓ | ✓ | ✓ VERIFIED |
| `i18n/locales/{en,de}/{global,legal}.json` | ✓ | ✓ | ✓ | ✓ | ✓ VERIFIED |
| `app/components/home/KeyClients.vue` | ✓ | ✓ | ✓ | ✓ (`queryImportedList('profile')`) | ✓ VERIFIED |
| `app/components/home/LiveSets.vue` | ✓ | ✓ | ✓ | ✓ (`queryImportedList('profile')` + `resolveSafeAudioEmbed`) | ✓ VERIFIED |
| `app/components/content/Home.vue` | ✓ | ✓ | ✓ | ✓ | ✓ VERIFIED |
| `app/app.vue` | ✓ | ✓ | ✓ | ✓ | ✓ VERIFIED |
| `app/components/home/{Intro,Skills,Projects}.vue` | ✓ | ✓ | ✓ | ✓ | ✓ VERIFIED |
| `app/components/project/{ImportedList,Detail}.vue` | ✓ | ✓ | ✓ | ✓ | ✓ VERIFIED |
| `app/components/experience/Timeline.vue` | ✓ | ✓ | ✓ | ✓ | ✓ VERIFIED |
| `app/pages/cv.vue` | ✓ | ✓ | ✓ | ✓ | ✓ VERIFIED |
| `app/components/content/About.vue` | ✓ | ✓ | ✓ | ✓ | ✓ VERIFIED |
| `app/components/about/Certifications.vue` | ✓ | ✓ | ✓ | ✓ | ✓ VERIFIED |
| `tests/unit/audio-embeds.test.ts` | ✓ | ✓ | ✓ | N/A | ✓ VERIFIED |
| `tests/importer/{profile,schema}.test.ts` | ✓ | ✓ | ✓ | N/A | ✓ VERIFIED |
| `playwright.config.ts` | ✓ | ✓ | ✓ | N/A | ✓ VERIFIED |
| `tests/e2e/{motion,phase11}.spec.ts` | ✓ | ✓ | ✓ | N/A | ✓ VERIFIED |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `importer/profile.ts` | `app/utils/audioEmbeds.ts` | `parseAudioEmbed` import | ✓ WIRED | Line 6 & line 130 |
| `importer/run.ts` | `importer/profile.ts` | `extractClientsAndSound` | ✓ WIRED | Lines 13, 66–68 |
| `importer/run.ts` | `public/notion/` | `referenced` set retains `clients[].logo` | ✓ WIRED | Lines 192–204 |
| `app/components/home/KeyClients.vue` | `ZoomableImage.vue` | `:zoomable="false"` | ✓ WIRED | Lines 80–88 |
| `app/components/home/LiveSets.vue` | `app/utils/audioEmbeds.ts` | `resolveSafeAudioEmbed`, `audioProviderLabel` | ✓ WIRED | Lines 3, 17, 61 |
| `app/components/content/Home.vue` | `KeyClients.vue`, `LiveSets.vue` | `<HomeKeyClients />`, `<HomeLiveSets />` | ✓ WIRED | Lines 34, 49 |
| `i18n/locales/{en,de}/legal.json` | `app/pages/datenschutz.vue` | `t('legal.datenschutz.external_links.body')` | ✓ WIRED | `datenschutz.vue:117` |
| `playwright.config.ts` | `tests/e2e/phase11.spec.ts` | `testMatch` in `reduced-motion` & `no-js` | ✓ WIRED | Lines 43, 52 |
| `tests/e2e/motion.spec.ts` | `app/app.vue` | asserts `[data-route-mask]` count 0 & live region | ✓ WIRED | Lines 457, 498–510 |

### Requirements Coverage

| Requirement | Source Plan(s) | Status | Evidence |
| ----------- | -------------- | ------ | -------- |
| `CLNT-01` | 11-01, 11-02, 11-03, 11-06 | ? NEEDS HUMAN | Code/tests verified; 3 remaining Catppuccin themes, subjective visual balance, and NDA display clearance pending owner sign-off |
| `SOUND-01` | 11-01, 11-02, 11-03, 11-06 | ? NEEDS HUMAN | Code/tests verified; real third-party playback, `title`-omitted DOM fallback, and `WR-01` timeout polish pending |
| `SKEL-01` | 11-02, 11-04, 11-05, 11-06 | ✓ SATISFIED | `[data-route-mask]` removed, 11 inline geometry-matched skeletons verified, zero SSG leaks, AOS abort resilience verified *(polish notes: `WR-05`)* |

### Anti-Patterns & Code Review Findings (`11-REVIEW.md` Reconciliation)

Debt-marker scan across all Phase 11 source files found **0** `TBD`/`FIXME`/`XXX`/`TODO`/`HACK` comments (`PLACEHOLDER_TITLES` in `importer/run.ts:54,120` is a real production filter constant). Zero forbidden tokens (`<ol`, `experience-logo-badge`, `zoomable-image-trigger`, `gap-3`, `space-y-3`, `p-3`) in `KeyClients.vue` or `LiveSets.vue`. Zero `lazy: true` conversions.

**`11-REVIEW.md` Warnings (`WR-01`..`WR-08` — 0 blockers; recommended for Phase 11 polish / follow-up):**

| ID | Summary | Verification Impact / Follow-up |
| -- | ------- | ------------------------------- |
| `WR-01` | Cross-origin `<iframe>` never fires native DOM `error`; no load timeout in `LiveSets.vue` leaves blocked iframes on infinite pulsing skeleton | **High-value polish** — add per-embed timeout (e.g., 10s) transitioning `loading → error` + cleanup on unload/unmount |
| `WR-02` | `resolveSafeAudioEmbed` checks only `https:` on `externalUrl` (not allowlisted host), doesn't cross-check `provider` vs hostname, allows ports/userinfo/arbitrary paths, returns untrimmed strings | Defense-in-depth polish (importer generates safe URLs, guard matters if frontmatter edited manually) |
| `WR-03` | `importer/profile.ts:124` protocol-relative `//` scan misses quoted/attribute-embedded `src="//..."` | Defense-in-depth polish (expand preceding boundary class to include quotes/`=`) |
| `WR-04` | Hardcoded `'soundcloud-playlist'` ID silently deduplicates a second SoundCloud embed; `printDisplayUrl` displays `api.soundcloud.com/...` without scheme/host check; Mixcloud defaults empty `feed=/` to `'diox_dj'` | Correctness/polish for future multi-playlist & print legibility |
| `WR-05` | 7 simultaneous `aria-live="polite"` announcements during slow nav (`app.vue` + 6 sections) and `v-show` inline `display: none` blank-print risk during slow nav | A11y & print polish |
| `WR-06` | `HomeLiveSets` loading `<USkeleton>` precedes `<iframe>` in same grid cell without `z-10` / `opacity-0`, and Load/Unload buttons unmount without restoring keyboard focus | UX & keyboard-a11y polish |
| `WR-07` | `iframe` sandbox includes `allow-popups-to-escape-sandbox` | Least-privilege check during manual real-player verification |
| `WR-08` | `HomeKeyClients` uses `loading="lazy"` on the 8 small logos, risking blank plates when printing immediately without scrolling | Print polish (`loading="eager"` or `beforeprint` switch) |

*(Infos `IN-01`..`IN-06` in `11-REVIEW.md` also remain optional cleanup: localized embed fallback titles on DE, conditional `<USeparator />` in `Home.vue`, unused `loading` prop in `Detail.vue`, unused `clients.empty*`/`sound.empty*` keys, shared `useSectionSkeleton` composable, unique client `id` check & print-fallback `data-testid`.)*

### Human Verification Required

See `human_verification:` frontmatter above for the 5 items:
1. Visual legibility and aesthetic balance of all 8 Key Client logo plates across all 8 themes (`dracula`, 4 Catppuccin, `neo`, `light`, `dark`).
2. Owner NDA / public display clearance for all 8 client logos before launch.
3. Real third-party audio playback inside clicked SoundCloud/Mixcloud iframes (and confirming `WR-01` / `WR-07` behavior).
4. Omitted optional embed `title` DOM fallback check (`11-03` backstop).
5. Immediate print-before-scroll check for client logos (`WR-08`) and Live Sets print links.

### Gaps Summary

No blocking gaps were found (`status: human_needed`, 0 `gaps`). All automated checks on HEAD `85f605c` are green (Vitest 276/276, `check:idempotent`, `typecheck`, `lint`, `generate` 136 routes, SSG leak checks, Playwright 133 passed / 53 skipped / 0 failed). The 8 `11-REVIEW.md` warnings are non-blocking polish items worth tracking (especially `WR-01` iframe timeout, `WR-05` concurrent `aria-live` / slow-nav print, `WR-06` skeleton stacking & focus restoration, and `WR-08` eager logo loading for immediate print).

---

_Verified: 2026-12-28T01:02:00Z_
_Verifier: the agent (gsd-verifier)_
