# Phase 11: Key Client Logos, Live Sets & Per-Element Skeletons - Research

**Researched:** 2026-12-28
**Domain:** Offline Notion ETL (`importer/` + Zod frontmatter), Nuxt 4 / Nuxt UI v4 privacy-first embeds & responsive logo grid, contextual per-element `<USkeleton>` loading states, Playwright E2E / Vitest validation
**Confidence:** HIGH (all claims verified directly against repository source files this session; zero new npm packages)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Extract all 8 Key Client logos (`ritter-sport.webp`, `zermatt.jpeg`, `daimler.jpeg`, `porsche.webp`, `landeshauptstadt_stuttgart_logo.jpeg`, `kornwestheim.jpg`, `kaercher.webp`, `dnb.webp`) from `# Key Clients: Our Success Stories` in `notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md` via `importer/`, copying verified assets into `public/notion/` and writing structured imported data (no hand-copied assets or hardcoded client arrays in Vue). — **Reversibility: reversible**
- **D-02:** Render a responsive, theme-aware Key Clients logo section (legible on dark, light, and neo themes via subtle light surface plates or adaptive framing, `prefers-reduced-motion` safe, accessible alt text, print-safe) with EN/DE i18n copy. — **Reversibility: reversible**
- **D-03:** Extract the Live Sets / My Sound embeds under `### My Sound` in `notion-export/` (SoundCloud playlist `1631144494` and Mixcloud `diox_dj`) deterministically in `importer/` into structured imported data (validated embed allowlist: `w.soundcloud.com`, `player-widget.mixcloud.com`). — **Reversibility: reversible**
- **D-04:** Render Live Sets / My Sound using privacy/GDPR-safe click-to-load facades (`<iframe>` loads ONLY after explicit user click, with a direct external link fallback and EN/DE disclosure copy so initial page loads make zero third-party requests and stay DSGVO-compliant with `datenschutz.vue`). — **Reversibility: reversible**
- **D-05:** Remove the fixed full-screen route skeleton overlay (`[data-route-mask]` in `app/app.vue` and its global overlay trigger) and replace it with contextual per-element `<USkeleton>` loaders rendered inline inside each async/loading section or element so loading states match the exact geometry of the elements being rendered with zero CLS, `prefers-reduced-motion`, `print:hidden`, and accessible `aria-busy` / polite status text. — **Reversibility: costly**
- **D-06:** Keep `schemas/content-frontmatter.ts`, `content.config.ts`, `importer/`, and `pnpm check:idempotent` deterministic and offline; preserve 100% EN/DE i18n key parity, PII allowlist compliance (phone off by default), and zero new npm packages. — **Reversibility: reversible**
- **D-07:** Update unit/importer tests (`tests/importer/`, `tests/unit/`) and Playwright E2E specs (`tests/e2e/motion.spec.ts` updated from `[data-route-mask]` to per-element skeletons + new specs for client logos and click-to-load live sets) across desktop, mobile, reduced-motion, and no-js. — **Reversibility: reversible**

### the agent's Discretion
- Exact layout/placement of the Key Clients logo grid and Live Sets / My Sound section on home and/or dedicated section components (respecting the existing `portfolio-shell`, spacing scale `{4,8,16,24,32,48,64}`, and Nuxt UI v4 primitives)
- Exact frontmatter/data structure inside the shared schema (`schemas/content-frontmatter.ts`) for extracted client logos and audio embeds, keeping backward compatibility with sparse records
- Exact per-element skeleton shapes and dimensions matching each component (`HomeIntro`, `HomeSkills`, `HomeProjects`, `ImportedList`, `Timeline`, `Detail`, `cv.vue`)
- Exact EN/DE i18n key names and copywriting text (100% parity)
- Exact visual treatment of client logo plates across all 8 portfolio themes (`dracula`, `neo`, `light`, `dark`, and the Catppuccin themes)

### Deferred Ideas (OUT OF SCOPE)
None. (Note: Posts + Real-Time Comments are explicitly split into Phase 12 per `12-CONTEXT.md`.)
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CLNT-01 | Extract the 8 Key Client logos from `notion-export/` deterministically into `public/notion/` and imported content, rendering a responsive, theme-aware, accessible client logo section in EN and DE | Source lines 432–449 verified; all 8 images present in `notion-export/Markus Wagner’s Portfolio/` and currently absent from `public/notion/`; schema extension on `profile` frontmatter propagates cleanly through `importer/overrides.ts` to DE; asset-pruning pass in `importer/run.ts:173-196` must retain new frontmatter logo paths; `HomeKeyClients.vue` fits `Home.vue` after `HomeSkills` per `11-UI-SPEC.md` |
| SOUND-01 | Extract My Sound / Live Sets embeds (SoundCloud playlist + Mixcloud player) from `notion-export/` deterministically and render privacy/GDPR-safe click-to-load audio embed cards with external fallback links in EN and DE | Source lines 484–489 verified inside unmapped `# Projects` H1 (exclude `## Life Progress` / `indify.co` on lines 491–493); allowlist validation (`w.soundcloud.com`, `player-widget.mixcloud.com`) in both importer and runtime; PII regex pitfall (`1631144494` is 10 digits) identified and mitigated; `legal.datenschutz.external_links.body` EN/DE update verified |
| SKEL-01 | Replace the fixed full-screen route skeleton overlay (`data-route-mask`) with contextual per-element `<USkeleton>` loaders matching each section/component being rendered, preserving reduced-motion, print hiding, accessibility, and zero layout shift | Complete repo audit of `data-route-mask`, `route-loading`, `route-loading-skeleton`, and `USkeleton` done; exact interaction between `useAsyncData` top-level `await`, `useState('route-loading')`, `SHOW_DELAY_MS = 150`, SSG prerendering, and `out-in` page transitions documented; `tests/e2e/motion.spec.ts` assertions mapped for migration |
</phase_requirements>

## Summary

Phase 11 has three clean, zero-dependency workstreams built entirely on the existing offline Notion importer (`importer/`), shared Zod frontmatter schema (`schemas/content-frontmatter.ts`), Nuxt UI v4 (`@nuxt/ui@4.13.3`), and i18n dictionary (`i18n/locales/{en,de}/`). All 8 Key Client logos and both audio embed URLs exist verbatim in `notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md` (lines 432–449 and 484–489), and none of the 8 logos are currently copied into `public/notion/` because `# Key Clients: Our Success Stories` and `# Projects` (which wraps `### My Sound 🎧🎵 ❤️‍🔥 💝`) are both dropped as `unmapped-heading` in `importer/split.ts`. Extending the existing `profile` page frontmatter with optional `clients` and `audioEmbeds` arrays (keeping `CONTENT_TYPES` untouched and maintaining sparse-record backward compatibility) is the lowest-risk design: it avoids touching `content.config.ts` collections, automatically propagates through `importer/overrides/de/profile/profile.md` via `mergeOverride`, and avoids bloating `server/assistant/corpus.generated.ts` or `public/llms.txt`.

Three non-obvious repo traps must be designed around up front: (1) `importer/run.ts:173-196` deletes every asset from `ctx.assets` not found in `page.body`, `page.data.logo`, or `page.data.images` before calling `copyAsset` — so the new `clients[].logo` paths must be added to the `referenced` set or zero client logos will be copied; (2) `importer/slug.ts:27-32` (`sanitiseSegment`) converts underscores to hyphens, turning `landeshauptstadt_stuttgart_logo.jpeg` into `/notion/landeshauptstadt-stuttgart-logo.jpeg` (never hardcode raw Notion filenames); and (3) `tests/importer/pii.test.ts:19-24` flags any bare 10-digit number outside `https://` URLs (`/\b\d{10,}\b/g`), which would falsely flag SoundCloud's playlist ID `1631144494` if stored as a standalone frontmatter field.

For SKEL-01, removing `[data-route-mask]` from `app/app.vue` while keeping `app/plugins/route-loading.client.ts` (`useState('route-loading')`, `SHOW_DELAY_MS = 150`) and the standalone `sr-only` `role="status" aria-live="polite"` region preserves fast-navigation anti-flash behavior and Nuxt's error boundary. Critically, every target component currently uses top-level `await useAsyncData(...)`; switching naively to `lazy: true` risks prerendering skeletons into static `nuxt generate` HTML and breaking no-JS output. Driving inline per-element `<USkeleton>` states safely requires respecting SSG prerendering (never emitting skeletons during `nuxt generate` / SSR initial payload) while displaying geometry-matched inline skeletons during client-side pending/loading states (including `routeLoading` while slow navigations are in flight and `iframe` `@load` pending inside `HomeLiveSets.vue`).

**Primary recommendation:** Extend `schemas/content-frontmatter.ts` with optional `clients` and `audioEmbeds` fields on `profile`, extract both in `importer/profile.ts` (registering assets via `registerAsset` and keeping them in `importer/run.ts`'s `referenced` set), build `HomeKeyClients.vue` and `HomeLiveSets.vue` using Nuxt UI v4 primitives matching `11-UI-SPEC.md`, and remove `[data-route-mask]` from `app/app.vue` in favor of a reusable inline per-element skeleton convention wired into the target components without switching SSG data loaders to `lazy: true`.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Client logo extraction, filename sanitization & asset copy | Offline Build / Importer (`importer/`) | Schema (`schemas/content-frontmatter.ts`) | Single source of truth is `notion-export/`; `pnpm import:notion` runs offline with deterministic output to `content/` and `public/notion/` (D-01, D-06) |
| Audio embed URL extraction & host allowlist validation | Offline Build / Importer (`importer/`) | Browser / Client (runtime guard) | Defense in depth: importer rejects non-allowlisted hosts at import time; Vue component re-validates before mounting any `<iframe>` (D-03, D-04) |
| Key Clients responsive logo grid | Browser / Client + SSG (`HomeKeyClients.vue`) | CDN / Static (`public/notion/` + IPX) | Static prerendered non-interactive trust badges with `bg-white` plates and intrinsic dimensions for zero CLS across all 8 themes and print |
| Live Sets click-to-load facades & iframe consent gate | Browser / Client (`HomeLiveSets.vue`) | Legal / Copy (`i18n/locales/{en,de}/legal.json`) | Zero third-party network requests on initial load; `<iframe>` mounts only after explicit client click, with no-JS `<a>` fallback in header |
| Per-element skeleton loading placeholders | Browser / Client (`app/components/` + `useState('route-loading')`) | SSG / SSR (renders real data, never skeletons) | Inline `<USkeleton>` shapes belong inside each owning surface so loading geometry matches content with zero CLS, `motion-reduce:animate-none`, and `print:hidden` |
| Route-loading pending state signal & live announcement | Browser / Client (`route-loading.client.ts`, `app/app.vue`) | — | Non-blocking delayed signal (`SHOW_DELAY_MS = 150`) + `sr-only` polite status region without any full-screen overlay |

## Standard Stack

Zero new npm packages (D-06). All versions read directly from `package.json` and local tool probes this session:

### Core (Existing)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `nuxt` | `4.7.0` [VERIFIED: package.json:45] | Static generation (`nuxt generate`), routing, `useAsyncData`, `useState` | Existing app framework |
| `@nuxt/ui` | `^4.13.3` [VERIFIED: package.json:33] | `<USkeleton>`, `<UCard>`, `<UButton>`, `<UBadge>`, `<UIcon>`, `<USeparator>`, `<UAlert>`, `<UEmpty>` | Existing design system (128 components verified in `11-UI-SPEC.md`) |
| `@nuxt/content` | `^3.17.0` [VERIFIED: package.json:30] | Per-locale collections (`profile_en`, `profile_de`, etc.) built from shared Zod schema | Existing content layer |
| `@nuxt/image` | `2.2.1` [VERIFIED: package.json:32] | `<NuxtImg>` / IPX WebP optimization for local `/notion/` raster assets | Existing image pipeline |
| `@nuxtjs/i18n` | `^10.8.0` [VERIFIED: package.json:34] | EN/DE message dictionaries (`i18n/locales/{en,de}/*.json`) | Existing i18n setup |
| `zod` | `^4.6.7` [VERIFIED: package.json:53] | Shared frontmatter validation (`schemas/content-frontmatter.ts`) — sole import allowed | Enforced by `tests/importer/schema.test.ts:40-45` |
| `gray-matter` | `^4.0.3` [VERIFIED: package.json:61] | YAML frontmatter parsing/stringifying in `importer/` | Existing importer dependency |

### Supporting / Testing (Existing)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `tsx` | `^4.23.16` [VERIFIED: package.json:65] | Runs `importer/cli.ts` (`pnpm import:notion`) | Importer execution |
| `vitest` | `5.1.2` [VERIFIED: `./node_modules/.bin/vitest --version`] | Unit & importer test suite (`environment: 'node'`) | `tests/importer/`, `tests/unit/` |
| `@playwright/test` | `1.66.0` [VERIFIED: `./node_modules/.bin/playwright --version`] | E2E suite across `desktop`, `mobile`, `reduced-motion`, `no-js` | `tests/e2e/` |

### Package Legitimacy Audit
N/A — zero new npm packages are installed in Phase 11 (D-06).

## Codebase Audit Findings (Verified This Session)

### 1. Notion Export Source (`notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md`)

- **Key Clients block (lines 432–449):** [VERIFIED: notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md:432-449]
  Verbatim lines:
  ```markdown
  # Key Clients: Our Success Stories

  ![ritter-sport.webp](Markus%20Wagner%E2%80%99s%20Portfolio/ritter-sport.webp)

  ![zermatt.jpeg](Markus%20Wagner%E2%80%99s%20Portfolio/zermatt.jpeg)

  ![daimler.jpeg](Markus%20Wagner%E2%80%99s%20Portfolio/daimler.jpeg)

  ![porsche.webp](Markus%20Wagner%E2%80%99s%20Portfolio/porsche.webp)

  ![landeshauptstadt_stuttgart_logo.jpeg](Markus%20Wagner%E2%80%99s%20Portfolio/landeshauptstadt_stuttgart_logo.jpeg)

  ![kornwestheim.jpg](Markus%20Wagner%E2%80%99s%20Portfolio/kornwestheim.jpg)

  ![kaercher.webp](Markus%20Wagner%E2%80%99s%20Portfolio/kaercher.webp)

  ![dnb.webp](Markus%20Wagner%E2%80%99s%20Portfolio/dnb.webp)
  ```
- **Asset presence & dimensions:** All 8 files exist in `notion-export/Markus Wagner’s Portfolio/` (`sips` verified):
  - `ritter-sport.webp`: 580×360, `hasAlpha: no`
  - `zermatt.jpeg`: 447×447, `hasAlpha: no`
  - `daimler.jpeg`: 592×337, `hasAlpha: no`
  - `porsche.webp`: 1024×1260, `hasAlpha: no`
  - `landeshauptstadt_stuttgart_logo.jpeg`: 200×200, `hasAlpha: no`
  - `kornwestheim.jpg`: 1200×483, `hasAlpha: no`
  - `kaercher.webp`: 400×240, `hasAlpha: no`
  - `dnb.webp`: 960×672, `hasAlpha: yes`
- **Public copy status:** **0 of the 8** client logo assets are currently present in `public/notion/` [VERIFIED: `ls -la public/notion/`].
- **My Sound block (lines 484–489, nested inside `# Projects` lines 472–495):** [VERIFIED: notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md:484-493]
  Verbatim lines:
  ```markdown
  ### My Sound 🎧🎵 ❤️‍🔥 💝

  [https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/1631144494&color=%23ff5500&auto_play=false&hide_related=false&show_comments=true&show_user=true&show_reposts=false&show_teaser=true&visual=true](https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/1631144494&color=%23ff5500&auto_play=false&hide_related=false&show_comments=true&show_user=true&show_reposts=false&show_teaser=true&visual=true)

  [https://player-widget.mixcloud.com/widget/iframe/?feed=%2Fdiox_dj%2F](https://player-widget.mixcloud.com/widget/iframe/?feed=%2Fdiox_dj%2F)

  ---

  ## Life Progress

  [https://indify.co/widgets/live/progressBar/K31lQlke2atXiv2fGsgj](https://indify.co/widgets/live/progressBar/K31lQlke2atXiv2fGsgj)
  ```
- **Current importer behavior:** In `import-report.md` [VERIFIED: import-report.md:1-12]:
  - `import:notion wrote 24 page(s), 26 asset(s)`
  - `dropped unmapped-heading: Key Clients: Our Success Stories (unmapped heading, lines 432-449)`
  - `dropped unmapped-heading: Projects (unmapped heading, lines 472-495)`
  No existing references to `soundcloud`, `mixcloud`, `Key Clients`, `keyClients`, or `liveSets` exist anywhere in `app/`, `tests/`, `i18n/`, `schemas/`, `importer/`, or `content/` [VERIFIED: `rg` returned zero matches].

### 2. Schema, Content Config & Importer Architecture

- **`schemas/content-frontmatter.ts:6-7`** [VERIFIED: schemas/content-frontmatter.ts:6-7]:
  Verbatim:
  ```ts
  export const LOCALES = ['en', 'de'] as const
  export const CONTENT_TYPES = ['experience', 'education', 'skills', 'certifications', 'project', 'profile'] as const
  ```
  - `frontmatterSchema` uses `z.looseObject(...)` with only `id` and `title` required [VERIFIED: schemas/content-frontmatter.ts:10-40].
  - `tests/importer/schema.test.ts:35-38` asserts `[...CONTENT_TYPES]` equals that exact 6-item tuple, and lines `40-45` assert `schemas/content-frontmatter.ts` only imports `'zod'`.
- **`content.config.ts:16-30`** builds `<type>_<locale>` collections automatically from `LOCALES` × `CONTENT_TYPES` using `collectionSchema` [VERIFIED: content.config.ts:16-30]. Adding optional fields to `frontmatterSchema` keeps `content.config.ts` untouched and keeps existing sparse records valid.
- **`importer/overrides.ts:37-48`** [VERIFIED: importer/overrides.ts:37-48]:
  `mergeOverride` spreads `...enPage.data` before `...override.data`. Because `importer/overrides/de/profile/profile.md:1-15` only overrides `title` and body text [VERIFIED: importer/overrides/de/profile/profile.md:1-15], any new frontmatter fields (`clients`, `audioEmbeds`) written onto EN `profile` automatically propagate into `content/de/profile/profile.md`!
- **`importer/run.ts:173-196`** (asset pruning pass) [VERIFIED: importer/run.ts:173-196]:
  ```ts
    for (const page of [...pages, ...dePages]) {
      collectRefs(page.body)
      if (typeof page.data.logo === 'string' && page.data.logo.startsWith('/notion/')) {
        referenced.add(page.data.logo.slice('/notion/'.length))
      }
      if (Array.isArray(page.data.images)) {
        for (const img of page.data.images) {
          if (typeof img === 'string' && img.startsWith('/notion/')) {
            referenced.add(img.slice('/notion/'.length))
          }
        }
      }
    }
    for (const dest of [...ctx.assets.keys()]) {
      if (!referenced.has(dest)) ctx.assets.delete(dest)
    }
  ```
  **Must update** this loop to also collect `page.data.clients[i].logo` (or any `/notion/` URL inside `clients`), otherwise all 8 client logos get pruned before `copyAsset`.
- **`importer/slug.ts:27-32`** (`sanitiseSegment`) [VERIFIED: importer/slug.ts:27-32]:
  Converts path segment bases via `slug(base)`, which replaces `_` with `-` (`landeshauptstadt_stuttgart_logo.jpeg` -> `/notion/landeshauptstadt-stuttgart-logo.jpeg`). All other 7 client logo filenames stay identical except lowercased extensions.
- **`importer/corpus.ts:17-55` & `importer/llms.ts:10-90`**: Both read `page.body` (plus `from`/`to` on `experience`), NOT arbitrary `profile` frontmatter arrays. Adding `clients` and `audioEmbeds` to `profile` frontmatter has **zero** impact on the `< 40 KB` assistant corpus budget or `llms.txt`!
- **`importer/split.ts:8-14`**:
  ```ts
  const MAP: Record<string, { type: RootType, title: string }> = {
    '1:my personal experience': { type: 'experience', title: 'Experience' },
    '1:education': { type: 'education', title: 'Education' },
    '1:certifications': { type: 'certifications', title: 'Certifications' },
    '2:resume': { type: 'skills', title: 'Skills' },
  }
  ```
  `tests/importer/importer.test.ts:72-76` asserts:
  ```ts
  expect(chunks.map(c => c.type)).toEqual(['skills', 'certifications', 'experience', 'education'])
  ```
  Extracting `# Key Clients: Our Success Stories` and `### My Sound` inside `extractProfile()` (or a dedicated helper called from `importer/run.ts` when building `profile.data`) keeps `splitRoot()`'s exact 4-chunk contract intact so `tests/importer/importer.test.ts:72-76` does not break!

### 3. Complete Reference Audit: `data-route-mask`, `route-loading`, `route-loading-skeleton`, `USkeleton`

Every occurrence across `app/`, `tests/`, `i18n/`, `schemas/`, `importer/`, and `app/assets/` [VERIFIED: `rg`]:

| File | Line(s) | Usage |
|------|---------|-------|
| `app/app.vue` | 4, 26, 28, 32, 36, 43, 49, 58, 64, 70, 78, 87 | Reads `useState<boolean>('route-loading', () => false)`; renders fixed overlay `[data-route-mask]` + `[data-testid="route-loading-skeleton"]` + separate `sr-only` `role="status" aria-live="polite"` live region |
| `app/plugins/route-loading.client.ts` | 3, 13 | Sets `useState<boolean>('route-loading', () => false)` with `SHOW_DELAY_MS = 150` via `router.beforeEach` / `router.afterEach` / `page:finish` / `page:loading:end` / `app:error` / `vue:error` |
| `app/components/LoadingSpinner.vue` | 40 | Inline `<USkeleton>` dot spinner (keep intact) |
| `app/components/AssistantChatSkeleton.vue` | 7, 13, 19 | Inline `<USkeleton>` chat reply placeholder (keep intact) |
| `app/components/ImageLightbox.vue` | 65 | Inline `<USkeleton>` image preview placeholder (keep intact) |
| `app/assets/style/main.css` | — | **Zero** CSS rules reference `data-route-mask` or `route-mask` (line 29 has a comment only) |
| `i18n/locales/en/global.json` | 22 | `"route_loading": "Loading page"` |
| `i18n/locales/de/global.json` | 22 | `"route_loading": "Seite wird geladen"` |
| `tests/e2e/motion.spec.ts` | 457, 499, 554, 556, 570, 572, 603 | 4 tests assert `[data-route-mask]` opacity, `display: none` in print, spinner animation, slow-nav show / fast-nav no-flash, and reduced-motion `transition-duration: 0s` |
| `tests/unit/transitions.test.ts` | 101–102 | Asserts `app/plugins/route-loading.client.ts` does not contain `page:view-transition:start` (keep intact) |

### 4. Target Components for Per-Element Skeletons (SKEL-01)

All audited components currently use **top-level `await useAsyncData(...)`**:
- `app/components/content/Home.vue:3` — `await useFeatureFlags()`; renders `HomeProfilePicture`, `HomeIntro` (if `flags['new-hero']`), `HomeSkills`, `USeparator`, `HomeExperienceTeaser`, `USeparator`, `HomeProjects` inside `mt-12 flex w-full max-w-3xl flex-col gap-10 lg:mt-16`.
- `app/components/home/Intro.vue:8` — `await useAsyncData(\`home-profile-${locale.value}\`, ...)`.
- `app/components/home/Skills.vue:4` — `await useAsyncData(\`home-skills-${locale.value}\`, ...)`.
- `app/components/home/ExperienceTeaser.vue:15` — renders `<ExperienceTimeline :limit="3" compact :reveal="false" />`.
- `app/components/home/Projects.vue:7` — `await useAsyncData(\`home-featured-${locale.value}\`, ...)`.
- `app/components/project/ImportedList.vue:12` — `await useAsyncData(\`imported-list-${locale.value}-${props.kind}\`, ...)`.
- `app/components/experience/Timeline.vue:16` — `await useAsyncData(\`experience-timeline-${locale.value}-${props.limit ?? 'all'}\`, ...)`; note legacy `ml-1.5` and `size-3` on lines 28 and 38 (explicitly permitted in `11-UI-SPEC.md` spacing exception solely for exact Timeline skeleton mirror).
- `app/components/project/Detail.vue` — receives `:page` prop from `app/pages/works/[slug].vue` and `app/pages/writing/[slug].vue` (both use top-level `await useAsyncData(...)` and throw 404 when null).
- `app/pages/cv.vue:16` — `await useAsyncData(\`cv-page-${locale.value}\`, ...)`; note `tests/unit/transitions.test.ts:112-123` enforces every `app/pages/*.vue` has **exactly one unconditional root element** (no `v-if` on root!).
- `app/components/content/About.vue:4` — `await useAsyncData(\`about-profile-${locale.value}\`, ...)`.
- `app/components/about/Certifications.vue:4,8` — two `await useAsyncData(...)` calls (`education` and `certifications`).

### 5. i18n Structure & Legal Page

- `i18n/locales/messages.ts:1-43` explicitly imports 7 JSON namespaces (`navigation`, `contact`, `global`, `writing`, `cv`, `legal`, `tour`) [VERIFIED: i18n/locales/messages.ts:22-41]. Adding keys to existing `global.json` (e.g., `global.section_loading`, `clients.*`, `sound.*`) requires **zero** edits to `messages.ts`; creating new JSON files (`clients.json`, `sound.json`) would require updating `messages.ts`. Putting `section_loading` under `global.json` and `clients`/`sound` either as nested objects inside `global.json` (matching existing `themes`, `command_palette`, `errors`, `assistant`, `content_search` pattern [VERIFIED: i18n/locales/en/global.json:63-111]) keeps `messages.ts` untouched and guarantees 100% EN/DE key parity.
- `app/pages/datenschutz.vue:112-119` renders `t('legal.datenschutz.external_links.heading')` and `t('legal.datenschutz.external_links.body')` [VERIFIED: app/pages/datenschutz.vue:112-119]. Currently `i18n/locales/en/legal.json:77-80` says `"No embedded social-media tracking plugins are loaded on this website."` and `i18n/locales/de/legal.json:77-80` says `"Es werden keine Social-Media-Tracking-Plugins eingebunden."` Both must be updated to document that SoundCloud and Mixcloud players load only after explicit click consent (D-04, `11-UI-SPEC.md`).

### 6. Affected Existing Tests & Subtle Regressions

- **`tests/importer/importer.test.ts`**:
  - Line 74: `splitRoot()` must still emit exactly `['skills', 'certifications', 'experience', 'education']`.
  - Line 66: forbids `src="https://` and `![...](https://` in generated `.md` files (YAML `embedUrl` is safe).
- **`tests/importer/pii.test.ts`**:
  - Line 21: `/\b\d{10,}\b/g` runs on content *after* stripping `https://...` URLs. **SoundCloud's playlist ID `1631144494` is 10 digits** — never emit it bare outside an `https://` URL!
- **`tests/importer/integrity.test.ts`**:
  - Lines 47–56: verifies every `/notion/[^\s)"'<>,]+` in `content/en/**/*.md` exists in `public/notion/`. Will automatically validate all 8 client logos once written to `profile.md`!
- **`tests/importer/phase4-sections.test.ts`**:
  - Lines 28–39: checks `profile.data.contact` and `profile` body text — unaffected as long as `contact` and body stay intact.
  - Lines 82–99: checks `content/de/` only has `profile.md` and `education.md` — unaffected because `clients` and `audioEmbeds` live inside `profile.md`!
- **`tests/e2e/portfolio.spec.ts`**:
  - Line 42: expects `page.getByTestId('zoomable-image-trigger')` on `/en` to resolve to the **single** hero avatar image (`HomeKeyClients.vue` must NOT render zoomable triggers — use `:zoomable="false"` or plain `<img>`/`<NuxtImg>`).
  - Line 48: expects `page.locator('section ol > li')` on `/en` to have count `3` (`HomeKeyClients.vue` and `HomeLiveSets.vue` must use `<ul>` or `<div>`, NOT `<ol>`!).
  - Line 53: expects `page.locator('[data-testid="experience-logo-badge"]')` on `/en` to have count `3` (`HomeKeyClients.vue` must use a distinct `data-testid`, e.g., `client-logo-plate`).
- **`tests/e2e/motion.spec.ts`**:
  - Lines 457–603: 4 tests target `[data-route-mask]` and must be migrated to per-element skeletons (and confirm `[data-route-mask]` has count 0!).
- **`playwright.config.ts:43,52`**:
  - `reduced-motion` and `no-js` projects match `testMatch: /(?:motion|discovery-tour|command-palette)\.spec\.ts/`. New Phase 11 E2E specs will NOT run under `reduced-motion` or `no-js` unless added to `testMatch` in `playwright.config.ts` (per D-07).
- **`import-report.md`**:
  - Asset count changes from `26` to `34` (+8 client logos). Keep `import-report.md` committed and run `pnpm check:idempotent`. Note `tests/importer/integrity.test.ts:83-99` does not hardcode asset counts; it checks placeholders, orphan CSVs, `integrity: ok`, determinism, and path-freeness.

## Architecture Patterns

### System Architecture Diagram

```mermaid
flowchart LR
  subgraph Notion["notion-export/ (Source of Truth)"]
    MD["Root Portfolio Markdown<br/>lines 432-449 (8 logos)<br/>lines 484-489 (My Sound)"]
    IMG["8 Logo Assets<br/>(ritter-sport..dnb)"]
  end

  subgraph Importer["importer/ (Offline ETL)"]
    PROF["extractProfile() + extractClientsAndSound()<br/>Host allowlist: w.soundcloud.com,<br/>player-widget.mixcloud.com<br/>(drops indify.co)"]
    ASSETS["registerAsset() + sanitiseSegment()<br/>(_ -> -, NFC safe)"]
    PRUNE["run.ts referenced set<br/>(keeps clients[].logo)"]
    OVR["overrides/de/profile/profile.md<br/>(spreads enPage.data)"]
  end

  subgraph Generated["Committed Output"]
    SCHEMA["schemas/content-frontmatter.ts<br/>optional clients[] & audioEmbeds[]"]
    CONTENT["content/{en,de}/profile/profile.md"]
    PUB["public/notion/*.{webp,jpeg,jpg}"]
  end

  subgraph UI["Nuxt 4 + Nuxt UI v4 (app/)"]
    HOME["Home.vue<br/>HomeKeyClients (bg-white plates)<br/>HomeLiveSets (click-to-load facades)"]
    SKEL["Per-Element USkeleton<br/>(inline inside owning sections,<br/>zero [data-route-mask])"]
    LEGAL["datenschutz.vue<br/>(consent disclosure parity)"]
  end

  MD --> PROF
  IMG --> ASSETS
  PROF --> SCHEMA
  ASSETS --> PRUNE
  PROF --> OVR
  PRUNE --> PUB
  SCHEMA --> CONTENT
  OVR --> CONTENT
  CONTENT --> HOME
  PUB --> HOME
  HOME -. "user click only" .-> EXT["SoundCloud / Mixcloud<br/>sandboxed iframe"]
  HOME --> SKEL
  LEGAL --> HOME
```

### Pattern 1: Shared Schema Extension (Backward-Compatible, Zod-Only)
Add optional `clients` and `audioEmbeds` arrays to `frontmatterSchema` in `schemas/content-frontmatter.ts` (keep `zod` as the sole import so `tests/importer/schema.test.ts` passes):
- `clients`: `z.array(z.object({ id: z.string().nonempty(), name: z.string().nonempty(), logo: z.string().nonempty() })).optional()`
  - `id`: sanitized slug (e.g., `'ritter-sport'`, `'landeshauptstadt-stuttgart'`)
  - `name`: clean accessible proper-noun label (never raw filename or extension, per `11-UI-SPEC.md` table: `Ritter Sport`, `Zermatt`, `Daimler`, `Porsche`, `Landeshauptstadt Stuttgart`, `Stadt Kornwestheim`, `Kärcher`, `Deutsche Nationalbibliothek`)
  - `logo`: sanitized `/notion/<slug>.<ext>` path returned by `registerAsset`
- `audioEmbeds`: `z.array(z.object({ id: z.string().nonempty(), provider: z.enum(['soundcloud', 'mixcloud']), title: z.string().nonempty(), embedUrl: z.string().nonempty(), externalUrl: z.string().nonempty() })).optional()`
  - Use non-numeric prefixed `id` values (`'soundcloud-playlist'`, `'mixcloud-diox-dj'`) so `tests/importer/pii.test.ts` never trips on 10-digit IDs outside URLs.
  - Note: Keep `EMBED_HOST_ALLOWLIST = new Set(['w.soundcloud.com', 'player-widget.mixcloud.com'])` exported from a tiny dependency-free helper (or defined in `importer/` and mirrored in the client runtime guard) so both importer and Vue component enforce HTTPS + exact hostname matching.

### Pattern 2: Deterministic Client Logo Extraction & Display Label Mapping
- In `importer/`, scan `# Key Clients: Our Success Stories` lines (`![alt](ref)`) and register each relative image via `registerAsset(ref, root.exportDir, ctx)`. Fail deterministically if the section disappears or has an unresolved image ref.
- Map known normalized filenames (without extensions) to proper-noun display labels inside the importer (matching `11-UI-SPEC.md` verbatim), with a clean title-case fallback if a new logo is later added to Notion. Zero filenames/extensions ever reach rendered `alt` attributes.
- Add `clients[].logo` to `referenced` in `importer/run.ts:173-196` right alongside `page.data.logo` and `page.data.images`.

### Pattern 3: Privacy-First Click-to-Load Audio Facade (`HomeLiveSets.vue`)
- Reuse the exact geometry and attributes specified in `11-UI-SPEC.md`:
  - Zero `<iframe>` nodes in the DOM on initial render (SSR, SSG, hydrated idle, and no-JS).
  - Allowlist check (`new URL(embed.embedUrl)`: `protocol === 'https:'` and hostname in `['w.soundcloud.com', 'player-widget.mixcloud.com']`) before rendering any `<iframe>`; invalid entries show inline `<UAlert>` or are skipped cleanly.
  - Validate `externalUrl` starts with `https://`.
  - Per-card reactive state: `idle` | `loading` | `loaded` | `error` (keyed by `embed.id`, so clicking SoundCloud loads **only** SoundCloud).
  - Fixed slot heights matching both facade and `<iframe>` (`h-[300px]` for SoundCloud; `h-[180px] sm:h-[120px]` for Mixcloud) so clicking causes zero CLS.
  - While `state === 'loading'`, overlay/render inline `<USkeleton>` filling the exact slot (`aria-busy="true"`, `motion-reduce:animate-none print:hidden`) and clear on `@load` (with an error fallback `<UAlert>` on `@error` or optional load timeout if blocked by tracker blockers).
  - `<iframe>` attributes: `sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"`, `referrerpolicy="strict-origin-when-cross-origin"`, `allow="autoplay; encrypted-media"`, `loading="lazy"`, `:title="embed.title"`.
  - Print state: hide facade buttons and `<iframe>` (`print:hidden`), show `<p class="hidden print:block text-xs text-toned">` referencing provider title/external link.
  - No-JS state: `#header` external `<UButton :to="embed.externalUrl" external target="_blank" rel="noopener noreferrer">` renders as a working `<a href>`.

### Pattern 4: Safe Per-Element Skeletons (SKEL-01) Without Breaking SSG / No-JS
**Key architectural decision:** Do NOT convert top-level `await useAsyncData(...)` calls in `HomeIntro`, `HomeSkills`, `HomeProjects`, `ImportedList`, `Timeline`, `About`, `Certifications`, or `cv.vue` to `lazy: true`! Under `nuxt generate` / SSR, `lazy: true` can prerender skeletons instead of real content, violating zero-CLS, SEO, and no-JS usability.

Instead, combine two clean, complementary mechanisms:
1. Keep `app/plugins/route-loading.client.ts` (`useState<boolean>('route-loading', () => false)`, `SHOW_DELAY_MS = 150`) and the standalone `sr-only` `role="status" aria-live="polite"` announcement region in `app/app.vue` — while **completely deleting** `[data-route-mask]` and `[data-testid="route-loading-skeleton"]`.
2. Add a small reusable inline skeleton wrapper/component set (e.g., `app/components/skeleton/SectionSkeleton.vue` or per-surface `<USkeleton>` branches matching `11-UI-SPEC.md` geometry) driven by `props.loading || status === 'pending' || routeLoading` (client-only for `routeLoading` so SSR/SSG/no-JS always output full real content!).
   - **Important nuance on `routeLoading` vs `pageTransition: { mode: 'out-in' }`:** When a user clicks a slow link (e.g., `/en` → `/en/about` delayed 1200ms), `router.beforeEach` fires and sets `routeLoading = true` after 150ms while the current page is still mounted. Rendering inline `<USkeleton>` placeholders inside the owning section/card components when `routeLoading` is `true` (client-side only, never hiding layout geometry or altering outer box heights) gives immediate contextual feedback matching each element's exact geometry, zero fixed full-screen mask, zero flash on fast/prefetched navigations (`SHOW_DELAY_MS = 150`), and clear `aria-busy="true"` + `sr-only` `t('global.section_loading')`!
   - When `status === 'pending'` occurs on reactive client refetches (e.g., locale or slug switches), the exact same inline `<USkeleton>` branch covers the pending state.
   - Note: Wait — make sure toggling `routeLoading` on the outgoing page does NOT break `tests/e2e/motion.spec.ts` or cause massive visual jump on `Home.vue` when clicking a nav link; keep container heights locked (`min-h-*` or matching rendered element geometry per `11-UI-SPEC.md`) and verify zero CLS and `motion-reduce:animate-none print:hidden`.

### Pattern 5: Client Logo Plates Across All 8 Themes & Print
- Use the exact classes from `11-UI-SPEC.md`:
  - Grid: `grid grid-cols-2 gap-4 sm:grid-cols-4 print:grid-cols-4 print:gap-2` (rendered as `<ul>` / `<li>`, NOT `<ol>`).
  - Plate: `flex h-24 items-center justify-center rounded-xl border border-default bg-white p-4 ring-1 ring-black/5 print:break-inside-avoid print:border-neutral-300 print:bg-white print:shadow-none print:ring-0` with `data-testid="client-logo-plate"`.
  - Image: `max-h-14 w-auto max-w-full object-contain`, `loading="lazy"`, `decoding="async"`, explicit intrinsic `width`/`height` (or fixed `h-24` plate box). Use `<NuxtImg>` (or `ZoomableImage` with `:zoomable="false"`) so subpath `baseURL` and IPX WebP optimization work seamlessly. Note: check `dnb.webp` (`hasAlpha: yes`) on `#ffffff` plate — crisp across all 8 themes (`dracula`, `catppuccin-mocha`, `catppuccin-macchiato`, `catppuccin-frappe`, `catppuccin-latte`, `neo`, `light`, `dark`) [VERIFIED: app/utils/themes.ts:1-145].

### Anti-Patterns to Avoid
- **Hardcoding client logo arrays or audio URLs in Vue components** — violates D-01 and D-03.
- **Hand-copying the 8 images into `public/notion/`** — wiped on next `resetGenerated()` in `importer/write.ts:37-40`.
- **Rendering `<iframe>` elements before explicit user click** — violates D-04 / DSGVO / `datenschutz.vue`.
- **Including `indify.co` Life Progress widget** — out of scope and excluded from embed allowlist (`11-UI-SPEC.md`).
- **Using `lazy: true` on SSG page `useAsyncData` calls** — causes `nuxt generate` to prerender skeletons instead of real content.
- **Using `data-testid="zoomable-image-trigger"` or `data-testid="experience-logo-badge"` or `<ol>` in `HomeKeyClients.vue`** — breaks existing assertions in `tests/e2e/portfolio.spec.ts:42-53`.
- **Putting a bare `1631144494` string in frontmatter outside an `https://` URL** — triggers false positive in `tests/importer/pii.test.ts:21`.
- **Adding `v-if` to the root element of `app/pages/cv.vue`** — fails `tests/unit/transitions.test.ts:112-123`.
- **Using off-scale `gap-3`/`space-y-3`/`p-3` in new Phase 11 components** — violates `11-UI-SPEC.md` spacing contract (`ml-1.5` and `size-3` allowed ONLY inside `Timeline.vue` skeleton mirror).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Loading placeholder UI | Custom CSS shimmer keyframes / div spinners | Nuxt UI `<USkeleton>` with `animate-pulse motion-reduce:animate-none print:hidden` | Already bundled, theme-aware (`bg-accented`), consistent with `AssistantChatSkeleton.vue` and `ImageLightbox.vue` |
| Asset path decoding, NFC normalization & traversal safety | Custom `path.join` / regex resolver | `registerAsset()` in `importer/assets.ts` + `resolveAsset()` / `sanitiseSegment()` in `importer/slug.ts` | Handles macOS NFD/NFC filenames, URL decoding, collisions, and directory traversal prevention |
| Local image optimization & `baseURL` prefixing | Manual `<img>` string concatenation | `ZoomableImage` (`:zoomable="false"`) or `<NuxtImg>` + `useAssetPath()` | Matches `ExperienceTimelineItem.vue`, handles GitHub Pages subpath `baseURL` and IPX WebP |
| Frontmatter validation | Manual property checks in importer | `frontmatterSchema` in `schemas/content-frontmatter.ts` | Single Zod schema shared by importer and `content.config.ts` (MODEL-01) |
| Embed host validation | Substring matching (`.includes('soundcloud')`) | `new URL(raw)` checking `protocol === 'https:'` AND exact `hostname` in allowlist `Set` | Prevents bypasses like `https://evil.com/?w.soundcloud.com` or `javascript:` URLs |
| Print/reduced-motion overrides | JS listeners toggling skeleton classes | Tailwind `motion-reduce:animate-none print:hidden` + existing `main.css` media blocks | Works even with JS disabled and during native print preview |

## Common Pitfalls

### Pitfall 1: Asset Pruning Deletes All 8 Client Logos
**What goes wrong:** `importer/run.ts:173-196` builds a `referenced` set from `page.body`, `page.data.logo`, and `page.data.images`, then deletes every other key from `ctx.assets` before calling `copyAsset`.
**Why it happens:** The new `clients[].logo` frontmatter field is invisible to the existing pruning loop.
**How to avoid:** Add a loop collecting `client.logo` (when string starts with `/notion/`) into `referenced` in `importer/run.ts`.
**Warning signs:** `content/en/profile/profile.md` lists `/notion/ritter-sport.webp` etc., while `tests/importer/integrity.test.ts` fails with missing files under `public/notion/`.

### Pitfall 2: Underscore-to-Hyphen Filename Sanitization
**What goes wrong:** Code or tests assume `/notion/landeshauptstadt_stuttgart_logo.jpeg`, whereas `sanitiseSegment` in `importer/slug.ts:27-32` outputs `/notion/landeshauptstadt-stuttgart-logo.jpeg`.
**Why it happens:** `slug()` replaces all non-alphanumeric runs (`_`) with `-`.
**How to avoid:** Always read `logo` directly from the imported frontmatter data returned by `registerAsset`; assert sanitized `/notion/` paths in tests.
**Warning signs:** 404 on Stuttgart logo in browser/Playwright while the other 7 logos load fine.

### Pitfall 3: PII Scanner False Positive on 10-Digit SoundCloud Playlist ID
**What goes wrong:** `tests/importer/pii.test.ts:21` runs `/\b\d{10,}\b/g` after stripping `https://...` URLs. Storing `playlistId: '1631144494'` or `id: '1631144494'` in frontmatter fails CI as a suspected phone number.
**Why it happens:** SoundCloud playlist ID `1631144494` is exactly 10 digits.
**How to avoid:** Keep `1631144494` exclusively inside `https://w.soundcloud.com/...` URLs and use descriptive slug IDs (`'soundcloud-playlist'`, `'mixcloud-diox-dj'`).
**Warning signs:** `tests/importer/pii.test.ts` fails on `content/en/profile/profile.md` and `content/de/profile/profile.md`.

### Pitfall 4: Top-Level `await useAsyncData` vs `lazy: true` in Static Generation
**What goes wrong:** Switching `useAsyncData` to `lazy: true` causes `nuxt generate` to bake skeleton markup into static HTML (breaking SEO, initial paint, and no-JS). Conversely, keeping top-level `await` with no `routeLoading` hook means `status === 'pending'` never visibly renders during client-side route transitions.
**How to avoid:** Keep top-level `await useAsyncData` for SSG fidelity. Render inline `<USkeleton>` placeholders for client-side `status === 'pending'` (reactive switches) AND client-side `routeLoading` (slow in-flight navigations after `SHOW_DELAY_MS = 150`).
**Warning signs:** `curl http://127.0.0.1:4173/en` HTML contains `animate-pulse` or `sr-only` loading text instead of actual bio/skills/projects.

### Pitfall 5: `playwright.config.ts` `testMatch` Excludes New Specs from `reduced-motion` and `no-js`
**What goes wrong:** D-07 asks for E2E coverage across desktop, mobile, reduced-motion, and no-js, but `playwright.config.ts:43,52` restricts `reduced-motion` and `no-js` to `/(?:motion|discovery-tour|command-palette)\.spec\.ts/`.
**How to avoid:** Either place the new client-logo/live-set assertions in `tests/e2e/motion.spec.ts` or add the new spec filename(s) to both `testMatch` regexes in `playwright.config.ts` (and gate JS-only click tests when `testInfo.project.name === 'no-js'`).

### Pitfall 6: `Home.vue` Existing E2E Selector Assumptions
**What goes wrong:** `tests/e2e/portfolio.spec.ts:42-53` asserts exactly 1 `zoomable-image-trigger`, exactly 3 `section ol > li`, and exactly 3 `[data-testid="experience-logo-badge"]` on `/en`.
**How to avoid:** Use `<ul>` for `HomeKeyClients.vue` and `HomeLiveSets.vue`, use `data-testid="client-logo-plate"`, and keep client logo images non-zoomable (`:zoomable="false"` or `<NuxtImg>`).

### Pitfall 7: `importer/run.ts` Splitting `# Key Clients` / `# Projects` Changes `splitRoot` Contract
**What goes wrong:** Adding `# Key Clients` or `# Projects` to `split.ts`'s `MAP` breaks `tests/importer/importer.test.ts:74` (`['skills', 'certifications', 'experience', 'education']`).
**How to avoid:** Keep `split.ts`'s `MAP` unchanged; extract client logos and `### My Sound` embeds via dedicated functions invoked in `importer/run.ts` and attach them to `profile.data`. Also check `import-report.md` stays deterministic and run `pnpm check:idempotent`.

### Pitfall 8: Existing `nuxt.config.ts` / Vercel Security & Print CSS Interaction
**What goes wrong:** Confirm `nuxt.config.ts` has no blocking `Content-Security-Policy` `frame-src` (verified: no CSP header is set in `nuxt.config.ts` or `vercel.json`). In `app/assets/style/main.css:561-594`, `@media print` sets `html`/`body` background to white and hides `nav[aria-label="Primary"], footer, [data-print-hide]`, leaving `.bg-white` logo plates intact. Keep `print:hidden` on skeletons, facade buttons, and `<iframe>` elements.

## Code Examples

### 1. Safe Host-Allowlisted Embed Parser (`importer/profile.ts` or `importer/media.ts`)
```ts
// Offline, dependency-free URL validation (mirrors client runtime guard).
const ALLOWED_EMBED_HOSTS = new Map<string, 'soundcloud' | 'mixcloud'>([
  ['w.soundcloud.com', 'soundcloud'],
  ['player-widget.mixcloud.com', 'mixcloud'],
])

export function parseAudioEmbed(rawUrl: string): AudioEmbed | null {
  let url: URL
  try {
    url = new URL(rawUrl.trim())
  }
  catch {
    return null
  }
  if (url.protocol !== 'https:') return null
  const provider = ALLOWED_EMBED_HOSTS.get(url.hostname.toLowerCase())
  if (!provider) return null

  if (provider === 'mixcloud') {
    const feed = url.searchParams.get('feed') ?? ''
    if (!feed.startsWith('/')) return null
    const handle = feed.replace(/^\/+|\/+$/g, '') || 'diox_dj'
    return {
      id: `mixcloud-${handle.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`,
      provider,
      title: 'Mixcloud Live Sets',
      embedUrl: url.toString(),
      externalUrl: `https://www.mixcloud.com/${handle}/`,
    }
  }

  return {
    id: 'soundcloud-playlist',
    provider,
    title: 'SoundCloud Playlist',
    embedUrl: url.toString(),
    // Derived strictly from the Notion export URL (no fabricated user handle).
    externalUrl: url.toString(),
  }
}
```

### 2. Asset Retention in `importer/run.ts`
```ts
if (Array.isArray(page.data.clients)) {
  for (const client of page.data.clients) {
    if (client && typeof client.logo === 'string' && client.logo.startsWith('/notion/')) {
      referenced.add(client.logo.slice('/notion/'.length))
    }
  }
}
```

### 3. Inline Per-Element Skeleton Convention (`11-UI-SPEC.md`)
```vue
<div
  v-if="showSkeleton"
  aria-busy="true"
  class="flex w-full flex-col gap-4"
  data-testid="section-skeleton-clients"
>
  <span
    role="status"
    aria-live="polite"
    class="sr-only"
  >{{ t('global.section_loading') }}</span>
  <USkeleton
    as="span"
    role="presentation"
    aria-hidden="true"
    class="block h-8 w-40 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
  />
  <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
    <USkeleton
      v-for="n in 8"
      :key="n"
      as="span"
      role="presentation"
      aria-hidden="true"
      class="block h-24 w-full animate-pulse rounded-xl bg-accented motion-reduce:animate-none print:hidden"
    />
  </div>
</div>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Fixed full-screen `[data-route-mask]` overlay covering viewport | Inline contextual `<USkeleton>` shapes inside owning sections + `sr-only` polite status region | Phase 11 (SKEL-01) | Zero blocking overlay, exact content geometry, zero CLS |
| Direct eager third-party `<iframe>` embeds | Click-to-load DSGVO facade with allowlist + sandbox + external fallback link | Phase 11 (SOUND-01) | Zero third-party requests before explicit consent |
| Unmapped `# Key Clients` & `### My Sound` dropped in `import-report.md` | Deterministic extraction into `profile` frontmatter + `public/notion/` | Phase 11 (CLNT-01, SOUND-01) | Single Notion source of truth preserved |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | No canonical `https://soundcloud.com/<user>/sets/<slug>` permalink exists in `notion-export/`, so using the Notion `w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/1631144494&...` URL as `externalUrl` is acceptable until the owner supplies a public permalink | Architecture Patterns / Code Examples | Low — link opens a playable SoundCloud view in a new tab; owner can replace with prettier `soundcloud.com` URL later |
| A2 | Using `routeLoading` (`useState('route-loading')`) on client-side slow navigations alongside `status === 'pending'` satisfies SKEL-01 without switching SSG `useAsyncData` to `lazy: true` | Architecture Patterns Pattern 4 | Medium — planner should confirm the exact slow-nav visual UX (showing inline skeletons on the mounted page sections during the 150ms+ route-payload wait vs skeleton fallback wrapper inside `NuxtPage`) |
| A3 | `ZoomableImage` (`:zoomable="false"`) renders all 8 client logo formats (`.webp`, `.jpeg`, `.jpg`) cleanly via IPX on both Vercel and GitHub Pages subpath builds | Architecture Patterns Pattern 5 | Low — matches `ExperienceTimelineItem.vue` pattern already verified in `tests/e2e/portfolio.spec.ts` |

## Open Questions

1. **SoundCloud `externalUrl` permalink — RESOLVED (Plan `11-01`, `11-02`):**
   - What we know: `notion-export/` only provides `https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/1631144494&...`. For Mixcloud, `https://www.mixcloud.com/diox_dj/` is deterministically derived from `feed=%2Fdiox_dj%2F`.
   - Resolution: Use the validated Notion SoundCloud URL deterministically as `externalUrl` in the importer (no fabricated user handle); owner can optionally supply a vanity permalink via override later.
2. **Client logo legal clearance (pre-existing Phase 6 item) — PENDING (owner/legal per-logo decision required):**
   - What we know: `scripts/check-phase6.sh:330` and `STATE.md` note owner sign-off for client/employer/logo NDA clearance in `PUBLISH-CHECKLIST.md`, but tracking is not confirmation: UAT gap G-11-2 is failed/major, `.planning/debug/owner-logo-display-clearance.md` names this note a root cause, and `STATE.md` records that owner/legal clearance was not granted with `stop-requirements` selected at Plan 11-07 Task 2.
   - Resolution: Pending. Clearance remains unresolved until the site owner and legal owner record an explicit per-logo `approve-public-advertising` decision (with evidence reference, decision date, and owner/legal initials) for each of the eight logos; any remove or anonymize response returns the scope to requirements planning. Implement CLNT-01 per D-01/D-02 without treating Phase 6 tracking, checklist presence, or this research note as approval; owner public-display sign-off remains tracked in Phase 6 `PUBLISH-CHECKLIST.md` and `11-VALIDATION.md` Manual-Only Verifications.
3. **`import-report.md` dropped heading expectation — RESOLVED (Plan `11-01`):**
   - What we know: After extracting `# Key Clients: Our Success Stories` and `### My Sound`, asset count rises from `26` to `34`. `# Projects` still contains `## Life Progress` (`indify.co`) and CSV links.
   - Resolution: Keep `importer/split.ts` `MAP` unchanged so `tests/importer/importer.test.ts:74` remains green; let `formatReport` deterministically report `34 asset(s)` and verify idempotency.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Nuxt, Vitest, Playwright, scripts | ✓ | `v26.15.1` | — |
| pnpm | Scripts, `import:notion`, `check:idempotent` | ✓ | `13.0.0-alpha.0` | — |
| Vitest | Unit & importer tests | ✓ | `5.1.2` | — |
| Playwright | E2E tests across 4 projects | ✓ | `1.66.0` | — |
| `sips` (macOS) | Image dimension verification (already run) | ✓ | system | — |

**Missing dependencies with no fallback:** None.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest `5.1.2` (`environment: 'node'`) + Playwright `1.66.0` |
| Config files | `vitest.config.ts` (`include: ['tests/**/*.test.ts', 'tests/assistant/**/*.spec.ts']`), `playwright.config.ts` (`projects: desktop, mobile, reduced-motion, no-js`) |
| Quick run command | `pnpm test -- tests/importer/ tests/unit/transitions.test.ts` |
| Full suite command | `pnpm import:notion && pnpm check:idempotent && pnpm test && pnpm typecheck && pnpm lint && pnpm generate && pnpm test:e2e` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CLNT-01 | Importer extracts all 8 client logos with proper-noun labels, sanitizes `landeshauptstadt_stuttgart_logo.jpeg` -> `landeshauptstadt-stuttgart-logo.jpeg`, keeps them past asset pruning, propagates to DE `profile.md`, passes PII/integrity/idempotency | unit / importer | `pnpm vitest run tests/importer/profile.test.ts tests/importer/integrity.test.ts tests/importer/pii.test.ts tests/importer/schema.test.ts` | Extend existing (Wave 0 gap: new assertions) |
| CLNT-01 | All 8 logos render on `/en` and `/de` with `naturalWidth > 0`, proper `alt` text (no filenames), `#ffffff` plates legible across themes (`dracula`, `neo`, `light`, `dark`, `catppuccin-latte`), no horizontal overflow at 375px, clean 4-column print grid, and zero regression on `portfolio.spec.ts` | E2E | `pnpm exec playwright test tests/e2e/portfolio.spec.ts tests/e2e/phase11.spec.ts` | ❌ Wave 0 (`tests/e2e/phase11.spec.ts`) |
| SOUND-01 | Importer extracts SoundCloud (`w.soundcloud.com`) & Mixcloud (`player-widget.mixcloud.com`), excludes `indify.co`, rejects disallowed hosts, avoids bare 10-digit IDs outside URLs | unit / importer | `pnpm vitest run tests/importer/profile.test.ts tests/importer/pii.test.ts tests/unit/audio-embeds.test.ts` | ❌ Wave 0 (`tests/unit/audio-embeds.test.ts`) |
| SOUND-01 | Initial load of `/en` and `/de` mounts **0** `<iframe>` elements and triggers **0** network requests to `soundcloud.com` / `mixcloud.com`; clicking `audio-embed-load-soundcloud` mounts only SoundCloud sandboxed iframe with fixed 300px height (zero CLS) and `Unload player`; `datenschutz` mentions consent-gated players; no-JS renders usable external `<a>` links with zero stuck skeletons; print hides facades/iframes | E2E | `pnpm exec playwright test tests/e2e/phase11.spec.ts --project=desktop --project=mobile --project=reduced-motion --project=no-js` | ❌ Wave 0 (`tests/e2e/phase11.spec.ts` + add to `playwright.config.ts` `testMatch`) |
| SKEL-01 | `[data-route-mask]` and `[data-testid="route-loading-skeleton"]` are absent across all routes; `route-loading.client.ts` retains delayed `useState('route-loading')` without `page:view-transition:start`; standalone `sr-only` polite live region exists; slow nav triggers inline contextual `<USkeleton>` with `aria-busy="true"`, fast nav does not flash, `reduced-motion` disables pulse animation (`animation-name: none`), `print` hides all skeletons | unit + E2E | `pnpm vitest run tests/unit/transitions.test.ts && pnpm exec playwright test tests/e2e/motion.spec.ts` | ✅ Migrate `tests/e2e/motion.spec.ts` |
| D-06 | 100% EN/DE i18n parity for new `global` / `legal` keys; deterministic offline re-import | unit + shell | `pnpm check:idempotent && pnpm vitest run tests/unit/` | ✅ Existing |

### Sampling Rate
- **Per task commit:** `pnpm vitest run tests/importer/ tests/unit/` (fast, < 5s) + `pnpm lint` on changed files
- **Per wave merge:** `pnpm typecheck && pnpm generate && pnpm exec playwright test tests/e2e/motion.spec.ts tests/e2e/portfolio.spec.ts tests/e2e/phase11.spec.ts`
- **Phase gate:** Full suite green (`pnpm check:idempotent` after committing generated outputs, `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm generate`, `pnpm test:e2e`) before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `tests/unit/audio-embeds.test.ts` — unit tests for embed host allowlist, scheme guard, Mixcloud `externalUrl` derivation, `indify.co` exclusion, and EN/DE i18n parity for Phase 11 keys
- [ ] `tests/e2e/phase11.spec.ts` — E2E coverage for Key Client logos (EN/DE, themes, 375px mobile overflow, print) and Live Sets click-to-load facades (zero third-party requests before click, single-provider mount, unload, zero CLS, no-JS fallback, print hiding, `datenschutz` copy)
- [ ] `playwright.config.ts` — include `phase11` in `reduced-motion` and `no-js` `testMatch` regexes
- [ ] Update `tests/importer/profile.test.ts`, `tests/importer/schema.test.ts`, and `tests/e2e/motion.spec.ts` (remove `[data-route-mask]` assertions, verify inline skeletons)

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | Public static portfolio, no auth added |
| V3 Session Management | no | No sessions added |
| V4 Access Control | no | Public content only |
| V5 Input Validation | yes | Shared Zod schema (`schemas/content-frontmatter.ts`) validates imported frontmatter; strict HTTPS + exact hostname allowlist (`w.soundcloud.com`, `player-widget.mixcloud.com`) in both importer and client runtime |
| V6 Cryptography | no | Existing `crypto.createHash('sha256')` in `importer/assets.ts` untouched |
| V14 Configuration / Third-Party Framing | yes | Click-to-load consent gate (zero third-party calls before click), `sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"`, `referrerpolicy="strict-origin-when-cross-origin"`, `rel="noopener noreferrer"` on external links |

### Known Threat Patterns for This Stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Arbitrary iframe injection / malicious embed URL from Notion export | Tampering / Spoofing | Exact hostname `Set` allowlist + `protocol === 'https:'` enforced in both `importer/` and runtime Vue component |
| Unconsented third-party tracking on page load (GDPR / DSGVO violation) | Information Disclosure | Click-to-load facade keeps DOM free of `<iframe>` until explicit user click; updated EN/DE `legal.datenschutz.external_links.body` |
| PII leak (phone number) or scanner regression | Information Disclosure | `importer/contact-allowlist.json` untouched (no phone); SoundCloud 10-digit ID stays strictly inside `https://` URL |
| Path traversal in logo assets | Tampering | Reuse `resolveAsset()` in `importer/slug.ts` (already enforces `isInside(exportRoot, target)`) |
| Clickjacking / reverse-tabnabbing via external links | Spoofing | `rel="noopener noreferrer"` on `target="_blank"` external links; sandboxed `<iframe>` |

## Sources

### Primary (HIGH confidence — verified directly in repository this session)
- `notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md` (lines 420–515)
- `.planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-CONTEXT.md`
- `.planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-UI-SPEC.md`
- `schemas/content-frontmatter.ts`, `content.config.ts`
- `importer/cli.ts`, `importer/run.ts`, `importer/split.ts`, `importer/profile.ts`, `importer/assets.ts`, `importer/write.ts`, `importer/overrides.ts`, `importer/slug.ts`, `importer/corpus.ts`, `importer/llms.ts`, `importer/experience.ts`, `importer/report.ts`, `importer/contact-allowlist.json`, `importer/overrides/de/profile/profile.md`
- `import-report.md`, `package.json`, `nuxt.config.ts`, `vercel.json`, `vitest.config.ts`, `playwright.config.ts`, `scripts/check-idempotent.sh`, `scripts/serve-static.mjs`
- `app/app.vue`, `app/plugins/route-loading.client.ts`, `app/plugins/aos-refresh.client.ts`, `app/components/content/Home.vue`, `app/components/content/About.vue`, `app/components/about/Certifications.vue`, `app/components/home/{Intro,Skills,ExperienceTeaser,Projects,Social}.vue`, `app/components/project/{ImportedList,Detail}.vue`, `app/components/experience/{Timeline,TimelineItem}.vue`, `app/components/{LoadingSpinner,AssistantChatSkeleton,ImageLightbox,ZoomableImage}.vue`, `app/pages/{cv,datenschutz,experience,[...slug]}.vue`, `app/pages/{works,writing}/{index,[slug]}.vue`, `app/composables/{useImported,useAssetPath}.ts`, `app/utils/{themes,imageOptimization}.ts`, `app/assets/style/main.css`
- `i18n/locales/messages.ts`, `i18n/locales/{en,de}/{global,legal}.json`
- `tests/importer/{importer,integrity,profile,pii,phase4-sections,phase4-composable,overrides,report,schema}.test.ts`, `tests/unit/{transitions,importer-public-text}.test.ts`, `tests/e2e/{motion,portfolio,themes,helpers}.spec.ts`
- `sips` image probe on all 8 client logo files in `notion-export/Markus Wagner’s Portfolio/`

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — verified from `package.json` and local CLI versions; zero new packages
- Architecture & codebase audit: HIGH — every cited file read directly this session with verbatim line quotes
- Pitfalls & test impact: HIGH — discovered directly in `importer/run.ts`, `importer/slug.ts`, `tests/importer/pii.test.ts`, `tests/e2e/portfolio.spec.ts`, `tests/e2e/motion.spec.ts`, `playwright.config.ts`, and `tests/unit/transitions.test.ts`

**Research date:** 2026-12-28
**Valid until:** 2027-01-27 (stable internal repo stack)
