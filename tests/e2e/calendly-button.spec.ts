import { expect, test } from '@playwright/test'
import { assertNoHorizontalOverflow } from './helpers'

test.describe('Floating bottom-right Calendly button', () => {
  test('renders in the bottom-right corner in EN and DE and opens the Calendly popup on click', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires client-side click handler')

    await page.addInitScript(() => {
      const calls: string[] = []
      ;(window as unknown as Record<string, unknown>).__calendlyCalls = calls
      ;(window as unknown as Record<string, unknown>).Calendly = {
        showPopupWidget: (url: string) => calls.push(url),
      }
    })

    await page.goto('/en', { waitUntil: 'networkidle' })
    const btn = page.getByTestId('calendly-fab')
    await expect(btn).toBeVisible()
    await expect(btn).toHaveAttribute('aria-label', 'Schedule a call')
    await assertNoHorizontalOverflow(page, '/en')

    // Positioned in the bottom-right quadrant of the viewport.
    const box = await btn.boundingBox()
    const vp = page.viewportSize()!
    expect(box).not.toBeNull()
    expect(box!.x + box!.width).toBeGreaterThan(vp.width * 0.75)
    expect(box!.y + box!.height).toBeGreaterThan(vp.height * 0.75)

    await btn.click()
    await expect.poll(() =>
      page.evaluate(() => (window as unknown as Record<string, string[]>).__calendlyCalls),
    ).toEqual(['https://calendly.com/mwa93'])

    // Localized label on /de.
    await page.goto('/de', { waitUntil: 'networkidle' })
    await expect(page.getByTestId('calendly-fab')).toHaveAttribute('aria-label', 'Termin vereinbaren')
  })

  test('is hidden in print media on the CV page', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'print check on desktop')

    await page.goto('/en/cv', { waitUntil: 'networkidle' })
    await page.emulateMedia({ media: 'print' })
    await expect(page.getByTestId('calendly-fab')).toBeHidden()
  })
})
