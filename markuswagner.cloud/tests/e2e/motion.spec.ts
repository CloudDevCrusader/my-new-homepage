import { expect, test } from '@playwright/test'

const SKILLS_SECTION = '[data-reveal-tracer]'

/** Parses the ty component of a computed `matrix(...)` transform (0 for `none`). */
function translateYOf(transform: string): number {
  const match = transform.match(/matrix\(([^)]*)\)/)
  if (!match)
    return 0
  const values = match[1].split(',').map(value => Number.parseFloat(value))
  return Number.isFinite(values[5]) ? values[5] : 0
}

test.describe('v-reveal tracer (ANIM-01)', () => {
  test('below-the-fold Skills section stays visible-until-scrolled then reveals without layout shift', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'requires JavaScript and the default motion preference')

    // The hero ends around y=752 at 1280px wide, so the project's 800px tall viewport would
    // still intersect the Skills section. Narrow the height (never the width) so the
    // below-the-fold precondition is real and provable.
    await page.setViewportSize({ width: 1280, height: 700 })
    await page.goto('/en', { waitUntil: 'networkidle' })

    const section = page.locator(SKILLS_SECTION)
    await expect(section).toBeAttached()

    const before = await section.boundingBox()
    expect(before).not.toBeNull()
    expect(before!.y, 'Skills section must sit below the fold at the initial scroll position')
      .toBeGreaterThan(700)

    // The directive may add `reveal--pending` only after its first IntersectionObserver
    // callback proves the element is below the fold; above-the-fold content is never hidden.
    await expect(section).toHaveCSS('opacity', '0')
    const pendingTransform = await section.evaluate(el => getComputedStyle(el).transform)
    const pendingTranslateY = translateYOf(pendingTransform)
    expect(pendingTranslateY, 'pending state must translate the section').toBeGreaterThan(0)

    const layoutBefore = await section.evaluate((el, translateY) => {
      const html = el as HTMLElement
      const rect = html.getBoundingClientRect()
      return {
        top: rect.top + window.scrollY - translateY,
        left: rect.left + window.scrollX,
        width: html.offsetWidth,
        height: html.offsetHeight,
      }
    }, pendingTranslateY)

    await section.scrollIntoViewIfNeeded()

    await expect(section).toHaveClass(/reveal--in/)
    await expect.poll(
      () => section.evaluate(el => Number.parseFloat(getComputedStyle(el).opacity)),
      { timeout: 5_000 },
    ).toBe(1)
    // Let the 300/400ms opacity/transform transition finish before measuring.
    await page.waitForTimeout(500)

    const after = await section.boundingBox()
    expect(after).not.toBeNull()
    const layoutAfter = await section.evaluate((el) => {
      const html = el as HTMLElement
      const rect = html.getBoundingClientRect()
      return {
        top: rect.top + window.scrollY,
        left: rect.left + window.scrollX,
        width: html.offsetWidth,
        height: html.offsetHeight,
      }
    })

    // The pending translateY is gone and the document-space box is unchanged: the reveal
    // animates opacity/transform only and never shifts layout.
    expect(layoutAfter.top).toBeCloseTo(layoutBefore.top, 0)
    expect(layoutAfter.left).toBeCloseTo(layoutBefore.left, 0)
    expect(layoutAfter.width).toBe(layoutBefore.width)
    expect(layoutAfter.height).toBe(layoutBefore.height)
    expect(after!.width).toBeCloseTo(before!.width, 0)
    expect(after!.height).toBeCloseTo(before!.height, 0)
    await expect(section).toHaveCSS('transform', 'none')
  })

  test('reduced-motion project shows the Skills section visible and untransformed from first paint', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'reduced-motion', 'requires the reduced-motion emulation')

    await page.goto('/en', { waitUntil: 'load' })

    const section = page.locator(SKILLS_SECTION)
    await expect(section).toBeAttached()
    await expect(section).toHaveCSS('opacity', '1')
    await expect(section).toHaveCSS('transform', 'none')
    await expect(section).not.toHaveClass(/reveal--pending/)
    await expect(section).not.toHaveClass(/reveal--in/)
  })

  test('no-JS project renders the Skills section text visible at opacity 1', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'no-js', 'requires the javaScriptEnabled false project')

    await page.goto('/en', { waitUntil: 'networkidle' })

    const section = page.locator(SKILLS_SECTION)
    await expect(section).toBeAttached()
    await expect(section).toContainText(/Skills/)
    await expect(section).toHaveCSS('opacity', '1')
    await expect(section).toHaveCSS('transform', 'none')
    await expect(section).not.toHaveClass(/reveal--pending/)
  })
})
