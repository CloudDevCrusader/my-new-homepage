import { expect, test } from '@playwright/test'
import { attachPageDiagnostics } from './helpers'

test.describe('Root redirect, primary SPA navigation & responsive chrome', () => {
  test('/ redirects cleanly to /en', async ({ page }) => {
    const diagnostics = attachPageDiagnostics(page)
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(page).toHaveURL(/\/en\/?$/)
    await expect(page.locator('h1').first()).toContainText('Markus Wagner')
    diagnostics.assertClean('root redirect')
  })

  test('clicking through primary navbar items performs error-free SPA navigation and updates active state', async ({ page }) => {
    const diagnostics = attachPageDiagnostics(page)
    await page.goto('/en', { waitUntil: 'networkidle' })

    // Mark window to verify client-side Vue Router transitions without full document reloads.
    await page.evaluate(() => {
      ;(window as unknown as { __spaSession?: string }).__spaSession = 'alive'
    })

    // The primary navbar currently exposes five items (home, experience, about,
    // cv, contact); works/writing catalogs live under the Experience section.
    const steps: Array<{ id: string, urlRe: RegExp, headingRe: RegExp }> = [
      { id: 'experience', urlRe: /\/en\/experience\/?$/, headingRe: /Experience/i },
      { id: 'about', urlRe: /\/en\/about\/?$/, headingRe: /About/i },
      { id: 'cv', urlRe: /\/en\/cv\/?$/, headingRe: /Markus Wagner/i },
      { id: 'contact', urlRe: /\/en\/contact\/?$/, headingRe: /Contact/i },
      { id: 'home', urlRe: /\/en\/?$/, headingRe: /Markus Wagner/i },
    ]

    for (const step of steps) {
      const navLink = page.locator(`nav[aria-label="Primary"] a#${step.id}`)
      await expect(navLink, `nav #${step.id} visible`).toBeVisible()
      await navLink.click()

      await expect(page).toHaveURL(step.urlRe)
      await expect(page.locator('h1').first()).toContainText(step.headingRe)
      await expect(navLink).toHaveAttribute('aria-current', 'page')
      await expect(navLink).toHaveClass(/text-highlighted/)

      const sessionMarker = await page.evaluate(
        () => (window as unknown as { __spaSession?: string }).__spaSession,
      )
      expect(sessionMarker, `SPA state preserved after clicking #${step.id}`).toBe('alive')
    }

    diagnostics.assertClean('SPA navbar walkthrough')
  })

  test('nested project and writing detail pages keep parent navbar section highlighted', async ({ page }) => {
    // Navbar.vue marks the Experience item active for /works/* and /writing/*
    // routes (the catalogs live under the Experience section).
    await page.goto('/en/works/apollo-kpi-dashboard', { waitUntil: 'networkidle' })
    await expect(page.locator('nav[aria-label="Primary"] a#experience')).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('nav[aria-label="Primary"] a#experience')).toHaveClass(/text-highlighted/)
    await expect(page.locator('nav[aria-label="Primary"] a#about')).not.toHaveAttribute('aria-current', 'page')

    await page.goto('/en/writing/riddle-rush', { waitUntil: 'networkidle' })
    await expect(page.locator('nav[aria-label="Primary"] a#experience')).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('nav[aria-label="Primary"] a#experience')).toHaveClass(/text-highlighted/)
    await expect(page.locator('nav[aria-label="Primary"] a#about')).not.toHaveAttribute('aria-current', 'page')
  })

  test('navbar placement adapts to viewport and never blocks top-right language toggle clicks', async ({ page }, testInfo) => {
    await page.goto('/en', { waitUntil: 'networkidle' })

    const nav = page.locator('nav[aria-label="Primary"]')
    await expect(nav).toBeVisible()
    const navBox = await nav.boundingBox()
    expect(navBox).not.toBeNull()

    const viewport = page.viewportSize()!
    if (testInfo.project.name === 'desktop') {
      expect(navBox!.y, 'Desktop navbar anchored at top').toBeLessThan(80)
    }
    else {
      expect(navBox!.y, 'Mobile navbar anchored at bottom').toBeGreaterThan(viewport.height - 100)
      expect(navBox!.x, 'Mobile navbar left bound').toBeGreaterThanOrEqual(0)
      expect(navBox!.x + navBox!.width, 'Mobile navbar right bound').toBeLessThanOrEqual(viewport.width)
    }

    // Verify top-most hit target over the language toggle belongs to language-toggle (not obscured by navbar wrapper).
    const toggle = page.getByTestId('language-toggle')
    await expect(toggle.locator('a, button').first()).toBeVisible()
    const interactiveEl = toggle.locator('a, button').first()
    const box = await interactiveEl.boundingBox()
    expect(box).not.toBeNull()

    const hitInsideToggle = await page.evaluate(({ x, y }) => {
      const hit = document.elementFromPoint(x, y)
      return Boolean(hit?.closest('[data-testid="language-toggle"]'))
    }, { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 })

    expect(hitInsideToggle, 'LanguageToggle interactive element must receive pointer hit').toBe(true)
  })

  test('scroll-to-top button appears only after scrolling and returns viewport to top', async ({ page }) => {
    await page.goto('/en/cv', { waitUntil: 'networkidle' })

    const scrollBtn = page.getByTestId('scroll-to-top')
    await expect(scrollBtn).toHaveCSS('opacity', '0')
    await expect(scrollBtn).toHaveCSS('pointer-events', 'none')
    await expect(scrollBtn).toHaveAttribute('aria-hidden', 'true')

    await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' }))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(400)
    await expect(scrollBtn).toHaveCSS('opacity', '1')
    await expect(scrollBtn).toHaveCSS('pointer-events', 'auto')
    await expect(scrollBtn).not.toHaveAttribute('aria-hidden', 'true')

    await scrollBtn.click()
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeLessThanOrEqual(5)
  })
})

test.describe('LanguageToggle launch bar, auto-collapse timer, drawer toggle & cookie persistence', () => {
  test('shows flag selector on launch, collapses after 3s behind chevron menu, and sets i18n cookie on switch', async ({ page }) => {
    await page.clock.install()
    await page.goto('/en/about', { waitUntil: 'networkidle' })

    const toggle = page.getByTestId('language-toggle')
    const initialDeLink = toggle.locator('a[href="/de/about"]')
    await expect(initialDeLink).toBeVisible()
    await expect(initialDeLink).toContainText('🇩🇪')
    await expect(toggle.getByRole('button', { name: /language menu/i })).toHaveCount(0)

    // Advance clock past HIDE_DELAY (3000ms) so selector collapses into compact chevron trigger.
    await page.clock.runFor(3200)

    const openBtn = toggle.getByRole('button', { name: 'Open language menu' })
    await expect(openBtn).toBeVisible()
    await expect(openBtn).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle.locator('a[href="/de/about"]')).not.toBeVisible()

    // Expand drawer and verify Close button & visible flag links.
    await openBtn.click()
    const closeBtn = toggle.getByRole('button', { name: 'Close language menu' })
    await expect(closeBtn).toBeVisible()
    await expect(closeBtn).toHaveAttribute('aria-expanded', 'true')
    await expect(toggle.locator('a[href="/de/about"]')).toBeVisible()

    // Collapse drawer again, then re-open and switch to German.
    await closeBtn.click()
    await expect(toggle.locator('a[href="/de/about"]')).not.toBeVisible()

    await toggle.getByRole('button', { name: 'Open language menu' }).click()
    await toggle.locator('a[href="/de/about"]').click()

    await expect(page).toHaveURL(/\/de\/about\/?$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'de-DE')

    const cookies = await page.context().cookies()
    const i18nCookie = cookies.find(c => c.name === 'i18n_redirected')
    expect(i18nCookie?.value).toBe('de')
  })
})
