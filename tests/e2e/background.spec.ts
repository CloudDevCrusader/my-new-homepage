import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const BG = '[data-animated-background]'
const BLOB = '[data-aurora-blob]'

const THEMES = ['dracula', 'catppuccin-mocha', 'catppuccin-macchiato', 'catppuccin-frappe', 'catppuccin-latte'] as const
type ThemeId = typeof THEMES[number]

const scrollToBottom = async (page: Page) => {
  await page.evaluate(() => {
    const targets: (Element | null)[] = [
      document.scrollingElement,
      document.documentElement,
      document.body,
      document.getElementById('__nuxt'),
    ]
    for (const el of targets) {
      if (el) el.scrollTop = el.scrollHeight
    }
    window.scrollTo(0, document.body.scrollHeight)
  })
  // Let scroll-triggered layout settle.
  await page.waitForTimeout(200)
}

const expectCoversViewport = async (page: Page) => {
  const { rect, vw, vh } = await page.locator(BG).evaluate((el) => {
    const r = el.getBoundingClientRect()
    return {
      rect: { top: r.top, left: r.left, width: r.width, height: r.height },
      vw: window.innerWidth,
      vh: window.innerHeight,
    }
  })
  expect(rect.top).toBeLessThanOrEqual(0)
  expect(rect.left).toBeLessThanOrEqual(0)
  expect(rect.width).toBeGreaterThanOrEqual(vw)
  expect(rect.height).toBeGreaterThanOrEqual(vh)
}

test.describe('Animated background', () => {
  test('animated background covers the viewport after scrolling', async ({ page }) => {
    await page.goto('/en', { waitUntil: 'networkidle' })

    const bg = page.locator(BG)
    await expect(bg).toHaveCount(1)
    await expect(bg).toHaveAttribute('aria-hidden', 'true')
    await expect(bg).toHaveCSS('position', 'fixed')
    await expect(bg).toHaveCSS('pointer-events', 'none')

    await scrollToBottom(page)
    await expectCoversViewport(page)

    const { name, duration } = await page.locator(BLOB).first().evaluate((el) => {
      const cs = getComputedStyle(el)
      return { name: cs.animationName, duration: cs.animationDuration }
    })
    expect(name).not.toBe('none')
    expect(Number.parseFloat(duration)).toBeGreaterThanOrEqual(20)
  })

  test('long page keeps the background covering the viewport after scrolling', async ({ page }) => {
    await page.goto('/en/cv', { waitUntil: 'networkidle' })
    await scrollToBottom(page)
    await expectCoversViewport(page)
  })

  test('each theme has its own aurora palette', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires client-side theme switching')

    await page.goto('/en', { waitUntil: 'networkidle' })
    const html = page.locator('html')

    const selectTheme = async (id: ThemeId) => {
      await page.getByTestId('theme-picker-trigger').click()
      const option = page.getByTestId(`theme-option-${id}`)
      await expect(option).toBeVisible()
      await option.click()
      await expect(html).toHaveAttribute('data-theme', id)
      await expect(option).toBeHidden()
    }

    const values: string[] = []
    for (const id of THEMES) {
      await selectTheme(id)
      const value = await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--theme-aurora-1').trim(),
      )
      expect(value, `--theme-aurora-1 for ${id}`).not.toBe('')
      values.push(value)

      const bgImage = await page.locator(BLOB).first().evaluate(el => getComputedStyle(el).backgroundImage)
      expect(bgImage).toContain('radial-gradient')
    }
    expect(new Set(values).size).toBe(THEMES.length)
  })

  test('reduced motion makes the background static', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/en', { waitUntil: 'networkidle' })
    const reduced = await page.locator(BLOB).evaluateAll(els => els.map(el => getComputedStyle(el).animationName))
    expect(reduced.length).toBe(3)
    for (const name of reduced) expect(name).toBe('none')

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.reload({ waitUntil: 'networkidle' })
    const animated = await page.locator(BLOB).evaluateAll(els => els.map(el => getComputedStyle(el).animationName))
    for (const name of animated) expect(name).not.toBe('none')
  })

  test('background is not rendered in print', async ({ page }) => {
    await page.goto('/en', { waitUntil: 'networkidle' })
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator(BG)).toHaveCSS('display', 'none')
  })

  test('background never intercepts pointer hits', async ({ page }) => {
    await page.goto('/en', { waitUntil: 'networkidle' })
    const hitsBackground = await page.evaluate((selector) => {
      const el = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2)
      return !!el?.closest(selector)
    }, BG)
    expect(hitsBackground).toBe(false)
  })
})

const VIEWPORTS = [
  { name: 'mobile 375x812', width: 375, height: 812, deviceScaleFactor: 1 },
  { name: 'desktop 1280x800', width: 1280, height: 800, deviceScaleFactor: 1 },
  { name: 'ultrawide 3440x1440', width: 3440, height: 1440, deviceScaleFactor: 1 },
  { name: 'high-DPI 2560x1440@2x', width: 2560, height: 1440, deviceScaleFactor: 2 },
]

for (const vp of VIEWPORTS) {
  test.describe(`Animated background on ${vp.name}`, () => {
    test.use({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: vp.deviceScaleFactor,
    })

    test('covers the viewport without horizontal overflow', async ({ page }) => {
      await page.goto('/en', { waitUntil: 'networkidle' })
      await expectCoversViewport(page)
      const { scrollWidth, innerWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }))
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth)
    })
  })
}
