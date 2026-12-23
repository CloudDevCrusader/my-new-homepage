# Assistant Feature Flag Gate Design

Date: 2026-12-23
Size: Small change

## Intent & Why

Hide the AI assistant trigger buttons and disable the assistant API behind a feature flag so the assistant stays off by default (including on static builds) and can be toggled on at runtime via Vercel Flags.

## Goals, Non-Goals, Anti-Goals

- **Goals**
  - Hide both the floating `AI` disclosure badge (`ai-art50-badge`) and trigger button (`assistant-trigger`) whenever `'assistant-beta'` evaluates to `false` (default).
  - Gate `POST /api/assistant` server-side on `'assistant-beta'` so direct API requests are rejected when the flag is disabled.
  - Deduplicate the `/api/flags` fetch across layout and pages with a shared key.
  - Keep unit tests and pre-push E2E tests (`phase7.spec.ts`, `motion.spec.ts`) accurate for both the default (hidden) and enabled states.
- **Non-Goals**
  - Removing assistant components, `llms.txt` / `llms-full.txt`, or `NUXT_PRIVATE_AI_API_KEY` configuration.
  - Adding new Vercel Flag keys or changing `ScrollToTop` placement.
- **Anti-Goals**
  - Client-only hiding that leaves `POST /api/assistant` callable while disabled.
  - Shipping broken E2E specs in `.githooks/pre-push` or adding URL/client-side flag bypasses.

## Constraints

- Nuxt 4 (`srcDir: app/`, `server/` at root) with both Vercel SSR (`nuxt build`) and static generation (`nuxt generate`).
- On static builds (e.g., GitHub Pages and local `serve-static.mjs`), `/api/flags` is evaluated during prerender and falls back to `defaults` (`'assistant-beta': false`).
- Server modules must use relative imports (e.g., `../utils/flags`) rather than `~/server/...`.

## Approaches Considered

1. **Reuse `'assistant-beta'` (default `false`) + gate UI & `/api/assistant` (Selected)**
   - Reuses the existing flag already defined in `server/api/flags.get.ts` and `app/composables/useFeatureFlags.ts`.
   - Hides `AssistantDrawer` in `app/layouts/default.vue` and blocks `POST /api/assistant` in `server/assistant/chat.ts` when disabled.
   - Tradeoff: Existing E2E tests that expect the assistant trigger on default static loads must be updated to assert hidden-by-default and override the flag for drawer/focus tests.
2. **Add a new `'disable-assistant'` flag (default `true`)**
   - Rejected: duplicates/conflicts with the existing `'assistant-beta'` flag and introduces double-negative boolean logic.
3. **UI-only gate**
   - Rejected: leaves `POST /api/assistant` reachable whenever `NUXT_PRIVATE_AI_API_KEY` is configured, even while the flag is off.

## Design

1. **Shared flag fetch (`app/composables/useFeatureFlags.ts`)**
   - Pass `{ key: 'feature-flags' }` to `useFetch<FeatureFlags>('/api/flags', { key: 'feature-flags' })` so `app/layouts/default.vue` and `app/components/content/Home.vue` share one cached request/payload entry.
2. **UI gate (`app/layouts/default.vue`)**
   - Call `const flags = await useFeatureFlags()` in `default.vue` and conditionally render `<AssistantDrawer v-if="flags['assistant-beta']" />` inside `<ClientOnly>`.
   - When `'assistant-beta'` is `false`, neither the `AI` badge, trigger button, nor slideovers mount.
3. **API gate (`server/assistant/chat.ts`)**
   - Evaluate `await evaluateFlag('assistant-beta', false)` via `../utils/flags` after rate limiting.
   - If `false`, throw `createError({ statusCode: 404, statusMessage: 'Assistant is disabled' })` before checking AI credentials or invoking the model.
4. **Tests**
   - **Unit**: Add tests verifying the flag gate behavior in `server/assistant/chat.ts` (rejects with 404 when `'assistant-beta'` is `false`) and keeping `tests/server/flags.test.ts` green.
   - **E2E (`tests/e2e/phase7.spec.ts`, `tests/e2e/motion.spec.ts`)**:
     - Verify `ai-art50-badge` and `assistant-trigger` are hidden by default on `/en` and `/de`.
     - For tests exercising the badge, focus ring, and fallback drawer when enabled, intercept the static Nuxt payload (`**/_payload.json*`) in Playwright to flip `'assistant-beta'` to `true` for those specs only.

## Left to the Builder

- Exact Playwright helper implementation for flipping `'assistant-beta'` in the intercepted `_payload.json` response.
- Any test mocking needed to unit-test `server/assistant/chat.ts` cleanly without live AI or Vercel network calls.
