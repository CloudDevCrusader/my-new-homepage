---
status: complete
files_reviewed: 21
critical: 0
warning: 6
info: 5
total: 11
---

# Code Review — Phase 09: Discovery Tour

## Summary

Standard-depth review of 21 source files covering the discovery tour feature, feature flag infrastructure, i18n bundles, and associated tests. No critical security vulnerabilities or data-loss bugs found. Six warnings and five informational findings.

## Critical Findings

None.

## Warning Findings

### W-01: Boolean coercion of runtime config string value
**File:** `app/components/AssistantDrawer.vue:4`
```ts
const assistantEnabled = Boolean(useRuntimeConfig().public.assistantEnabled)
```
If `assistantEnabled` is set via environment variable (e.g. `NUXT_PUBLIC_ASSISTANT_ENABLED=false`), Nuxt delivers it as the string `'false'`, and `Boolean('false')` evaluates to `true`. The feature would be incorrectly enabled. Parse explicitly: `useRuntimeConfig().public.assistantEnabled === true || useRuntimeConfig().public.assistantEnabled === 'true'`.

### W-02: Hardcoded EN/DE strings bypass i18n system
**File:** `app/error.vue:30-59`
The `statusMessage`, `errorDescription`, `reloadLabel`, `homeLabel`, and `backLabel` computeds use hardcoded ternary strings (`isGerman.value ? '...' : '...'`) instead of the project's i18n system (`useI18n().t()`). Every other user-facing string in the app uses translation keys. This creates inconsistency and makes adding languages harder. Migrate to i18n keys in `i18n/locales/{en,de}/`.

### W-03: Hardcoded aria-labels and button text not localized
**File:** `app/components/AssistantDrawer.vue:22,29,35`
```html
aria-label="AI assistant"
label="AI"
aria-label="Open AI assistant"
```
These strings are not passed through `t()`. German users would see English aria-labels, harming screen reader accessibility. Use i18n keys following the pattern established in `TourTrigger.vue` and `CalendlyButton.vue`.

### W-04: Fragile Nuxt devalue payload manipulation in test helpers
**File:** `tests/e2e/flag-helpers.ts:40-100`
The `enableFeatureFlags()` function navigates Nuxt's internal devalue serialization format with hardcoded index arithmetic:
```ts
const root = payload[0] as { data?: number } | undefined
const dataWrapper = typeof root?.data === 'number' ? payload[root.data] : undefined
const dataMapIdx = Array.isArray(dataWrapper) ? (dataWrapper[1] as number) : undefined
```
This depends on Nuxt internals that can change between versions. The nested try/catch blocks (lines 75-98) can silently swallow real errors, causing tests to pass without the flag actually being enabled. Consider a more robust approach: a test-only API endpoint, or querying the flag state from the page after load.

### W-05: Stale spotlight position when target element is removed from DOM
**File:** `app/components/tour/Overlay.vue:135-140`
In `measureCurrentTarget()`, when `document.querySelector(currentStep.value.selector)` returns `null`, the function returns early without clearing `targetRect.value`. The spotlight remains at the last known position, potentially highlighting empty space. While `resolveDomSteps()` filters invalid steps at tour start, DOM mutations during the tour (e.g. content loading, route-level changes) could orphan a step's target. Clear `targetRect.value = null` when the element is not found.

### W-06: Inefficient translation function recreates object on every call
**File:** `app/app.vue:8-14`
```ts
const t = (key: string) => {
  const strings: Record<string, Record<string, string>> = {
    routeLoading: { en: 'Loading page', de: 'Seite wird geladen' },
  }
  return strings[key]?.[locale.value] ?? strings[key]?.en ?? key
}
```
The `strings` object is reconstructed on every invocation. Move it outside the function as a module-level constant. Additionally, this local `t()` duplicates the i18n system — consider using `useI18n().t()` with proper translation keys instead.

## Info Findings

### I-01: Hardcoded personal information in app config
**File:** `app/app.config.ts:3-8`
Name, email, LinkedIn URL, and SEO metadata are hardcoded. This is intentional for a personal portfolio site but should be documented as such. Consider moving to runtime config for easier deployment across environments.

### I-02: Hardcoded Calendly URL
**File:** `app/components/layout/CalendlyButton.vue:5`
`const CALENDLY_URL = 'https://calendly.com/mwa93'` is hardcoded. Acceptable for a personal site, but runtime config would allow environment-specific values.

### I-03: No cache control headers on flags endpoint
**File:** `server/api/flags.get.ts:15-21`
The `/api/flags` endpoint returns feature flag values without `Cache-Control` headers. Since flags are evaluated server-side on every request, this adds latency. Consider short-lived caching (e.g. `max-age=60`) since flag values don't change per-request for anonymous users.

### I-04: memoryStatus not cached from localStorage on first access
**File:** `app/composables/useDiscoveryTour.ts:44-52`
`isPersisted()` and `shouldShowInvite()` each call `readRawState()` which reads localStorage. On initial load, `memoryStatus.value` is `null`, causing repeated localStorage reads. Consider lazy-initializing `memoryStatus` from localStorage on first access to avoid redundant reads.

### I-05: Shell variable interpolation in Playwright webServer command
**File:** `playwright.config.ts:50`
`command: \`PORT=${PORT} node scripts/serve-static.mjs\`` uses shell interpolation. Works on macOS/Linux but may fail on Windows. Consider using `cross-env` or passing the port as a CLI argument for cross-platform compatibility.

## Positive Observations

- **`app/utils/discoveryTour.ts`**: Excellent security practices — `parseTourState()` uses `hasOwnProperty` checks, allowlists keys, and prevents prototype pollution. Thoroughly tested in `tests/unit/discoveryTour.test.ts`.
- **`app/components/tour/Overlay.vue`**: Strong accessibility implementation — focus trap, focus restoration, ARIA attributes, keyboard navigation, and reduced-motion support.
- **`tests/unit/discoveryTour.test.ts`**: Comprehensive test coverage including security tests for prototype pollution and i18n parity checks.
- **`app/composables/useDiscoveryTour.ts`**: Clean state management with proper readonly exposure and defensive localStorage handling.
- **i18n bundles**: EN/DE parity is verified by automated tests.
