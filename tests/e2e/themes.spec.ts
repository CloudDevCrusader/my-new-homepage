import { expect, test } from '@playwright/test'

test.describe('Multi-theme Nuxt UI & page switcher', () => {
  test('switches between Nuxt UI + page themes, toggles light/dark mode, and persists selection', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires client-side theme switching')

    await page.goto('/en', { waitUntil: 'networkidle' })

    const html = page.locator('html')
    const primaryCta = page.locator('a[href="/en/contact"].font-newsreader')

    await expect(html).toHaveAttribute('data-theme', 'dracula')
    await expect(html).toHaveClass(/\bdark\b/)
    const draculaCtaBg = await primaryCta.evaluate(el => getComputedStyle(el).backgroundColor)

    const selectTheme = async (id: 'dracula' | 'emerald' | 'nord' | 'sunset' | 'daylight') => {
      await page.getByTestId('theme-picker-trigger').click()
      const option = page.getByTestId(`theme-option-${id}`)
      await expect(option).toBeVisible()
      await option.click()
      await expect(html).toHaveAttribute('data-theme', id)
    }

    // Switch to Emerald (updates both Nuxt UI primary color and page atmosphere).
    await selectTheme('emerald')
    await expect(html).toHaveClass(/\bdark\b/)
    const emeraldCtaBg = await primaryCta.evaluate(el => getComputedStyle(el).backgroundColor)
    expect(emeraldCtaBg).not.toBe(draculaCtaBg)

    // Switch to Nord and Sunset.
    await selectTheme('nord')
    const nordBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    await selectTheme('sunset')
    const sunsetCtaBg = await primaryCta.evaluate(el => getComputedStyle(el).backgroundColor)
    expect(sunsetCtaBg).not.toBe(emeraldCtaBg)
    expect(nordBg).not.toBe('')

    // Switch to Daylight (light color mode + light page surfaces).
    await selectTheme('daylight')
    await expect(html).toHaveClass(/\blight\b/)
    await expect(html).not.toHaveClass(/\bdark\b/)
    const daylightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    expect(daylightBg).not.toBe(nordBg)

    // Persists across reload via localStorage.
    await page.reload({ waitUntil: 'networkidle' })
    await expect(html).toHaveAttribute('data-theme', 'daylight')
    await expect(html).toHaveClass(/\blight\b/)

    // Switching back to Dracula restores dark mode.
    await selectTheme('dracula')
    await expect(html).toHaveClass(/\bdark\b/)
    await expect(html).not.toHaveClass(/\blight\b/)
  })
})
