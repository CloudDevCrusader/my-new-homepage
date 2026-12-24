import { expect, test } from '@playwright/test'
import {
  assertCleanRouteRender,
  assertNoRawUrlLinks,
  attachPageDiagnostics,
  switchLanguageViaToggle,
} from './helpers'

const CORE_ROUTES = [
  '/en',
  '/en/experience',
  '/en/works',
  '/en/writing',
  '/en/about',
  '/en/contact',
  '/en/works/apollo-kpi-dashboard',
  '/en/writing/riddle-rush',
  '/de',
  '/de/experience',
  '/de/works',
  '/de/writing',
  '/de/about',
  '/de/contact',
  '/de/works/apollo-kpi-dashboard',
  '/de/writing/riddle-rush',
]

test.describe('Core routes render cleanly with zero broken images or runtime errors', () => {
  for (const route of CORE_ROUTES) {
    test(`${route} loads without errors, overflow, raw URLs, or broken images`, async ({ page }) => {
      await assertCleanRouteRender(page, route)
    })
  }
})

test.describe('Design polish & UI audit regressions', () => {
  test('home hero renders profile picture and compact experience teaser', async ({ page }) => {
    await page.goto('/en', { waitUntil: 'networkidle' })

    // The hero profile picture is the page's only zoomable-image trigger; NuxtImg
    // serves an IPX thumbnail whose src still ends at the original asset path.
    const avatar = page.getByTestId('zoomable-image-trigger').locator('img')
    await expect(avatar).toBeVisible()
    await expect(avatar).toHaveAttribute('src', /\/assets\/profile_picture_mw\.png$/)
    await expect.poll(() => avatar.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)

    // Compact teaser shows at most 3 experience cards without dumping full role bodies.
    const teaserItems = page.locator('section ol > li')
    await expect(teaserItems).toHaveCount(3)
    await expect(teaserItems.first().locator('.portfolio-prose')).toHaveCount(0)

    // All 3 experience teaser logos load eagerly with high-contrast badge plates.
    const badges = page.locator('[data-testid="experience-logo-badge"]')
    await expect(badges).toHaveCount(3)
    await expect(badges.nth(0)).toHaveAttribute('data-badge-tone', 'light')
    await expect(badges.nth(1)).toHaveAttribute('data-badge-tone', 'dark')
    await expect(badges.nth(2)).toHaveAttribute('data-badge-tone', 'light')
    for (let i = 0; i < 3; i++) {
      const img = badges.nth(i).locator('img')
      await expect(img).not.toHaveAttribute('loading', 'lazy')
      const loaded = await img.evaluate(el => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0)
      expect(loaded, `experience teaser logo #${i}`).toBe(true)
    }
  })

  test('about page renders deduplicated certification badges', async ({ page }) => {
    await page.goto('/en/about', { waitUntil: 'networkidle' })
    const certImgs = page.locator('[data-aos-id="certifications"] img')
    await expect(certImgs).toHaveCount(2)
  })

  test('works, writing, and detail pages use a centered max-width container', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop container width check')

    for (const route of ['/en/works', '/en/writing', '/en/works/apollo-kpi-dashboard', '/en/writing/riddle-rush']) {
      await page.goto(route, { waitUntil: 'networkidle' })
      const box = await page.locator('section, article').first().boundingBox()
      expect(box, `${route} root container box`).not.toBeNull()
      expect(box!.width, `${route} container width`).toBeLessThanOrEqual(920)
      expect(box!.x, `${route} container horizontal centering`).toBeGreaterThan(100)
    }
  })

  test('no raw https:// URLs appear as visible link text and no Canvas checklist leaks', async ({ page }) => {
    for (const route of ['/en', '/en/about', '/en/works/apollo-kpi-dashboard', '/en/writing/riddle-rush']) {
      await page.goto(route, { waitUntil: 'networkidle' })
      await assertNoRawUrlLinks(page, route)
    }

    await page.goto('/en/writing/riddle-rush', { waitUntil: 'networkidle' })
    await expect(page.locator('body')).not.toContainText('Project Checklist')
  })

  test('404 page shows styled recovery buttons and returns to active EN or DE locale root', async ({ page }) => {
    const diagnostics = attachPageDiagnostics(page, { allow404Document: true })

    for (const { missingUrl, expectedHome, expectedHomeLabel } of [
      { missingUrl: '/en/this-page-does-not-exist', expectedHome: /\/en\/?$/, expectedHomeLabel: 'Go back home' },
      { missingUrl: '/de/diese-seite-existiert-nicht', expectedHome: /\/de\/?$/, expectedHomeLabel: 'Zurück zur Startseite' },
    ]) {
      const response = await page.goto(missingUrl, { waitUntil: 'networkidle' })
      expect(response?.status()).toBe(404)

      const homeLink = page.getByRole('link', { name: expectedHomeLabel })
      await expect(homeLink).toBeVisible()
      const bgColor = await homeLink.evaluate(el => getComputedStyle(el).backgroundColor)
      expect(bgColor).not.toBe('rgba(0, 0, 0, 0)')

      await homeLink.click()
      await expect(page).toHaveURL(expectedHome)
    }

    diagnostics.assertClean('404 recovery')
  })

  test('contact form renders corrected labels and accessible submit state', async ({ page }) => {
    await page.goto('/en/contact', { waitUntil: 'networkidle' })
    await expect(page.getByText('Full name')).toBeVisible()
    await expect(page.getByPlaceholder('Let\'s work together!')).toBeVisible()
    await expect(page.getByRole('button', { name: /send/i })).toBeVisible()
  })
})

test.describe('i18n navigation, language switcher & SEO metadata', () => {
  test('navbar labels reflect active locale', async ({ page }) => {
    // The primary navbar renders five items (home, experience, about, cv,
    // contact); the works/writing i18n keys are unused by the navbar.
    await page.goto('/de', { waitUntil: 'networkidle' })
    await expect(page.locator('nav a#home')).toHaveAttribute('aria-label', 'Start')
    await expect(page.locator('nav a#experience')).toHaveAttribute('aria-label', 'Erfahrung')
    await expect(page.locator('nav a#about')).toHaveAttribute('aria-label', 'Über mich')
    await expect(page.locator('nav a#cv')).toHaveAttribute('aria-label', 'Lebenslauf')
    await expect(page.locator('nav a#contact')).toHaveAttribute('aria-label', 'Kontakt')

    await page.goto('/en', { waitUntil: 'networkidle' })
    await expect(page.locator('nav a#home')).toHaveAttribute('aria-label', 'Home')
    await expect(page.locator('nav a#experience')).toHaveAttribute('aria-label', 'Experience')
    await expect(page.locator('nav a#about')).toHaveAttribute('aria-label', 'About')
    await expect(page.locator('nav a#cv')).toHaveAttribute('aria-label', 'CV')
    await expect(page.locator('nav a#contact')).toHaveAttribute('aria-label', 'Contact')
  })

  test('language switcher preserves dynamic detail route slug between EN and DE', async ({ page }) => {
    await page.goto('/en/works/apollo-kpi-dashboard', { waitUntil: 'networkidle' })
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')

    await switchLanguageViaToggle(page, '/de/works/apollo-kpi-dashboard')
    await expect(page.locator('h1')).toContainText('Apollo KPI Dashboard')
    await expect(page.locator('html')).toHaveAttribute('lang', 'de-DE')

    // Fallback DE detail page carries noindex; EN page stays indexable.
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)

    await switchLanguageViaToggle(page, '/en/works/apollo-kpi-dashboard')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index, follow/)
  })

  test('absolute hreflang links exist once for en, de, and x-default', async ({ page }) => {
    await page.goto('/en/works/apollo-kpi-dashboard', { waitUntil: 'networkidle' })

    await expect(page.locator('link[hreflang="en"]')).toHaveCount(1)
    await expect(page.locator('link[hreflang="de"]')).toHaveCount(1)
    await expect(page.locator('link[hreflang="x-default"]')).toHaveCount(1)
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute(
      'href',
      'https://markuswagner.cloud/en/works/apollo-kpi-dashboard',
    )
    await expect(page.locator('link[hreflang="de"]')).toHaveAttribute(
      'href',
      'https://markuswagner.cloud/de/works/apollo-kpi-dashboard',
    )
  })
})
