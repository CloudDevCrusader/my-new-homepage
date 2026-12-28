---
phase: 11-key-client-logos-live-sets-per-element-skeletons
plan: 03
subsystem: ui
tags: [home, client-logos, audio-embeds, gdpr, click-to-load, skeletons, aos, print]
requires:
  - 11-01-PLAN.md
  - 11-02-PLAN.md
provides:
  - "HomeKeyClients.vue rendering 8 imported logos on uniform theme-safe and print-safe bg-white plates with non-destructive inline USkeleton"
  - "HomeLiveSets.vue rendering GDPR-safe click-to-load SoundCloud and Mixcloud facades with runtime allowlist, sandboxed iframes, inline USkeleton, compact desktop-fit UAlert error state, unload control, external links, and concise print fallback"
  - "Home.vue wired reading order placing HomeKeyClients after HomeSkills and HomeLiveSets after HomeProjects"
affects:
  - 11-06-PLAN.md
tech-stack:
  added: []
  patterns:
    - "Non-destructive v-show='!showSkeleton' on [data-aos] <section> paired with v-if='showSkeleton' skeleton sibling to preserve AOS init/animate state across aborted slow navigations"
    - "Grid-stacked col-start-1 row-start-1 inline USkeleton over fixed-height sandboxed iframe slots (h-[300px] SoundCloud, h-[180px] sm:h-[120px] Mixcloud)"
    - "Concise readable printDisplayUrl() fallback for percent-encoded widget URLs in print media"
key-files:
  created:
    - app/components/home/KeyClients.vue
    - app/components/home/LiveSets.vue
  modified:
    - app/components/content/Home.vue
key_files:
  created:
    - app/components/home/KeyClients.vue
    - app/components/home/LiveSets.vue
  modified:
    - app/components/content/Home.vue
decisions:
  - "Used <ul>/<li>, data-testid='client-logo-plate', and :zoomable='false' so tests/e2e/portfolio.spec.ts retains exact counts (1 zoomable-image-trigger, 3 section ol > li, 3 experience-logo-badge)."
  - "Kept <section data-aos='fade-up'> mounted via v-show='!showSkeleton' while conditionally mounting the skeleton sibling via v-if='showSkeleton' so SSG/SSR/no-JS HTML omits skeleton markup and aborted slow navigations never strand sections at opacity: 0."
  - "Wrapped the UAlert error state in HomeLiveSets.vue with compact px-4 py-2 and horizontal sm:flex-row layout (actions mt-0) so it fits inside Mixcloud's sm:h-[120px] desktop slot without clipping."
  - "Added print:hidden on the outer LiveSets slot wrapper and printDisplayUrl() inside the hidden print:flex fallback so printed PDFs show a clean clickable link without blank 300px/120px holes or wrapped query noise."
metrics:
  duration: "~2m"
  completed: "2026-12-28"
  tasks: 3
  files: 3
actuals:
  tokens: 3815
  tasks: 3
  commits: 3
plan_head_before: "ff0b40a6c0e6d8db9a86e41730f00d48b5884bea"
plan_head_after: "237986439091d91a261b0f5fd4cd8bcf2f8c1d53"
commits: 3
status: complete
---

# Phase 11 Plan 03: HomeKeyClients & HomeLiveSets Components Summary

**Implemented `HomeKeyClients.vue` (8 imported Key Client logos on uniform `#ffffff` plates) and `HomeLiveSets.vue` (GDPR/DSGVO click-to-load SoundCloud + Mixcloud facades with sandboxed iframes, inline `<USkeleton>`, compact `sm:h-[120px]`-safe `<UAlert>` error state, unload control, external fallback links, and concise print fallback), both using non-destructive `v-show` swapping to preserve `[data-aos]`, and wired both into `app/components/content/Home.vue`.**

## Performance

- **Duration:** ~2m
- **Completed:** 2026-12-28
- **Tasks:** 3/3
- **Files created:** 2 (`app/components/home/KeyClients.vue`, `app/components/home/LiveSets.vue`)
- **Files modified:** 1 (`app/components/content/Home.vue`)

## Accomplishments

- **Task 1 (`app/components/home/KeyClients.vue`):**
  - Fetches `profile` via top-level `await useAsyncData(\`home-clients-${locale.value}\`, ...)` (no `lazy: true` for SSG fidelity) and filters `profile.value?.clients` to entries with non-empty `id`, `name`, and `/notion/` logo paths.
  - Renders responsive `<ul>` grid (`grid-cols-2 gap-4 sm:grid-cols-4 print:grid-cols-4 print:gap-2`) with uniform `bg-white` plates (`data-testid="client-logo-plate"`, `h-24`, `print:break-inside-avoid`) and non-zoomable `<ZoomableImage :zoomable="false" img-class="max-h-14 w-auto max-w-full object-contain" />`.
  - Uses non-destructive `v-show="!showSkeleton"` on `<section data-aos="fade-up" data-aos-id="key-clients">` alongside `v-if="showSkeleton"` skeleton sibling (`data-testid="section-skeleton-clients"`, `aria-busy="true"`, polite `sr-only` `t('global.section_loading')`, 8 `h-24` `<USkeleton>` bars with `motion-reduce:animate-none print:hidden`).
- **Task 2 (`app/components/home/LiveSets.vue`):**
  - Fetches `profile` via top-level `await useAsyncData(\`home-sound-${locale.value}\`, ...)` and validates every entry at runtime through `resolveSafeAudioEmbed()`. Optional omitted titles fall back to `audioProviderLabel(entry.provider)`.
  - Renders zero `<iframe>` elements in idle DOM; clicking `Load {provider} player` mounts only the clicked provider's sandboxed `<iframe>` (`allow="autoplay; encrypted-media"`, `loading="lazy"`, `referrerpolicy="strict-origin-when-cross-origin"`, `sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"`) inside fixed zero-CLS slots (`h-[300px]` SoundCloud, `h-[180px] sm:h-[120px]` Mixcloud) with grid-stacked inline `<USkeleton>` while `@load` is pending.
  - Includes `Unload player` control (`audio-embed-unload-{provider}`), always-visible external fallback `<UButton>` (`target="_blank" rel="noopener noreferrer"`), compact `<UAlert color="error" variant="subtle">` error state sized for `sm:h-[120px]`, concise readable `printDisplayUrl()` fallback hidden on screen and shown in print, and non-destructive `v-show="!showSkeleton"` `[data-aos]` handling (`data-testid="section-skeleton-sound"`).
- **Task 3 (`app/components/content/Home.vue`):**
  - Wired `<USeparator />` + `<HomeKeyClients />` immediately after `<HomeSkills />` and `<USeparator />` + `<HomeLiveSets />` immediately after `<HomeProjects />`.

## Task Commits

1. **Task 1: Create HomeKeyClients.vue** — `3144474` (`feat(11-03): add HomeKeyClients logo plate grid with non-destructive skeleton`)
2. **Task 2: Create HomeLiveSets.vue** — `800ad77` (`feat(11-03): add HomeLiveSets GDPR click-to-load facades and print fallback`)
3. **Task 3: Wire HomeKeyClients and HomeLiveSets into Home.vue** — `2379864` (`feat(11-03): wire HomeKeyClients and HomeLiveSets into Home`)

## Decisions Made

- Used `<ul>`/`<li>`, `data-testid="client-logo-plate"`, and `:zoomable="false"` to keep `tests/e2e/portfolio.spec.ts` selector counts exact (`1` `zoomable-image-trigger`, `3` `section ol > li`, `3` `experience-logo-badge`).
- Preserved `[data-aos]` nodes via `v-show="!showSkeleton"` alongside `v-if="showSkeleton"` skeleton siblings so SSG/SSR/no-JS HTML omits skeletons and aborted slow navigations preserve `.aos-init`/`.aos-animate`.
- Checked `node_modules/@nuxt/ui/dist/runtime/components/Alert.vue` directly to confirm `orientation="vertical"` places `#actions` inside `wrapper` so `:ui="{ root: 'w-full px-4 py-2', wrapper: 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2', actions: 'mt-0 shrink-0' }"` fits cleanly inside `sm:h-[120px]`.
- Added `print:hidden` to the outer LiveSets slot wrapper so print media renders only the concise `printDisplayUrl()` text fallback line and clickable external link without blank 300px/120px spacing.

## Verification

- Task 1 `<verify><automated>` (`pnpm typecheck`): exit 0
- Task 2 `<verify><automated>` (`pnpm typecheck`): exit 0
- Task 3 `<verify><automated>` (`pnpm typecheck && pnpm lint`): exit 0
- Forbidden-pattern grep across `KeyClients.vue` & `LiveSets.vue` (`<ol`, `experience-logo-badge`, `zoomable-image-trigger`, `lazy: true`, `gap-3`, `space-y-3`, `p-3`): `NONE FOUND`
- Pre-commit hooks (`eslint .`, `pnpm -r typecheck`, `pnpm --filter infrastructure test:unit` 18/18 tests): passed on all 3 task commits.
- Did not modify `server/api/flags.get.ts`, `app/composables/useFeatureFlags.ts`, `tests/server/flags.test.ts`, or pre-existing modified `.planning/STATE.md` / `.planning/state.json`.

## Deviations from Plan

None - plan executed exactly as written (added `print:hidden` to the LiveSets slot wrapper container alongside inner state branches to avoid blank fixed-height boxes in print output).

## Known Stubs

None.

## Threat Flags

None — both components strictly enforce the planned `T-11-05` (zero idle iframes/third-party requests) and `T-11-06` (runtime `resolveSafeAudioEmbed` allowlist + iframe `sandbox` + `referrerpolicy` + `rel="noopener noreferrer"`) mitigations.

## Self-Check: PASSED

- Verified created/modified files exist: `app/components/home/KeyClients.vue`, `app/components/home/LiveSets.vue`, `app/components/content/Home.vue`.
- Verified task commits exist on `HEAD`: `3144474`, `800ad77`, `2379864`.
- Verified `plan_head_before` (`ff0b40a6c0e6d8db9a86e41730f00d48b5884bea`) to `plan_head_after` (`237986439091d91a261b0f5fd4cd8bcf2f8c1d53`) contains exactly 3 commits.
