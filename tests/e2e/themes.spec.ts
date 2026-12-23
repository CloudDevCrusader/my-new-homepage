import { expect, test } from '@playwright/test'

type ThemeId = 'dracula' | 'catppuccin-mocha' | 'catppuccin-macchiato' | 'catppuccin-frappe' | 'catppuccin-latte'

test.describe('Multi-theme Nuxt UI & page switcher', () => {
  test('switches between Dracula and Catppuccin flavors, toggles light/dark mode, and persists selection', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires client-side theme switching')

    await page.goto('/en', { waitUntil: 'networkidle' })

    const html = page.locator('html')
    const body = page.locator('body')
    const primaryCta = page.locator('a[href="/en/contact"].font-newsreader')

    const getSettledBackgroundColor = async (locator: typeof primaryCta) =>
      locator.evaluate(async (el) => {
        const transitions = el.getAnimations().filter(animation => animation instanceof CSSTransition)
        await Promise.all(transitions.map(transition => transition.finished.catch(() => {})))
        return getComputedStyle(el).backgroundColor
      })

    await expect(html).toHaveAttribute('data-theme', 'dracula')
    await expect(html).toHaveClass(/\bdark\b/)
    const draculaCtaBg = await getSettledBackgroundColor(primaryCta)
    const draculaBg = await getSettledBackgroundColor(body)

    const selectTheme = async (id: ThemeId) => {
      await page.getByTestId('theme-picker-trigger').click()
      const option = page.getByTestId(`theme-option-${id}`)
      await expect(option).toBeVisible()
      await option.click()
      await expect(html).toHaveAttribute('data-theme', id)
      await expect(option).toBeHidden()
    }

    // Switch to Catppuccin Mocha (updates both Nuxt UI primary color and page atmosphere).
    await selectTheme('catppuccin-mocha')
    await expect(html).toHaveClass(/\bdark\b/)
    await expect(primaryCta).not.toHaveCSS('background-color', draculaCtaBg)
    const mochaCtaBg = await getSettledBackgroundColor(primaryCta)

    // Switch to Catppuccin Macchiato and Catppuccin Frappé.
    await selectTheme('catppuccin-macchiato')
    await expect(primaryCta).not.toHaveCSS('background-color', mochaCtaBg)
    const macchiatoCtaBg = await getSettledBackgroundColor(primaryCta)
    await expect(body).not.toHaveCSS('background-color', draculaBg)
    const macchiatoBg = await getSettledBackgroundColor(body)
    expect(macchiatoBg).not.toBe('')

    await selectTheme('catppuccin-frappe')
    await expect(primaryCta).not.toHaveCSS('background-color', macchiatoCtaBg)
    await expect(primaryCta).not.toHaveCSS('background-color', mochaCtaBg)

    // Switch to Catppuccin Latte (light color mode + light page surfaces).
    await selectTheme('catppuccin-latte')
    await expect(html).toHaveClass(/\blight\b/)
    await expect(html).not.toHaveClass(/\bdark\b/)
    await expect(body).not.toHaveCSS('background-color', macchiatoBg)

    // Persists across reload via localStorage.
    await page.reload({ waitUntil: 'networkidle' })
    await expect(html).toHaveAttribute('data-theme', 'catppuccin-latte')
    await expect(html).toHaveClass(/\blight\b/)

    // Switching back to Dracula restores dark mode.
    await selectTheme('dracula')
    await expect(html).toHaveClass(/\bdark\b/)
    await expect(html).not.toHaveClass(/\blight\b/)
  })

  test('migrates legacy daylight localStorage preference to catppuccin-latte', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires client-side theme switching')

    await page.addInitScript(() => {
      localStorage.setItem('portfolio-theme', 'daylight')
    })

    await page.goto('/en', { waitUntil: 'networkidle' })

    const html = page.locator('html')
    await expect(html).toHaveAttribute('data-theme', 'catppuccin-latte')
    await expect(html).toHaveClass(/\blight\b/)
    await expect.poll(() => page.evaluate(() => localStorage.getItem('portfolio-theme'))).toBe('catppuccin-latte')
  })

  test('theme picker trigger never overlaps the centered desktop navbar with long Catppuccin labels', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktop viewport breakpoint check')

    await page.addInitScript(() => {
      localStorage.setItem('portfolio-theme', 'catppuccin-macchiato')
    })

    const checks: Array<{ path: string, width: number }> = [
      { path: '/en', width: 768 },
      { path: '/de', width: 768 },
      { path: '/en', width: 1024 },
      { path: '/en', width: 1280 },
      { path: '/de', width: 1024 },
      { path: '/de', width: 1280 },
    ]

    for (const { path, width } of checks) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(path, { waitUntil: 'networkidle' })

      const triggerBox = await page.getByTestId('theme-picker-trigger').boundingBox()
      const navBox = await page.locator('nav[aria-label="Primary"]').boundingBox()
      expect(triggerBox).not.toBeNull()
      expect(navBox).not.toBeNull()

      const overlapsHorizontally = triggerBox!.x < navBox!.x + navBox!.width && triggerBox!.x + triggerBox!.width > navBox!.x
      const overlapsVertically = triggerBox!.y < navBox!.y + navBox!.height && triggerBox!.y + triggerBox!.height > navBox!.y
      expect(overlapsHorizontally && overlapsVertically, `trigger overlaps navbar on ${path} at ${width}px`).toBe(false)
    }
  })
})
