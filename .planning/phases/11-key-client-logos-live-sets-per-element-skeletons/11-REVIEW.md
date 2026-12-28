---
phase: 11-key-client-logos-live-sets-per-element-skeletons
reviewed_at: 2026-12-28T00:58:50Z
base: 18b3acb
head: 85f605c
findings_count: 14
blockers: 0
warnings: 8
infos: 6
status: issues_found
files_reviewed: 27
files_reviewed_list:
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
  - i18n/locales/de/global.json
  - i18n/locales/de/legal.json
  - i18n/locales/en/global.json
  - i18n/locales/en/legal.json
  - importer/profile.ts
  - importer/run.ts
  - playwright.config.ts
  - schemas/content-frontmatter.ts
  - tests/e2e/motion.spec.ts
  - tests/e2e/phase11.spec.ts
  - tests/importer/profile.test.ts
  - tests/importer/schema.test.ts
  - tests/unit/audio-embeds.test.ts
---

# Phase 11: Code Review Report

**Reviewed:** 2026-12-28T00:58:50Z
**Base..Head:** `18b3acb..85f605c`
**Depth:** standard
**Files Reviewed:** 27
**Status:** issues_found

## Summary

Reviewed all 27 Phase 11 changed files covering Key Client logos (`HomeKeyClients`), GDPR click-to-load audio embeds (`HomeLiveSets`, `app/utils/audioEmbeds.ts`), Notion importer extraction and schema updates (`importer/profile.ts`, `importer/run.ts`, `schemas/content-frontmatter.ts`), per-element inline skeletons across home/about/experience/project/CV views, EN/DE i18n and privacy policy copy, Playwright config, and unit/E2E tests.

Also verified cross-file integrations (`importer/slug.ts`, `importer/assets.ts`, `app/utils/imageOptimization.ts`, `app/components/ZoomableImage.vue`, `app/plugins/route-loading.client.ts`, `app/assets/style/main.css`, `app/pages/works/[slug].vue`, `app/pages/writing/[slug].vue`, `content/en/profile/profile.md`, `content/de/profile/profile.md`, and Nuxt UI `Alert.vue` confirming `role="alert"` is forwarded).

Note: `~/.gemini/antigravity/gsd-core/references/necessity-review.md` was unreadable (not present on disk), so necessity classification and the `necessity:` frontmatter field are omitted.

**What holds up well:**
- GDPR click-to-load gating is solid on initial load: zero `<iframe>` elements are mounted and zero SoundCloud/Mixcloud requests fire until explicit click, and both EN/DE `legal.json` disclose the click-consent transfer.
- Asset resolution in `importer/profile.ts` routes through `registerAsset` / `resolveAsset`, rejecting path traversal outside `exportDir` and non-local refs.
- `UAlert` renders a single `<Primitive>` root in Nuxt UI v4.13.3, so `role="alert"` lands directly on the alert container.
- Focus rings (`:focus-visible` 2px outline with `forced-colors` support) and `motion-reduce:animate-none` / `print:hidden` skeleton guards are consistently applied.
- Phase 11 Vitest unit tests (`audio-embeds.test.ts`, `profile.test.ts`, `schema.test.ts`) pass (26/26).

**Key concerns:**
- No blockers found.
- 8 **WARNING**s covering: unreachable iframe `@error` recovery with infinite loading skeleton, incomplete runtime allowlist checks in `resolveSafeAudioEmbed`, quoted `//` bypass in the importer's fail-closed scanner, hardcoded SoundCloud `id` / API-endpoint print URL / Mixcloud `'diox_dj'` fallback, 7 simultaneous `aria-live="polite"` announcements plus blank-print risk during slow navigation, `HomeLiveSets` skeleton stacking order and lost keyboard focus on Load/Unload, `allow-popups-to-escape-sandbox` least-privilege hardening, and `loading="lazy"` on Key Client logos affecting immediate print.
- 6 **INFO**s covering localized embed titles, orphaned separators, unused prop/i18n keys, duplicated skeleton boilerplate, and minor importer/test hygiene.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: Unreachable `@error` handler and missing load timeout on cross-origin `<iframe>`

**Classification:** WARNING
**File:** `app/components/home/LiveSets.vue:262-288` (also evidenced in `tests/e2e/phase11.spec.ts:199-203`)
**Issue:** When the user clicks "Load {provider} player", `stateOf(embed.id)` transitions to `'loading'` and only leaves that state via `@load` (`onEmbedLoaded`) or `@error` (`onEmbedError`). As acknowledged in `tests/e2e/phase11.spec.ts:199-200`, browsers do **not** fire native DOM `error` events on cross-origin or aborted `<iframe>` navigations. With no timeout fallback in `loadEmbed`, any blocked host (ad-blocker, privacy extension, firewall, DNS failure, offline) leaves the error `UAlert` unreachable in production and traps the slot on an infinite pulsing skeleton (`aria-busy="true"`).
**Fix:** Add a per-embed timeout timer in `loadEmbed` that transitions `'loading'` → `'error'` if `@load` never fires, and clear timers in `onEmbedLoaded`, `onEmbedError`, `unloadEmbed`, and `onBeforeUnmount`.

```ts
const LOAD_TIMEOUT_MS = 10_000
const loadTimers = new Map<string, ReturnType<typeof setTimeout>>()

function clearLoadTimer(id: string) {
  const timer = loadTimers.get(id)
  if (timer) {
    clearTimeout(timer)
    loadTimers.delete(id)
  }
}

function loadEmbed(id: string) {
  clearLoadTimer(id)
  embedStates.value = { ...embedStates.value, [id]: 'loading' }
  loadTimers.set(id, setTimeout(() => {
    loadTimers.delete(id)
    if (stateOf(id) === 'loading') {
      embedStates.value = { ...embedStates.value, [id]: 'error' }
    }
  }, LOAD_TIMEOUT_MS))
}

onBeforeUnmount(() => {
  for (const timer of loadTimers.values()) clearTimeout(timer)
  loadTimers.clear()
})
```

### WR-02: `resolveSafeAudioEmbed` runtime guard gaps (`externalUrl` host, `provider` mismatch, paths/ports/userinfo, untrimmed return)

**Classification:** WARNING
**File:** `app/utils/audioEmbeds.ts:23-35, 40-52, 111-119`
**Issue:** `resolveSafeAudioEmbed` is documented as the runtime trust-boundary guard before rendering any iframe or external link, but:
1. `isSafeExternalHttpsUrl` (lines 40–52) checks only `url.protocol === 'https:'` — any arbitrary HTTPS host (e.g. a phishing domain if frontmatter is edited manually or via Nuxt Studio) passes and is rendered under the label `"Open on SoundCloud"` / `"Open on Mixcloud"`.
2. `resolveSafeAudioEmbed` (lines 111–119) does not verify that `embed.provider` matches the provider mapped from `embed.embedUrl`'s hostname.
3. `isAllowedAudioEmbedUrl` (lines 23–35) permits embedded credentials (`user:pass@`), non-default ports (`:8443`), and arbitrary paths rather than constraining embeds to `/player` (SoundCloud) and `/widget/iframe` (Mixcloud).
4. `resolveSafeAudioEmbed` validates trimmed strings but returns the untrimmed `embed.embedUrl` and `embed.externalUrl`.
**Fix:** Enforce exact provider-host matching, expected embed path prefix, empty `username`/`password`/`port`, allowlisted external hosts (`soundcloud.com`, `www.soundcloud.com`, `w.soundcloud.com`, `mixcloud.com`, `www.mixcloud.com`), and return normalized `url.toString()` values.

```ts
const ALLOWED_EXTERNAL_HOSTS: Readonly<Record<AudioEmbedProvider, ReadonlySet<string>>> = {
  soundcloud: new Set(['soundcloud.com', 'www.soundcloud.com', 'w.soundcloud.com']),
  mixcloud: new Set(['mixcloud.com', 'www.mixcloud.com']),
}

const ALLOWED_EMBED_PATHS: Readonly<Record<AudioEmbedProvider, string>> = {
  soundcloud: '/player/',
  mixcloud: '/widget/iframe/',
}

function parseStrictHttps(rawUrl: string): URL | null {
  const trimmed = rawUrl.trim()
  if (!trimmed || trimmed.startsWith('//')) return null
  try {
    const url = new URL(trimmed)
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null
    return url
  }
  catch {
    return null
  }
}
```

### WR-03: Importer `My Sound` scanner misses quoted/attribute-embedded protocol-relative (`//`) URLs

**Classification:** WARNING
**File:** `importer/profile.ts:124-126`
**Issue:** The fail-closed protocol-relative URL scan uses `/(?:^|[\s(])(\/\/[^\s)\]]+)/g`, which requires start-of-string, whitespace, or `(` before `//`. A quoted or HTML-attribute value such as `<iframe src="//evil.example/embed"></iframe>` or `'//evil.example'` is preceded by `"`, `'`, or `=`, so none of the three regexes match it and it bypasses the fail-closed check silently instead of throwing.
**Fix:** Expand the preceding boundary class to include quotes and `=`:

```ts
for (const match of withoutLinks.matchAll(/(?:^|[\s("'=<>])(\/\/[^\s)"'<>[\]]+)/g)) {
  addCandidate(match[1]!)
}
```

### WR-04: `parseAudioEmbed` hardcodes SoundCloud `id`, emits widget/API URLs for SoundCloud links/print fallback, and defaults empty Mixcloud feeds to `'diox_dj'`

**Classification:** WARNING
**File:** `app/utils/audioEmbeds.ts:78-105`, `importer/profile.ts:132-134`, `app/components/home/LiveSets.vue:72-85`
**Issue:** Three correctness issues in URL normalization:
1. Every SoundCloud embed gets the constant `id: 'soundcloud-playlist'` (`app/utils/audioEmbeds.ts:99`). If a second distinct SoundCloud playlist/track is added under `### My Sound`, `seenEmbedIds.has(parsed.id)` in `importer/profile.ts:132` silently drops it.
2. SoundCloud `externalUrl` is set to the widget embed URL (`https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/1631144494&...`), and `printDisplayUrl` (`app/components/home/LiveSets.vue:72-85`) extracts the nested `url` parameter without checking `target.protocol === 'https:'` or host, rendering `api.soundcloud.com/playlists/1631144494` in print output (an API endpoint, not a user-readable web page).
3. Mixcloud (`app/utils/audioEmbeds.ts:83, 93`) falls back to the hardcoded handle `'diox_dj'` when `feed=/` instead of rejecting an empty feed, and interpolates `handle` directly into `externalUrl` without rejecting `..`, `?`, or `#` segments.
**Fix:** Reject empty or unsafe Mixcloud feeds (`!/^[a-z0-9_.-]+(?:\/[a-z0-9_.-]+)*$/i.test(handle)`), derive a deterministic non-numeric hash suffix for SoundCloud `id` (keeping the PII scanner happy while preserving distinct embeds), validate `target.protocol === 'https:'` in `printDisplayUrl`, and map/store a real `https://soundcloud.com/...` URL (or keep `w.soundcloud.com` display text without printing `api.soundcloud.com`).

### WR-05: 7 simultaneous `aria-live="polite"` announcements and blank-print risk during slow navigation

**Classification:** WARNING
**Files:** `app/app.vue:25-31`, `app/pages/cv.vue:209, 235`, `app/components/home/Intro.vue:56`, `app/components/home/Skills.vue:31`, `app/components/home/KeyClients.vue:40`, `app/components/home/Projects.vue:41`, `app/components/home/LiveSets.vue:109`, `app/components/content/About.vue:44`, `app/components/about/Certifications.vue:35`, `app/components/experience/Timeline.vue:43`, `app/components/project/Detail.vue:66`, `app/components/project/ImportedList.vue:86`
**Issue:**
1. Every section skeleton renders its own `<span role="status" aria-live="polite">{{ t('global.section_loading') }}</span>`. On `/en`, a slow navigation (>150 ms) flips the global `routeLoading` ref to `true` and mounts 6 section skeletons simultaneously alongside `app.vue`'s standalone `role="status" aria-live="polite"` region — triggering 7 concurrent polite screen-reader announcements (`"Loading page"` + 6× `"Loading section"`).
2. Because `v-show="!showSkeleton"` sets inline `style="display: none;"` on the already-loaded outgoing page content (including the active `HomeLiveSets` `<iframe>` and the entire CV sheet in `app/pages/cv.vue:235`), invoking Print during a slow transition hides the skeleton via `print:hidden` while leaving real content hidden by inline `display: none` (no `!important` print override exists in `app/assets/style/main.css`), printing a blank page.
**Fix:** Keep a single polite route-level announcement in `app.vue` (omit redundant `aria-live` inside route-loading skeletons; keep `aria-live` only for genuinely independent local fetches), and consider showing skeletons only while `status.value === 'pending'` (not replacing already-loaded outgoing page content), or add a print utility rule that forces real content visible under `@media print`.

### WR-06: `HomeLiveSets` skeleton stacked behind `<iframe>` and keyboard focus lost on Load/Unload

**Classification:** WARNING
**File:** `app/components/home/LiveSets.vue:180-191, 216-225, 266-287`
**Issue:**
1. Inside the shared `grid` cell (`col-start-1 row-start-1`), `<USkeleton>` (lines 266–272) precedes `<iframe>` (lines 279–287) with no `z-index` or `pointer-events-none`, and the iframe has no `opacity-0` while loading. The `<iframe>` paints on top of the skeleton, obscuring it during load.
2. Clicking "Load {provider} player" unmounts that button (inside `v-if="stateOf(embed.id) === 'idle'"`) and clicking "Unload player" unmounts the unload button (inside `v-if="stateOf(embed.id) !== 'idle'"`) without restoring focus, dropping keyboard and screen-reader focus to `<body>`.
**Fix:** Place `z-10 pointer-events-none` on the loading `<USkeleton>` (or hide the iframe with `opacity-0` until `stateOf(id) === 'loaded'`), and use template refs with `nextTick()` to move focus to the Unload button (or iframe) on load and back to the Load button on unload.

### WR-07: `HomeLiveSets` iframe `sandbox` includes `allow-popups-to-escape-sandbox`

**Classification:** WARNING
**File:** `app/components/home/LiveSets.vue:284`
**Issue:** The iframe uses `sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"`. Because the iframe is cross-origin, `allow-scripts allow-same-origin` cannot touch the parent DOM (though it does allow post-consent provider cookies/storage, typically needed by SoundCloud/Mixcloud widgets). However, `allow-popups-to-escape-sandbox` strips all sandbox restrictions from popups opened by the third-party embed.
**Fix:** Test whether SoundCloud and Mixcloud players function with `sandbox="allow-scripts allow-same-origin allow-popups"` (removing `allow-popups-to-escape-sandbox`). Since the card header already offers safe `target="_blank" rel="noopener noreferrer"` external links, drop `allow-popups-to-escape-sandbox` if not strictly required — or document the tested compatibility requirement in a brief inline comment.

### WR-08: `HomeKeyClients` uses `loading="lazy"` on logo plates, risking missing logos in immediate print

**Classification:** WARNING
**File:** `app/components/home/KeyClients.vue:85`
**Issue:** All 8 client logos set `loading="lazy"`. If a visitor opens `/en` or `/de` and prints immediately without scrolling down to the Key Clients section, browsers may defer fetching off-screen lazy images and print blank white plates.
**Fix:** Use `loading="eager"` for the small set of 8 client logos (or listen for `beforeprint` to switch to eager loading) so printed/PDF snapshots always render every logo. Also optionally add `!client.logo.includes('..')` to the `clients` filter (lines 9–16) for defense-in-depth alongside `sanitizeLocalImageSrc`.

## Info

### IN-01: Hardcoded English embed titles emitted to DE profile

**Classification:** INFO
**File:** `app/utils/audioEmbeds.ts:91, 101`, `content/de/profile/profile.md:43, 49`
**Issue:** `parseAudioEmbed` hardcodes `'Mixcloud Live Sets'` and `'SoundCloud Playlist'`, which `importer/run.ts` writes verbatim into both EN and DE `profile.md`. On `/de`, English titles appear under the German heading `"Mein Sound"`.
**Fix:** Localize fallback titles via i18n keys in `global.json` (keyed by provider) or keep `title` optional and resolve via `t(...)` in `LiveSets.vue`.

### IN-02: Orphaned stacked `<USeparator />` elements in `Home.vue` when conditional sections are empty

**Classification:** INFO
**File:** `app/components/content/Home.vue:31-49`
**Issue:** `HomeSkills`, `HomeKeyClients`, and `HomeLiveSets` hide themselves completely when empty and not loading, while `Home.vue` renders `<USeparator />` unconditionally between every pair of sections, causing adjacent double separators if any section has no data.
**Fix:** Move the leading/trailing separator into each conditional section or gate separators on section visibility.

### IN-03: Unused `loading` prop on `ProjectDetail.vue`

**Classification:** INFO
**File:** `app/components/project/Detail.vue:5, 19`
**Issue:** Neither `app/pages/works/[slug].vue` nor `app/pages/writing/[slug].vue` passes `:loading` to `<ProjectDetail>`.
**Fix:** Remove the unused prop or wire it to `status === 'pending'` from both callers.

### IN-04: Unused `clients.empty*` and `sound.empty*` i18n keys

**Classification:** INFO
**File:** `i18n/locales/en/global.json:64-65, 75-76`, `i18n/locales/de/global.json:64-65, 75-76`
**Issue:** `clients.empty`, `clients.empty_body`, `sound.empty`, and `sound.empty_body` are defined in both locales and asserted in `tests/unit/audio-embeds.test.ts`, but neither `KeyClients.vue` nor `LiveSets.vue` renders an empty state.
**Fix:** Either render a `<UEmpty>` fallback using those keys or remove the unused keys and update the parity test.

### IN-05: Duplicate `showSkeleton` boilerplate across 11 components and 3 `profile` `useAsyncData` calls on `/en`

**Classification:** INFO
**Files:** `app/components/home/Intro.vue`, `Skills.vue`, `KeyClients.vue`, `Projects.vue`, `LiveSets.vue`, `app/components/content/About.vue`, `app/components/about/Certifications.vue`, `app/components/experience/Timeline.vue`, `app/components/project/Detail.vue`, `app/components/project/ImportedList.vue`, `app/pages/cv.vue`
**Issue:** All 11 components duplicate the same `hydrated` / `onMounted` / `routeLoading` / `showSkeleton` setup and skeleton wrapper markup, and `Intro.vue`, `KeyClients.vue`, and `LiveSets.vue` each call `queryImportedList('profile', locale.value)` under separate `useAsyncData` keys.
**Fix:** Extract a shared `useSectionSkeleton` composable (and optionally a `<SectionSkeleton>` helper) to keep skeleton behavior consistent in one place, and share a single profile `useAsyncData` key/composable.

### IN-06: Minor importer and test hygiene gaps

**Classification:** INFO
**Files:** `importer/profile.ts:86-95`, `tests/e2e/phase11.spec.ts:235`, `tests/e2e/motion.spec.ts:473-478`
**Issue:**
- `importer/profile.ts:86-95` does not check/throw on duplicate client `id` slugs (which would cause duplicate Vue `:key="client.id"` warnings).
- `tests/e2e/phase11.spec.ts:235` queries `.hidden.print\\:flex`, coupling the print test to Tailwind utility class names rather than a `data-testid`.
- `tests/e2e/motion.spec.ts:473-478` verifies skeletons are hidden in print only while idle, not while `showSkeleton` is active (missed `WR-05`).
**Fix:** Assert unique client `id`s in `extractClientsAndSound`, add a `data-testid` to the print fallback block in `LiveSets.vue`, and add a print-during-slow-nav assertion in `motion.spec.ts`.

---

_Reviewed: 2026-12-28T00:58:50Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: standard_
