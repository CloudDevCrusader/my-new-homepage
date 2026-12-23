# Assistant Feature Flag Gate Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hide the AI assistant buttons (`AI` badge + trigger button) and disable `POST /api/assistant` whenever the `'assistant-beta'` Vercel feature flag is `false` (the default).

**Architecture:** Share a single cached `useFetch` payload entry (`key: 'feature-flags'`) in `useFeatureFlags()`, read `'assistant-beta'` in `app/layouts/default.vue` to conditionally mount `<AssistantDrawer>`, and guard `server/assistant/chat.ts` with `evaluateFlag('assistant-beta', false)`. Update Playwright E2E specs to assert hidden-by-default on static builds and use a clean `_payload.json` + `/api/flags` route helper for enabled-state specs.

**Tech Stack:** Nuxt 4, Vue 3, Nitro / h3, `@vercel/flags-core`, Vitest, Playwright

**Spec:** `docs/superpowers/specs/2026-12-23-assistant-feature-flag-design.md`

## Global Constraints

- Nuxt 4 layout: `srcDir` is `app/`, `server/` is at repository root; server modules must use relative imports (e.g., `../utils/flags`), never `~/server/...`.
- Reuse the existing `'assistant-beta'` flag key (default `false`); do not introduce new flag keys or URL/client-side bypasses.
- Keep `llms.txt`, `llms-full.txt`, assistant components, and `NUXT_PRIVATE_AI_API_KEY` behavior intact when the flag is enabled.
- Preserve pre-commit (`eslint .`, `tsc --noEmit`, `infrastructure` unit tests) and pre-push (`infra:test`, `vitest run`, `nuxt generate`, `playwright test`) gates.
- Code style follows `@nuxt/eslint-config` with `stylistic: true` (single quotes, no semicolons, 2-space indent, trailing commas).

## Review Focus

- **Static payload deduplication mutation**: `devalue` deduplicates primitive values like `false` across `_payload.json`; mutating the primitive index in place would corrupt unrelated `false` flags in the payload. The E2E helper must append a new `true` slot and repoint only `flagsObj['assistant-beta']`. (Pinned in Task 3.)
- **Direct API calls while disabled**: A client calling `POST /api/assistant` directly when `NUXT_PRIVATE_AI_API_KEY` is configured must receive `404` and never invoke `streamText` or leak assistant responses. (Pinned in Task 1.)
- **Flag evaluation failure on API route**: When Vercel Flags is unreachable or rejects in `server/assistant/chat.ts`, `evaluateFlag('assistant-beta', false)` must fail closed to `false` and reject with `404`. (Pinned in Task 1.)
- **Hidden across locales and no-JS/mobile profiles**: Both `/en` and `/de` must omit `ai-art50-badge` and `assistant-trigger` by default without breaking keyboard focus tests in `motion.spec.ts`. (Pinned in Task 3.)
- **Single payload key across layout + home page**: Both `app/layouts/default.vue` and `app/components/content/Home.vue` call `useFeatureFlags()`; sharing `key: 'feature-flags'` ensures one `/api/flags` call and deterministic payload hydration. (Pinned in Task 2 & verified via `nuxt generate` in Task 3.)

---

### Task 1: Server-side `'assistant-beta'` gate in `server/assistant/chat.ts`

**Files:**
- Modify: `server/assistant/chat.ts:1-60`
- Test: `tests/assistant/chat-flag.spec.ts` (create)

**Interfaces:**
- Consumes: `evaluateFlag<T extends Value>(key: string, defaultValue: T, entities?: FlagEntities, client?: FlagsClient<FlagEntities>): Promise<T>` from `server/utils/flags.ts`
- Produces: Nitro event handler `default` in `server/assistant/chat.ts` that rejects with HTTP `404` (`statusMessage: 'Assistant is disabled'`) whenever `evaluateFlag('assistant-beta', false)` resolves to `false`.

- [ ] **Step 1: Write the failing test in `tests/assistant/chat-flag.spec.ts`**

Create `tests/assistant/chat-flag.spec.ts` mocking `../server/utils/flags` (`evaluateFlag`), `ai` (`streamText`), and `../../server/assistant/provider` (`getAssistantRuntimeConfig`, `createAssistantModel`), then assert:
1. When `evaluateFlag` resolves to `false`, calling the default handler rejects with `{ statusCode: 404, statusMessage: 'Assistant is disabled' }` and does not call `streamText` or `getAssistantRuntimeConfig`.
2. When `evaluateFlag` uses the real fallback (unreachable Vercel Flags) on default handler, it fails closed with `404`.
3. When `evaluateFlag` resolves to `true` and `aiApiKey` is missing, execution proceeds past the flag gate to the existing `503` unconfigured path (proving the flag gate does not block enabled traffic).

- [ ] **Step 2: Run test to verify it fails**

Run: `./node_modules/.bin/vitest run tests/assistant/chat-flag.spec.ts`
Expected: FAIL (currently fails to resolve broken `../../../schemas/assistant` import and has no `'assistant-beta'` flag check).

- [ ] **Step 3: Update `server/assistant/chat.ts` to gate on `'assistant-beta'`**

In `server/assistant/chat.ts`:
- Import `createError`, `defineEventHandler`, `readBody` from `'h3'` alongside `type H3Event` (matching `server/assistant/guardrails.ts` and `server/api/flags.get.ts`).
- Fix the broken relative schema import from `'../../../schemas/assistant'` to `'../../schemas/assistant'` (matching `server/assistant/generate.ts`).
- Import `{ evaluateFlag } from '../utils/flags'`.
- Immediately after `enforceRateLimit(event)`, evaluate:
  ```ts
  const flagEnabled = await evaluateFlag('assistant-beta', false)
  if (!flagEnabled) {
    throw createError({ statusCode: 404, statusMessage: 'Assistant is disabled' })
  }
  ```

- [ ] **Step 4: Run test to verify it passes**

Run: `./node_modules/.bin/vitest run tests/assistant/chat-flag.spec.ts`
Expected: PASS (all 3 tests pass).

- [ ] **Step 5: Run full unit test suite & lint on changed files**

Run: `./node_modules/.bin/vitest run && ./node_modules/.bin/eslint server/assistant/chat.ts tests/assistant/chat-flag.spec.ts`
Expected: All Vitest files pass, ESLint exits 0.

---

### Task 2: Deduplicate `useFeatureFlags` and gate `<AssistantDrawer>` in `default.vue`

**Files:**
- Modify: `app/composables/useFeatureFlags.ts:19-23`
- Modify: `app/layouts/default.vue:1-24`

**Interfaces:**
- Consumes: `GET /api/flags` returning `FeatureFlags` (`{ 'new-hero': boolean, 'banner-copy': string, 'assistant-beta': boolean }`)
- Produces:
  - `useFeatureFlags(): Promise<FeatureFlags>` backed by `useFetch<FeatureFlags>('/api/flags', { key: 'feature-flags' })`
  - `app/layouts/default.vue` renders `<AssistantDrawer v-if="flags['assistant-beta']" />` inside `<ClientOnly>`.

- [ ] **Step 1: Update `app/composables/useFeatureFlags.ts`**

Pass `{ key: 'feature-flags' }` to `useFetch<FeatureFlags>('/api/flags', { key: 'feature-flags' })` so `app/layouts/default.vue` and `app/components/content/Home.vue` share a single cached fetch and deterministic `_payload.json` key.

- [ ] **Step 2: Gate `<AssistantDrawer>` in `app/layouts/default.vue`**

In `app/layouts/default.vue`:
- Call `const flags = await useFeatureFlags()` in `<script setup lang="ts">`.
- Change `<AssistantDrawer />` to `<AssistantDrawer v-if="flags['assistant-beta']" />` inside `<ClientOnly>`.

- [ ] **Step 3: Regenerate static site and verify payload key + lint + typecheck**

Run:
```bash
PATH="/Users/cloudcrusader/.nvm/versions/node/v24.24.0/bin:$PATH" NUXT_TELEMETRY_DISABLED=1 HOME=/tmp ./node_modules/.bin/nuxt generate
grep -o '"feature-flags":[0-9]*' .output/public/en/_payload.json
./node_modules/.bin/eslint app/composables/useFeatureFlags.ts app/layouts/default.vue && ./node_modules/.bin/tsc --noEmit
```
Expected: `nuxt generate` exits 0, `"feature-flags":<n>` appears in `.output/public/en/_payload.json`, ESLint and `tsc --noEmit` exit 0.

---

### Task 3: Update Playwright E2E specs for hidden-by-default and enabled-flag states

**Files:**
- Create: `tests/e2e/helpers/flags.ts`
- Modify: `tests/e2e/phase7.spec.ts:1-42`
- Modify: `tests/e2e/motion.spec.ts:140-150,475-486`

**Interfaces:**
- Consumes: Nuxt static `_payload.json` containing `data['feature-flags']` and `/api/flags` JSON shape from Task 2.
- Produces: `enableAssistantFlag(page: Page): Promise<void>` in `tests/e2e/helpers/flags.ts`.

- [ ] **Step 1: Create `tests/e2e/helpers/flags.ts`**

Export `enableAssistantFlag(page: Page): Promise<void>` that registers two Playwright routes:
1. `**/api/flags`: fulfills `200` JSON `{ 'new-hero': true, 'banner-copy': 'control', 'assistant-beta': true }`.
2. `**/_payload.json*`: fetches the real response via `route.fetch()`, parses the JSON array, locates `dataMap['feature-flags']` via `payload[payload[payload[0].data][1]]['feature-flags']`, appends `true` (`const trueIdx = payload.push(true) - 1`), sets `flagsObj['assistant-beta'] = trueIdx` (never mutating an existing deduplicated `false` slot), and fulfills with the updated JSON body.

- [ ] **Step 2: Update `tests/e2e/phase7.spec.ts`**

Update the suite so it verifies BOTH states:
- Default (flag off): `ai-art50-badge` and `assistant-trigger` have count `0` on `/en` and `/de`.
- Enabled (`await enableAssistantFlag(page)` before `page.goto(...)`):
  - `ai-art50-badge` is visible on `/en`.
  - Clicking `assistant-trigger` opens `assistant-fallback` with 0 inputs and expected EN links.
  - Fallback is localized on `/de`.

- [ ] **Step 3: Update `tests/e2e/motion.spec.ts`**

In `tests/e2e/motion.spec.ts`:
- In the focus-ring test (~line 142): enable the assistant flag via `await enableAssistantFlag(page)` before `page.goto('/en', ...)` (or verify the focus ring with the flag enabled so `assistant-trigger` focus ring coverage is preserved).
- In `'with the assistant unconfigured it shows the fallback and no streaming mask'` (~line 475): call `await enableAssistantFlag(page)` before `page.goto('/en')`.

- [ ] **Step 4: Run full verification suite (lint, typecheck, unit tests, infra tests, static generate, Playwright E2E)**

Run:
- `./node_modules/.bin/eslint .`
- `./node_modules/.bin/tsc --noEmit`
- `cd infrastructure && ./node_modules/.bin/vitest run tests/unit && ./node_modules/.bin/tsc --noEmit`
- `./node_modules/.bin/vitest run`
- `PATH="/Users/cloudcrusader/.nvm/versions/node/v24.24.0/bin:$PATH" NUXT_TELEMETRY_DISABLED=1 HOME=/tmp ./node_modules/.bin/nuxt generate`
- `pnpm test:e2e` (or `./node_modules/.bin/playwright test`)

Expected: Every command exits 0 with zero failures.
