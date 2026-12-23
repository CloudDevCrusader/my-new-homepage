import type { Page } from '@playwright/test'

/**
 * Enables the `assistant-beta` feature flag for a Playwright test page.
 *
 * Covers both dynamic `/api/flags` requests and static prerendered Nuxt
 * `_payload.json` files (devalue array format), appending a fresh `true` entry
 * so deduplicated `false` values elsewhere in the payload are untouched.
 */
export async function enableAssistantFlag(page: Page): Promise<void> {
  await page.route('**/api/flags', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        'new-hero': true,
        'banner-copy': 'control',
        'assistant-beta': true,
      }),
    })
  })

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

        if (flagsObj && 'assistant-beta' in flagsObj) {
          const trueIdx = payload.push(true) - 1
          flagsObj['assistant-beta'] = trueIdx
          await route.fulfill({
            response,
            body: JSON.stringify(payload),
          })
          return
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
