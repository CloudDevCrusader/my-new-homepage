import { expect, test } from '@playwright/test'
import { attachPageDiagnostics } from './helpers'

test.describe('Client error toasts, fatal reload recovery, and page transitions', () => {
  test('shows a recoverable Nuxt UI error toast without reload action on unhandled rejection', async ({ page }) => {
    await page.goto('/en', { waitUntil: 'networkidle' })

    await page.evaluate(() => {
      void Promise.reject(new Error('Network hiccup'))
    })

    await expect(page.getByText('Network hiccup', { exact: true })).toBeVisible({ timeout: 5_000 })
    await expect(page.getByText('Something went wrong', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: /Reload page/i })).toHaveCount(0)
  })

  test('shows a persistent fatal toast with Reload page button on chunk error, deduplicates bursts, and reloads when clicked', async ({ page }) => {
    await page.goto('/en', { waitUntil: 'networkidle' })

    await page.evaluate(() => {
      ;(window as unknown as { __beforeReload?: boolean }).__beforeReload = true
      void Promise.reject(new Error('Failed to fetch dynamically imported module: /_nuxt/chunk.js'))
      void Promise.reject(new Error('Failed to fetch dynamically imported module: /_nuxt/chunk.js'))
    })

    const reloadButtons = page.getByRole('button', { name: /Reload page/i })
    await expect(reloadButtons).toHaveCount(1, { timeout: 5_000 })
    await expect(reloadButtons).toBeVisible()
    await expect(page.getByText('App update available', { exact: true })).toBeVisible()

    await Promise.all([
      page.waitForLoadState('networkidle'),
      reloadButtons.first().click(),
    ])

    const markerAfterReload = await page.evaluate(
      () => (window as unknown as { __beforeReload?: boolean }).__beforeReload,
    )
    expect(markerAfterReload).toBeUndefined()
  })

  test('localizes fatal error toast and reload action button in German (/de)', async ({ page }) => {
    await page.goto('/de', { waitUntil: 'networkidle' })

    await page.evaluate(() => {
      void Promise.reject(new Error('Failed to fetch dynamically imported module: /_nuxt/de-chunk.js'))
    })

    await expect(page.getByText('App-Update verfügbar', { exact: true })).toBeVisible({ timeout: 5_000 })
    await expect(page.getByRole('button', { name: /Seite neu laden/i })).toBeVisible()
  })

  test('404 route renders error.vue with Go back home and does not trigger a fatal reload toast', async ({ page }) => {
    const diagnostics = attachPageDiagnostics(page, { allow404Document: true })
    await page.route('**/api/flags', route => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ 'new-hero': true, 'banner-copy': 'control', 'assistant-beta': false, 'discovery-tour': false }),
    }))

    const response = await page.goto('/en/this-page-does-not-exist', { waitUntil: 'networkidle' })
    expect(response?.status()).toBe(404)

    await expect(page.getByRole('link', { name: 'Go back home' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Reload page/i })).toHaveCount(0)

    diagnostics.assertClean('404 error page')
  })

  test('SPA route navigation between /en and /en/experience completes smoothly without runtime errors', async ({ page }) => {
    const diagnostics = attachPageDiagnostics(page)

    await page.goto('/en', { waitUntil: 'networkidle' })
    await page.locator('nav[aria-label="Primary"] a#experience').click()
    await expect(page).toHaveURL(/\/en\/experience\/?$/)
    await expect(page.locator('h1')).toBeVisible()

    diagnostics.assertClean('page transition navigation')
  })
})
