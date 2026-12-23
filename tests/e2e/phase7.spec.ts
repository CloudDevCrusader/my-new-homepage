import { expect, test } from '@playwright/test'

import { enableAssistantFlag } from './flag-helpers'

test.describe('Phase 7 — llms.txt, AI Act disclosure and unconfigured fallback', () => {
  for (const path of ['/llms.txt', '/llms-full.txt']) {
    test(`${path} serves 200 text/markdown`, async ({ request }) => {
      const res = await request.get(path)
      expect(res.status()).toBe(200)
      expect(res.headers()['content-type']).toContain('text/markdown')

      const body = await res.text()
      expect(body.startsWith('#')).toBe(true)
      expect(body).not.toContain('<!doctype html>')
      expect(body).not.toMatch(/tel:|\+49|0049/)
    })
  }

  for (const localePath of ['/en', '/de']) {
    test(`AI assistant buttons are hidden by default on ${localePath}`, async ({ page }) => {
      await page.goto(localePath, { waitUntil: 'networkidle' })
      await expect(page.getByTestId('ai-art50-badge')).toHaveCount(0)
      await expect(page.getByTestId('assistant-trigger')).toHaveCount(0)
    })
  }

  test('EU AI Act Art. 50(1) AI badge is visible when assistant-beta is enabled', async ({ page }) => {
    await enableAssistantFlag(page)
    await page.goto('/en')
    await expect(page.getByTestId('ai-art50-badge')).toBeVisible()
  })

  test('drawer hides the live input and shows static fallback links when unconfigured', async ({ page }) => {
    await enableAssistantFlag(page)
    await page.goto('/en')
    await page.getByTestId('assistant-trigger').click()

    const fallback = page.getByTestId('assistant-fallback')
    await expect(fallback).toBeVisible()
    await expect(page.locator('input')).toHaveCount(0)

    await expect(fallback.getByRole('link', { name: 'CV', exact: true })).toHaveAttribute('href', /\/en\/cv$/)
    await expect(fallback.getByRole('link', { name: 'Contact', exact: true })).toHaveAttribute('href', /\/en\/contact$/)
    await expect(fallback.getByRole('link', { name: 'llms.txt', exact: true })).toHaveAttribute('href', '/llms.txt')
    await expect(fallback.getByRole('link', { name: 'llms-full.txt', exact: true })).toHaveAttribute('href', '/llms-full.txt')
  })

  test('fallback is localised on the German site', async ({ page }) => {
    await enableAssistantFlag(page)
    await page.goto('/de')
    await page.getByTestId('assistant-trigger').click()
    await expect(page.getByTestId('assistant-fallback')).toBeVisible()
    await expect(page.getByTestId('assistant-fallback').getByRole('link', { name: 'CV', exact: true })).toHaveAttribute('href', /\/de\/cv$/)
  })
})
