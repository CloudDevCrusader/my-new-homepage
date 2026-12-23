import type { Page } from '@playwright/test'

/**
 * Feature flag keys Playwright tests can override. Values are booleans, except
 * `banner-copy` which is a string variant flag.
 */
export type FeatureFlagOverrides = Partial<Record<
  'new-hero' | 'banner-copy' | 'assistant-beta' | 'discovery-tour',
  boolean | string
>>

const DEFAULT_FLAG_BODY = {
  'new-hero': true,
  'banner-copy': 'control',
  'assistant-beta': false,
  'discovery-tour': false,
}

/**
 * Overrides feature flags for a Playwright test page.
 *
 * Covers both dynamic `/api/flags` requests (fulfilled with the default flag
 * body merged with `overrides`) and static prerendered Nuxt `_payload.json`
 * files (devalue array format), appending a fresh literal entry per overridden
 * key so deduplicated values elsewhere in the payload are untouched.
 */
export async function enableFeatureFlags(page: Page, overrides: FeatureFlagOverrides): Promise<void> {
  const flagBody = { ...DEFAULT_FLAG_BODY, ...overrides }

  await page.route('**/api/flags', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(flagBody),
    })
  })

  const overrideEntries = (Object.entries(overrides) as Array<[string, boolean | string | undefined]>)
    .filter((entry): entry is [string, boolean | string] => entry[1] !== undefined)

  await page.route('**/_payload.json*', async (route) => {
    try {
      const response = await route.fetch()
      const body = await response.text()
      try {
        const payload = JSON.parse(body) as unknown[]
        const root = payload[0] as { data?: number } | undefined
        const dataWrapper = typeof root?.data === 'number' ? payload[root.data] : undefined
        const dataMapIdx = Array.isArray(dataWrapper) ? (dataWrapper[1] as number) : undefined
        const dataMap = typeof dataMapIdx === 'number'
          ? (payload[dataMapIdx] as Record<string, number> | undefined)
          : undefined
        const flagsIdx = dataMap?.['feature-flags']
        const flagsObj = typeof flagsIdx === 'number'
          ? (payload[flagsIdx] as Record<string, number> | undefined)
          : undefined

        if (flagsObj) {
          let patched = false
          for (const [key, value] of overrideEntries) {
            if (!(key in flagsObj)) {
              continue
            }
            // Append a fresh literal index per overridden key so deduplicated
            // booleans elsewhere in the payload stay untouched.
            flagsObj[key] = payload.push(value) - 1
            patched = true
          }
          if (patched) {
            await route.fulfill({
              response,
              body: JSON.stringify(payload),
            })
            return
          }
        }
      }
      catch {
        // Fall through with original response if payload format differs.
      }
      await route.fulfill({ response, body })
    }
    catch {
      // Ignore disposed/aborted prefetch requests during page navigation or teardown.
    }
  })
}

/**
 * Enables the `discovery-tour` feature flag for a Playwright test page, with
 * optional extra flag overrides (e.g. `{ 'assistant-beta': true }` to append
 * the AI assistant tour step).
 */
export async function enableDiscoveryTourFlag(page: Page, extraOverrides: FeatureFlagOverrides = {}): Promise<void> {
  await enableFeatureFlags(page, { 'discovery-tour': true, ...extraOverrides })
}

/**
 * Enables the `assistant-beta` feature flag for a Playwright test page.
 *
 * Delegates to `enableFeatureFlags` and is preserved for backward compatibility
 * with `tests/e2e/phase7.spec.ts` and `tests/e2e/motion.spec.ts`.
 */
export async function enableAssistantFlag(page: Page): Promise<void> {
  await enableFeatureFlags(page, { 'assistant-beta': true })
}
