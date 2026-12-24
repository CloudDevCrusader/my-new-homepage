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

const FLAG_KEYS = ['new-hero', 'banner-copy', 'assistant-beta', 'discovery-tour'] as const

function findFlagContainer(value: unknown): Record<string, unknown> | undefined {
  if (!value || typeof value !== 'object')
    return undefined

  if (!Array.isArray(value)) {
    const record = value as Record<string, unknown>
    if (FLAG_KEYS.every(key => key in record))
      return record
  }

  for (const child of Object.values(value)) {
    const found = findFlagContainer(child)
    if (found)
      return found
  }
  return undefined
}

function patchFlagPayload(payload: unknown, overrides: Array<[string, boolean | string]>): boolean {
  const flags = findFlagContainer(payload)
  if (!flags)
    return false

  let patched = false
  for (const [key, value] of overrides) {
    if (!(key in flags))
      continue
    // Flattened devalue payloads store object properties as indices into the
    // payload array. Append a fresh literal so deduplicated booleans elsewhere
    // in the payload remain untouched. Plain JSON payloads can be patched directly.
    flags[key] = Array.isArray(payload) ? payload.push(value) - 1 : value
    patched = true
  }
  return patched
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
      const payload = JSON.parse(body) as unknown
      if (patchFlagPayload(payload, overrideEntries)) {
        await route.fulfill({
          response,
          body: JSON.stringify(payload),
        })
        return
      }
      await route.fulfill({ response, body })
    }
    catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      // Playwright can abort an in-flight fetch while tearing down a test.
      if (/disposed|aborted|closed|test ended/i.test(message))
        return
      throw error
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
