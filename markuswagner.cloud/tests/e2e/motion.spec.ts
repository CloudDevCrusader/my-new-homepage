import { expect, test, type Locator } from '@playwright/test'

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

test.describe('accessible interactive states (ANIM-02)', () => {
  /** Computed outline of a focused element. */
  async function outlineOf(locator: Locator) {
    return locator.evaluate((el) => {
      const style = getComputedStyle(el)
      return {
        width: style.outlineWidth,
        style: style.outlineStyle,
        color: style.outlineColor,
        offset: style.outlineOffset,
      }
    })
  }

  test('keyboard focus shows a 2px ring on nav, card, button and footer controls', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for :focus-visible')

    await page.goto('/en', { waitUntil: 'networkidle' })

    // Prime keyboard modality so the subsequent programmatic focus matches :focus-visible.
    await page.keyboard.press('Tab')

    const navLink = page.locator('nav[aria-label="Primary"] a#works')
    await navLink.focus()
    const navRing = await outlineOf(navLink)
    expect(navRing.width, 'nav link outline width').toBe('2px')
    expect(navRing.style, 'nav link outline style').toBe('solid')
    expect(navRing.color, 'nav link outline color').not.toBe('rgb(0, 0, 0)')
    // The nav sits inside SpotlightButton's overflow-hidden container, so the
    // ring is inset and can never be clipped.
    expect(navRing.offset, 'nav link outline offset must be inset').toBe('-2px')

    const button = page.getByTestId('assistant-trigger')
    await button.focus()
    const buttonRing = await outlineOf(button)
    expect(buttonRing.width, 'assistant button outline width').toBe('2px')
    expect(buttonRing.style, 'assistant button outline style').toBe('solid')
    expect(buttonRing.offset, 'assistant button outline offset').toBe('2px')

    const footerLink = page.locator('footer a').first()
    await footerLink.focus()
    const footerRing = await outlineOf(footerLink)
    expect(footerRing.width, 'footer link outline width').toBe('2px')
    expect(footerRing.style, 'footer link outline style').toBe('solid')
    expect(footerRing.color, 'footer link outline color').not.toBe('rgb(0, 0, 0)')
    expect(footerRing.offset, 'footer link outline offset').toBe('2px')

    await page.goto('/en/works', { waitUntil: 'networkidle' })
    await page.keyboard.press('Tab')

    // The card sits inside an overflow-hidden spotlight, so it must use the inset
    // ring: 2px solid, offset -2px, never clipped.
    const card = page.locator('a[aria-label$="project link"]').first()
    await card.focus()
    const cardRing = await outlineOf(card)
    expect(cardRing.width, 'card link outline width').toBe('2px')
    expect(cardRing.style, 'card link outline style').toBe('solid')
    expect(cardRing.offset, 'card link outline offset must be inset').toBe('-2px')
  })

  test('a focused control is scrolled clear of the fixed navbar', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript')

    await page.goto('/en/works', { waitUntil: 'networkidle' })

    const navbar = page.locator('nav[aria-label="Primary"]')
    const navBox = await navbar.boundingBox()
    expect(navBox).not.toBeNull()

    // Desktop pins the navbar to the top, mobile to the bottom; park the card
    // under whichever edge is fixed, then focus it. The browser must scroll it
    // clear using the root scroll-padding-block.
    const viewport = page.viewportSize()!
    const pinnedToTop = (navBox!.y + navBox!.height) < 120
    await page.evaluate(({ pinnedToTop, viewportHeight }) => {
      const card = document.querySelector('a[aria-label$="project link"]') as HTMLElement | null
      if (!card)
        return
      const rect = card.getBoundingClientRect()
      const top = pinnedToTop
        ? window.scrollY + rect.top - 24
        : window.scrollY + rect.bottom - (viewportHeight - 24)
      window.scrollTo({ top, behavior: 'instant' })
    }, { pinnedToTop, viewportHeight: viewport.height })

    const card = page.locator('a[aria-label$="project link"]').first()
    await card.focus()
    const box = await card.boundingBox()
    expect(box).not.toBeNull()
    if (pinnedToTop) {
      expect(box!.y, 'focused card must not sit under the fixed top navbar')
        .toBeGreaterThanOrEqual(navBox!.y + navBox!.height - 1)
    }
    else {
      expect(box!.y + box!.height, 'focused card must not sit under the fixed bottom navbar')
        .toBeLessThanOrEqual(navBox!.y + 1)
    }
  })

  test('hover and active change colour without animating layout properties', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript')
    test.skip(testInfo.project.name === 'mobile', 'hover utilities are gated behind (hover: hover); the mobile project emulates touch')

    await page.goto('/en/works', { waitUntil: 'networkidle' })
    const link = page.locator('nav[aria-label="Primary"] a#writing')

    const geometry = () => link.evaluate((el) => {
      const rect = el.getBoundingClientRect()
      const style = getComputedStyle(el)
      return {
        width: rect.width,
        height: rect.height,
        padding: style.padding,
        fontSize: style.fontSize,
        color: style.color,
        backgroundColor: style.backgroundColor,
      }
    })

    const before = await geometry()
    await link.hover()
    // Let the 200ms colour transition settle before reading the computed style.
    await page.waitForTimeout(300)
    const hovered = await geometry()
    expect(hovered.color, 'hover must change the link colour').not.toBe(before.color)
    expect(hovered.backgroundColor, 'hover must change the link background').not.toBe(before.backgroundColor)
    expect(hovered.width).toBe(before.width)
    expect(hovered.height).toBe(before.height)
    expect(hovered.padding).toBe(before.padding)
    expect(hovered.fontSize).toBe(before.fontSize)

    await page.mouse.down()
    expect(await link.evaluate(el => el.matches(':active'))).toBe(true)
    const active = await geometry()
    expect(active.width).toBe(before.width)
    expect(active.height).toBe(before.height)
    expect(active.padding).toBe(before.padding)
    expect(active.fontSize).toBe(before.fontSize)
    await page.mouse.up()
  })

  test('the availability ping and spotlight spinner are motion-guarded', async ({ page }, testInfo) => {
    await page.goto('/en', { waitUntil: 'networkidle' })

    const ping = page.getByTestId('availability-ping')
    const spinner = page.getByTestId('spotlight-spinner').first()
    await expect(ping).toBeAttached()
    await expect(spinner).toBeAttached()

    const pingName = await ping.evaluate(el => getComputedStyle(el).animationName)
    const spinnerName = await spinner.evaluate(el => getComputedStyle(el).animationName)

    if (testInfo.project.name === 'reduced-motion') {
      expect(pingName, 'ping must not animate under prefers-reduced-motion').toBe('none')
      expect(spinnerName, 'spinner must not animate under prefers-reduced-motion').toBe('none')
    }
    else {
      expect(pingName).not.toBe('none')
      expect(spinnerName).not.toBe('none')
    }
  })

  test('scroll-to-top leaves the tab order when hidden and chooses instant or smooth from the preference', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the scroll spy and tab order')
    const startsReduced = testInfo.project.name === 'reduced-motion'
    const otherMotion: 'reduce' | 'no-preference' = startsReduced ? 'no-preference' : 'reduce'
    const firstBehavior: 'smooth' | 'auto' = startsReduced ? 'auto' : 'smooth'
    const secondBehavior: 'smooth' | 'auto' = startsReduced ? 'smooth' : 'auto'
    await page.addInitScript(() => {
      const anyWindow = window as unknown as {
        __scrollBehaviors: string[]
        scrollTo: (options: ScrollToOptions | number, y?: number) => void
      }
      anyWindow.__scrollBehaviors = []
      const original = anyWindow.scrollTo.bind(window)
      anyWindow.scrollTo = (options: ScrollToOptions | number, y?: number) => {
        const behavior = typeof options === 'object' && options !== null ? options.behavior : 'auto'
        anyWindow.__scrollBehaviors.push(behavior ?? 'auto')
        if (y === undefined)
          original(options)
        else
          original(options, y)
      }
    })

    await page.goto('/en/cv', { waitUntil: 'networkidle' })

    const scrollButton = page.getByRole('button', { name: 'scroll to top button' })
    await expect(scrollButton).toHaveCSS('opacity', '0')
    await expect(scrollButton).toHaveCSS('pointer-events', 'none')
    await expect(scrollButton).toHaveAttribute('tabindex', '-1')

    // Hidden means out of the tab order: the first Tab must skip the control.
    await expect(page.getByTestId('language-toggle').locator('a, button').first()).toBeAttached()
    await page.keyboard.press('Tab')
    const firstTabTarget = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null
      return el?.getAttribute('data-testid') ?? el?.tagName ?? null
    })
    expect(firstTabTarget, 'hidden scroll-to-top must be skipped by Tab').not.toBe('scroll-to-top')

    const lastBehavior = () => page.evaluate(
      () => (window as unknown as { __scrollBehaviors: string[] }).__scrollBehaviors.at(-1),
    )

    const scrollDown = async () => {
      await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' }))
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(800)
      await expect(scrollButton).toHaveCSS('opacity', '1')
      await expect(scrollButton).not.toHaveAttribute('tabindex', '-1')
    }

    await scrollDown()
    await scrollButton.click()
    await expect.poll(lastBehavior, { timeout: 3_000 }).toBe(firstBehavior)

    await page.emulateMedia({ reducedMotion: otherMotion })
    await scrollDown()
    await scrollButton.click()
    await expect.poll(lastBehavior, { timeout: 3_000 }).toBe(secondBehavior)
  })
})
