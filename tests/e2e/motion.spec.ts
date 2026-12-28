import { expect, test, type Locator } from '@playwright/test'

import { enableAssistantFlag } from './flag-helpers'

const SKILLS_SECTION = '[data-aos-id="skills"]'

/** Parses the ty component of a computed `matrix(...)` transform (0 for `none`). */
function translateYOf(transform: string): number {
  const match = transform.match(/matrix\(([^)]*)\)/)
  if (!match)
    return 0
  const values = match[1].split(',').map(value => Number.parseFloat(value))
  return Number.isFinite(values[5]) ? values[5] : 0
}

test.describe('AOS tracer (ANIM-01)', () => {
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

    // AOS hides [data-aos] until its IntersectionObserver fires, so the
    // below-the-fold section is at opacity 0 with a downward translate.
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

    await expect(section).toHaveClass(/aos-animate/)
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
    const finalTransform = await section.evaluate(el => getComputedStyle(el).transform)
    expect(translateYOf(finalTransform), 'AOS animate state must collapse the translate').toBe(0)
  })

  test('reduced-motion project shows the Skills section visible and untransformed from first paint', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'reduced-motion', 'requires the reduced-motion emulation')

    await page.goto('/en', { waitUntil: 'load' })

    const section = page.locator(SKILLS_SECTION)
    await expect(section).toBeAttached()
    await expect(section).toHaveCSS('opacity', '1')
    await expect(section).toHaveCSS('transform', 'none')
  })

  test('no-JS project renders the Skills section text visible at opacity 1', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'no-js', 'requires the javaScriptEnabled false project')

    await page.goto('/en', { waitUntil: 'networkidle' })

    const section = page.locator(SKILLS_SECTION)
    await expect(section).toBeAttached()
    await expect(section).toContainText(/Skills/)
    await expect(section).toHaveCSS('opacity', '1')
    await expect(section).toHaveCSS('transform', 'none')
    await expect(section).not.toHaveClass(/aos-animate/)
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

    await enableAssistantFlag(page)
    await page.goto('/en', { waitUntil: 'networkidle' })

    // Prime keyboard modality so the subsequent programmatic focus matches :focus-visible.
    await page.keyboard.press('Tab')

    const navLink = page.locator('nav[aria-label="Primary"] a#experience')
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
    // On /en/works the Experience item is the active section; hover an inactive
    // item (About) so the hover colour/background utilities actually apply.
    const link = page.locator('nav[aria-label="Primary"] a#about')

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

    const scrollButton = page.getByTestId('scroll-to-top')
    await expect(scrollButton).toHaveCSS('opacity', '0')
    await expect(scrollButton).toHaveCSS('pointer-events', 'none')
    await expect(scrollButton).toHaveAttribute('tabindex', '-1')
    await expect(scrollButton).toHaveAttribute('aria-hidden', 'true')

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
      await expect(scrollButton).not.toHaveAttribute('aria-hidden', 'true')
      await expect(scrollButton).toHaveAttribute('aria-label', 'Scroll to top')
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

test.describe('design tokens and loading masks (ANIM-03/04)', () => {
  /** WCAG 2.x contrast ratio between two #rgb/#rrggbb colours. */
  function contrastRatio(fg: string, bg: string): number {
    const channel = (value: number) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    const parse = (value: string) => {
      const hex = value.trim().replace('#', '')
      const full = hex.length === 3 ? hex.split('').map(c => c + c).join('') : hex
      const [r, g, b] = [0, 2, 4].map(i => channel(parseInt(full.slice(i, i + 2), 16) / 255))
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const l1 = parse(fg)
    const l2 = parse(bg)
    const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1]
    return (hi + 0.05) / (lo + 0.05)
  }

  for (const path of ['/en', '/de']) {
    test(`uses the Newsreader display face and 4.5:1 muted/placeholder tokens on ${path}`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name === 'no-js', 'requires the client runtime for the hydration-dependent initials')
      await page.goto(path, { waitUntil: 'networkidle' })

      const cta = page.locator(`a[href="${path}/contact"].font-newsreader`)
      await expect(cta).toBeAttached()
      expect((await cta.evaluate(el => getComputedStyle(el).fontFamily)).toLowerCase()).toContain('newsreader')

      // ProfilePicture renders the initials fallback (the configured picture is empty).
      const initials = page.locator('span[role="img"]').filter({ hasText: /\S/ }).first()
      if (await initials.count()) {
        expect((await initials.evaluate(el => getComputedStyle(el).fontFamily)).toLowerCase()).toContain('newsreader')
      }

      const tokens = await page.evaluate(() => {
        const host = document.querySelector('.dark') ?? document.documentElement
        const style = getComputedStyle(host)
        return {
          muted: style.getPropertyValue('--font-muted').trim(),
          placeholder: style.getPropertyValue('--font-placeholder').trim(),
          card: style.getPropertyValue('--bg-card').trim(),
        }
      })

      expect(tokens.muted).toMatch(/^#[0-9a-f]{6}$/i)
      expect(tokens.placeholder).toMatch(/^#[0-9a-f]{6}$/i)
      expect(tokens.card).toMatch(/^#[0-9a-f]{6}$/i)
      expect(contrastRatio(tokens.muted, tokens.card)).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(tokens.placeholder, tokens.card)).toBeGreaterThanOrEqual(4.5)

      // Verify Nuxt UI v4 semantic primary color resolves to Dracula purple (not neutral gray).
      const ctaBg = await cta.evaluate(el => getComputedStyle(el).backgroundColor)
      const oklchMatch = ctaBg.match(/oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/)
      const rgbMatch = ctaBg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
      if (oklchMatch) {
        const [, , chroma, hue] = oklchMatch.map(Number)
        expect(chroma, `primary CTA must have chromatic saturation (${ctaBg})`).toBeGreaterThan(0.05)
        expect(hue, `primary CTA Dracula purple hue (${ctaBg})`).toBeGreaterThanOrEqual(260)
        expect(hue, `primary CTA Dracula purple hue (${ctaBg})`).toBeLessThanOrEqual(330)
      }
      else {
        expect(rgbMatch, `primary CTA background must be an oklch() or rgb() color, got ${ctaBg}`).not.toBeNull()
        const [, r, g, b] = rgbMatch!.map(Number)
        expect(r, `primary CTA Dracula purple red channel must exceed green (${ctaBg})`).toBeGreaterThan(g!)
        expect(b, `primary CTA Dracula purple blue channel must exceed green (${ctaBg})`).toBeGreaterThan(g!)
      }
    })
  }

  test('hover and active leave nav and CTA boxes unchanged', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'hover utilities are gated behind (hover: hover) under touch emulation')
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript')

    await page.goto('/en/works', { waitUntil: 'networkidle' })
    // On /en/works the Experience item is the active section; hover an inactive
    // item (About) so the hover utilities are exercised.
    const link = page.locator('nav[aria-label="Primary"] a#about')

    const geometry = () => link.evaluate((el) => {
      const rect = el.getBoundingClientRect()
      const style = getComputedStyle(el)
      return {
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        padding: style.padding,
        fontSize: style.fontSize,
      }
    })

    const before = await geometry()
    await link.hover()
    await page.waitForTimeout(300)
    expect(await geometry()).toEqual(before)

    await page.mouse.down()
    expect(await geometry()).toEqual(before)
    await page.mouse.up()

    await page.goto('/en', { waitUntil: 'networkidle' })
    const cta = page.locator('a[href="/en/contact"].font-newsreader')
    const ctaBefore = await cta.boundingBox()
    await cta.hover()
    await page.waitForTimeout(300)
    expect(await cta.boundingBox()).toEqual(ctaBefore)
  })

  test('print emulation forces every section visible with animations disabled and no reveal-hidden content', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'the AOS runtime and nav mask are client-only; print forcing is asserted with the client runtime')

    await page.goto('/en', { waitUntil: 'networkidle' })
    await page.emulateMedia({ media: 'print' })
    await page.waitForTimeout(400)

    const result = await page.evaluate(() => {
      const reveals = [...document.querySelectorAll('[data-aos]')]
      const hidden = reveals.filter(el => Number(getComputedStyle(el).opacity) < 1)
      const transitioning = reveals.filter(el => Number.parseFloat(getComputedStyle(el).transitionDuration) > 0)
      const masks = document.querySelectorAll('[data-route-mask]').length
      const skeletons = [...document.querySelectorAll('[data-testid^="section-skeleton-"]')]
      const visibleSkeletons = skeletons.filter(el => getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden').length
      const nav = document.querySelector('nav[aria-label="Primary"]')
      return {
        aosCount: reveals.length,
        hiddenCount: hidden.length,
        transitioningCount: transitioning.length,
        bodyBg: getComputedStyle(document.body).backgroundColor,
        navDisplay: nav ? getComputedStyle(nav).display : 'none',
        maskCount: masks,
        visibleSkeletonCount: visibleSkeletons,
      }
    })

    if (testInfo.project.name !== 'reduced-motion') {
      expect(result.aosCount, 'the home page must expose AOS elements').toBeGreaterThan(0)
    }
    expect(result.hiddenCount, 'print must not hide AOS content').toBe(0)
    expect(result.transitioningCount, 'print must disable AOS transitions').toBe(0)
    expect(result.bodyBg).toBe('rgb(255, 255, 255)')
    expect(result.navDisplay).toBe('none')
    expect(result.maskCount, '[data-route-mask] must be removed').toBe(0)
    expect(result.visibleSkeletonCount, 'print must hide inline skeletons').toBe(0)
  })

  test('with the assistant unconfigured it shows the fallback and no streaming mask', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires the dialog and trigger to be client-rendered')

    await enableAssistantFlag(page)
    await page.goto('/en')
    await page.getByTestId('assistant-trigger').click()

    await expect(page.getByTestId('assistant-fallback')).toBeVisible()
    await expect(page.locator('input')).toHaveCount(0)
    await expect(page.locator('[data-streaming-mask]')).toHaveCount(0)
  })

  test('removes route mask and exposes a standalone polite live region outside aria-hidden containers', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires the client shell and router')

    await page.goto('/en', { waitUntil: 'networkidle' })

    await expect(page.locator('[data-route-mask]')).toHaveCount(0)
    await expect(page.getByTestId('route-loading-skeleton')).toHaveCount(0)

    const live = page.locator('[role="status"][aria-live="polite"]')
    await expect(live.first()).toBeAttached()
    const hasAccessibleLiveRegion = await page.evaluate(() => {
      const regions = [...document.querySelectorAll('[role="status"][aria-live="polite"]')]
      return regions.some(el => !el.closest('[aria-hidden="true"]'))
    })
    expect(hasAccessibleLiveRegion, 'polite live region must sit outside aria-hidden containers').toBe(true)

    if (testInfo.project.name === 'mobile') {
      await page.goto('/en/works')
    }
    else {
      await page.locator('nav[aria-label="Primary"] a#experience').click()
      await expect(page).toHaveURL(/\/en\/experience$/)
    }
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('[data-testid^="section-skeleton-"]')).toHaveCount(0)
  })

  test('inline section skeletons appear on slow nav, stay hidden on fast nav, and preserve AOS on aborted nav', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires the client router')
    test.skip(testInfo.project.name === 'mobile', 'uses the desktop navbar')

    let shouldAbortAbout = false
    await page.route('**/en/about/**', async (route) => {
      await new Promise(resolve => setTimeout(resolve, 1200))
      if (shouldAbortAbout)
        await route.abort()
      else
        await route.continue()
    })
    await page.route('**/en/about', async (route) => {
      await new Promise(resolve => setTimeout(resolve, 1200))
      if (shouldAbortAbout)
        await route.abort()
      else
        await route.continue()
    })

    await page.goto('/en', { waitUntil: 'networkidle' })

    // Scroll through home sections first so AOS reveals them before an aborted nav.
    const aosIds = ['key-clients', 'skills', 'projects', 'live-sets']
    for (const id of aosIds) {
      const section = page.locator(`[data-aos-id="${id}"]`)
      await section.scrollIntoViewIfNeeded()
      await expect.poll(
        () => section.evaluate(el => Number.parseFloat(getComputedStyle(el).opacity)),
        { timeout: 5_000 },
      ).toBe(1)
    }

    // Observe inline skeleton insertions across slow, aborted, and fast navigations.
    await page.evaluate(() => {
      const w = window as unknown as { __skeletonShowCount?: number, __skeletonAnimNames?: string[] }
      w.__skeletonShowCount = 0
      w.__skeletonAnimNames = []
      const record = (el: Element) => {
        w.__skeletonShowCount = (w.__skeletonShowCount ?? 0) + 1
        const pulse = el.querySelector('span[role="presentation"]')
        if (pulse) {
          w.__skeletonAnimNames!.push(getComputedStyle(pulse).animationName)
        }
      }
      const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          for (const node of mutation.addedNodes) {
            if (!(node instanceof Element))
              continue
            if (node.matches('[data-testid^="section-skeleton-"][aria-busy="true"]')) {
              record(node)
            }
            for (const nested of node.querySelectorAll('[data-testid^="section-skeleton-"][aria-busy="true"]')) {
              record(nested)
            }
          }
        }
      })
      observer.observe(document.body, { childList: true, subtree: true })
    })

    // 1) Cancelled/aborted slow navigation must clean up skeletons, stay on /en,
    // and never strand previously revealed [data-aos] sections at opacity: 0.
    shouldAbortAbout = true
    await page.locator('nav a[href="/en/about"]').first().click()
    await expect(page.locator('[data-testid^="section-skeleton-"][aria-busy="true"]').first()).toBeVisible({ timeout: 3_000 })
    await page.locator('nav a[href="/en"]').first().click()
    await expect(page.locator('[data-testid^="section-skeleton-"]')).toHaveCount(0, { timeout: 5_000 })
    await page.waitForTimeout(300)
    await expect(page).toHaveURL(/\/en\/?$/)

    for (const id of aosIds) {
      const section = page.locator(`[data-aos-id="${id}"]`)
      await expect(section, `[data-aos-id="${id}"] must remain visible after aborted nav`).toBeVisible()
      await expect(section, `[data-aos-id="${id}"] must keep opacity 1 after aborted nav`).toHaveCSS('opacity', '1')
    }

    const abortSkeletonData = await page.evaluate(() => {
      const w = window as unknown as { __skeletonShowCount?: number, __skeletonAnimNames?: string[] }
      return { count: w.__skeletonShowCount ?? 0, anims: w.__skeletonAnimNames ?? [] }
    })
    expect(abortSkeletonData.count, 'slow navigation must render inline section skeletons').toBeGreaterThanOrEqual(1)
    if (testInfo.project.name === 'reduced-motion') {
      expect(abortSkeletonData.anims.length).toBeGreaterThan(0)
      for (const anim of abortSkeletonData.anims) {
        expect(anim, 'skeleton pulse must be disabled under reduced motion').toBe('none')
      }
    }

    // 2) Successful slow navigation renders skeletons and clears them after resolving.
    shouldAbortAbout = false
    await page.evaluate(() => {
      const w = window as unknown as { __skeletonShowCount?: number }
      w.__skeletonShowCount = 0
    })
    await page.locator('nav a[href="/en/about"]').first().click()
    await expect(page.locator('[data-testid^="section-skeleton-"][aria-busy="true"]').first()).toBeVisible({ timeout: 3_000 })
    await page.waitForURL(/\/en\/about\/?$/, { timeout: 5_000 })
    await expect(page.locator('[data-testid^="section-skeleton-"]')).toHaveCount(0, { timeout: 3_000 })

    const slowSkeletonShows = await page.evaluate(
      () => (window as unknown as { __skeletonShowCount?: number }).__skeletonShowCount ?? 0,
    )
    expect(slowSkeletonShows, 'slow navigation to /en/about must show inline section skeletons').toBeGreaterThanOrEqual(1)

    // 3) Warm/prefetch /en/contact and confirm fast navigation produces zero skeleton flashes.
    const contactLink = page.locator('nav a[href="/en/contact"]').first()
    await contactLink.hover()
    await page.waitForLoadState('networkidle')

    await page.evaluate(() => {
      const w = window as unknown as { __skeletonShowCount?: number }
      w.__skeletonShowCount = 0
    })
    await contactLink.click()
    await page.waitForURL(/\/en\/contact\/?$/, { timeout: 5_000 })
    await page.waitForTimeout(250)
    const fastSkeletonShows = await page.evaluate(
      () => (window as unknown as { __skeletonShowCount?: number }).__skeletonShowCount ?? 0,
    )
    expect(fastSkeletonShows, 'fast navigation must not flash inline section skeletons').toBe(0)
  })

  test('page/layout transitions are static and route mask is absent under reduced motion', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'reduced-motion', 'requires the reduced-motion emulation')

    await page.goto('/en', { waitUntil: 'networkidle' })
    await expect(page.locator('[data-route-mask]')).toHaveCount(0)

    const transitionDurations = await page.evaluate(() => {
      const probe = (cls: string) => {
        const el = document.createElement('div')
        el.className = cls
        document.body.appendChild(el)
        const duration = getComputedStyle(el).transitionDuration
        el.remove()
        return duration
      }
      return {
        page: probe('page-enter-active'),
        layout: probe('layout-enter-active'),
      }
    })
    expect(transitionDurations.page).toBe('0s')
    expect(transitionDurations.layout).toBe('0s')
  })

  test('initial /en HTML contains real portfolio content and zero section skeletons', async ({ request }) => {
    const res = await request.get('/en')
    expect(res.status()).toBe(200)
    const html = await res.text()
    expect(html).not.toContain('data-route-mask')
    expect(html).not.toContain('section-skeleton-')
    expect(html).toContain('Markus Wagner')
    expect(html).toContain('Key Clients')
  })
})

test.describe('section-level reveal applications (ANIM-01)', () => {
  const SECTION_APPLICATIONS = [
    { name: 'ExperienceTeaser', path: '/en', selector: '[data-aos-id="experience-teaser"]' },
    { name: 'Projects', path: '/en', selector: '[data-aos-id="projects"]' },
    { name: 'Certifications', path: '/en/about', selector: '[data-aos-id="certifications"]' },
    { name: 'Timeline', path: '/en/experience', selector: '[data-aos-id="timeline-item-2"]' },
    { name: 'Detail', path: '/en/works/apollo-kpi-dashboard', selector: '[data-aos-id="detail"]' },
  ] as const

  /** Document-space geometry, minus the pending transform so a reveal cannot look like a shift. */
  function measureSection(el: HTMLElement) {
    const rect = el.getBoundingClientRect()
    const match = getComputedStyle(el).transform.match(/matrix\(([^)]*)\)/)
    const translateY = match ? Number.parseFloat(match[1].split(',')[5]) : 0
    return {
      top: rect.top + window.scrollY - translateY,
      left: rect.left + window.scrollX,
      width: rect.width,
      height: rect.height,
    }
  }

  for (const item of SECTION_APPLICATIONS) {
    test(`${item.name} carries one reveal and exposes with an unchanged box`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name === 'mobile', 'below-the-fold geometry is measured on desktop')
      test.skip(testInfo.project.name === 'no-js', 'requires the AOS client runtime')

      await page.setViewportSize({ width: 1280, height: 800 })
      await page.goto(item.path, { waitUntil: 'networkidle' })
      await page.evaluate(() => window.scrollTo(0, 0))

      const section = page.locator(item.selector)

      if (testInfo.project.name === 'reduced-motion') {
        // Reduced motion must show every section from first paint with no pending state.
        await expect(section).toHaveCSS('opacity', '1')
        await expect(section).toHaveCSS('transform', 'none')
        return
      }

      await expect(section).toBeAttached()

      // Fit the viewport so the section starts comfortably below the fold (with
      // margin for webfont layout shifts before AOS.init runs). Measure the
      // untransformed document position and re-fit only when needed.
      const foldMargin = 120
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const doc = await section.evaluate(measureSection)
        const currentHeight = (await page.viewportSize())!.height
        if (doc.top - currentHeight >= foldMargin) break
        const height = Math.max(240, Math.floor(doc.top) - foldMargin)
        if (height === currentHeight) break
        await page.setViewportSize({ width: 1280, height })
        await page.reload({ waitUntil: 'networkidle' })
        await page.evaluate(() => window.scrollTo(0, 0))
      }

      const layoutBefore = await section.evaluate(measureSection)
      const viewportHeight = (await page.viewportSize())!.height
      expect(layoutBefore.top, `${item.name} must start below the fold at the initial scroll position`)
        .toBeGreaterThan(viewportHeight)

      await expect(section).toHaveCSS('opacity', '0')
      await expect(section).not.toHaveClass(/aos-animate/)
      const pendingTransform = await section.evaluate(el => getComputedStyle(el).transform)
      expect(translateYOf(pendingTransform), 'AOS pending state must translate the section').toBeGreaterThan(0)

      await section.scrollIntoViewIfNeeded()
      await expect(section).toHaveClass(/aos-animate/)
      await expect.poll(
        () => section.evaluate(el => Number.parseFloat(getComputedStyle(el).opacity)),
        { timeout: 5_000 },
      ).toBe(1)
      await page.waitForTimeout(500)

      const layoutAfter = await section.evaluate(measureSection)
      expect(layoutAfter.top).toBeCloseTo(layoutBefore.top, 0)
      expect(layoutAfter.left).toBeCloseTo(layoutBefore.left, 0)
      expect(layoutAfter.width).toBe(layoutBefore.width)
      expect(layoutAfter.height).toBe(layoutBefore.height)
      expect(layoutBefore.width).toBeCloseTo((await section.boundingBox())!.width, 0)
      expect(layoutBefore.height).toBeCloseTo((await section.boundingBox())!.height, 0)
    })
  }

  test('hero and intro content stays visible without scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 700 })

    await page.goto('/en', { waitUntil: 'networkidle' })
    const hero = page.locator('h1').first()
    await expect(hero).toHaveCSS('opacity', '1')
    await expect(hero).toHaveCSS('transform', 'none')
    await expect(hero).not.toHaveAttribute('data-aos')

    await page.goto('/en/about', { waitUntil: 'networkidle' })
    const aboutHeading = page.locator('h1').first()
    await expect(aboutHeading).toHaveCSS('opacity', '1')
    await expect(aboutHeading).toHaveCSS('transform', 'none')
    await expect(aboutHeading).not.toHaveAttribute('data-aos')

    await page.goto('/en/experience', { waitUntil: 'networkidle' })
    const experienceHeading = page.locator('h1').first()
    await expect(experienceHeading).toHaveCSS('opacity', '1')
    await expect(experienceHeading).toHaveCSS('transform', 'none')
    await expect(experienceHeading).not.toHaveAttribute('data-aos')
  })

  test('experience timeline items expose per-card AOS reveals without nesting on home teaser', async ({ page }, testInfo) => {
    await page.goto('/en/experience', { waitUntil: 'networkidle' })
    const articles = page.locator('ol article')
    const items = page.locator('ol > li[data-aos="fade-up"]')
    const articleCount = await articles.count()
    expect(articleCount).toBeGreaterThan(3)
    await expect(items).toHaveCount(articleCount)

    await page.goto('/en', { waitUntil: 'networkidle' })
    await expect(page.locator('[data-aos-id="experience-teaser"] [data-aos]')).toHaveCount(0)

    if (testInfo.project.name === 'desktop') {
      await page.locator('nav[aria-label="Primary"] a#experience').click()
      await expect(page).toHaveURL(/\/en\/experience\/?$/)
      await expect(page.locator('ol > li[data-aos="fade-up"]')).toHaveCount(articleCount)

      // Above-the-fold timeline item must already be settled so AOS does not
      // play a second showing animation on top of the route View Transition.
      const firstItem = page.locator('[data-aos-id="timeline-item-0"]')
      await expect(firstItem).toHaveClass(/aos-no-transition/)
      await expect(firstItem).toHaveCSS('opacity', '1')
      await expect(firstItem).toHaveCSS('transform', 'none')

      // Below-the-fold timeline items still reveal on scroll via AOS.
      const target = page.locator('[data-aos-id="timeline-item-2"]')
      await expect(target).not.toHaveClass(/aos-no-transition/)
      await target.scrollIntoViewIfNeeded()
      await expect(target).toHaveClass(/aos-animate/)
      await expect.poll(
        () => target.evaluate(el => Number.parseFloat(getComputedStyle(el).opacity)),
        { timeout: 5_000 },
      ).toBe(1)
    }
  })
})
