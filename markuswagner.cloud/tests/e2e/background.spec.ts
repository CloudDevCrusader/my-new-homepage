import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const BG = '[data-animated-background]'
const BLOB = '[data-aurora-blob]'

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
})
