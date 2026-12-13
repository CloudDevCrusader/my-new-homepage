import { expect, test } from '@playwright/test'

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
  '/de/works/apollo-kpi-dashboard',
  '/de/writing/riddle-rush',
]

test.describe('Core routes render cleanly with zero broken images or runtime errors', () => {
  for (const route of CORE_ROUTES) {
    test(`${route} loads without errors, overflow, or broken images`, async ({ page }) => {
      const consoleErrors: string[] = []
      const pageErrors: string[] = []
      page.on('console', (msg) => {
        if (msg.type() === 'error')
          consoleErrors.push(msg.text())
      })
      page.on('pageerror', err => pageErrors.push(err.message))

      const response = await page.goto(route, { waitUntil: 'networkidle' })
      expect(response?.status(), `${route} HTTP status`).toBe(200)

      await expect(page.locator('h1').first()).toBeVisible()

      // Every rendered <img> must load cleanly (naturalWidth > 0).
      const brokenImages = await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll('img'))
        await Promise.all(
          imgs.map(img =>
            img.complete
              ? Promise.resolve()
              : new Promise<void>((resolve) => {
                  img.loading = 'eager'
                  img.addEventListener('load', () => resolve(), { once: true })
                  img.addEventListener('error', () => resolve(), { once: true })
                  setTimeout(resolve, 3000)
                }),
          ),
        )
        return imgs
          .filter(img => !img.complete || img.naturalWidth === 0)
          .map(img => ({ src: img.getAttribute('src'), alt: img.getAttribute('alt') }))
      })
      expect(brokenImages, `${route} broken images`).toEqual([])

      // No horizontal viewport overflow on either desktop or mobile.
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }))
      expect(overflow.scrollWidth, `${route} horizontal overflow`).toBeLessThanOrEqual(overflow.innerWidth + 1)

      // Title branding must never leak the npm package name or double the portfolio suffix.
      const title = await page.title()
      expect(title).not.toContain('markuswagner-cloud')
      expect(title).not.toContain('Portfolio | Markus Wagner | Portfolio')

      expect(pageErrors, `${route} uncaught page errors`).toEqual([])
      expect(consoleErrors, `${route} console errors`).toEqual([])
    })
  }
})

test.describe('Design polish & UI audit regressions', () => {
  test('home hero renders initials avatar fallback (no empty img) and compact experience teaser', async ({ page }) => {
    await page.goto('/en', { waitUntil: 'networkidle' })

    const avatar = page.locator('[role="img"][aria-label="Markus Wagner"]')
    await expect(avatar).toBeVisible()
    await expect(avatar).toHaveText('MW')

    // Compact teaser shows at most 3 experience cards without dumping full role bodies.
    const teaserItems = page.locator('section ol > li')
    await expect(teaserItems).toHaveCount(3)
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
      const rawUrlLinks = await page.evaluate(() =>
        Array.from(document.querySelectorAll('a'))
          .map(a => (a.textContent ?? '').trim())
          .filter(text => /^https?:\/\//i.test(text)),
      )
      expect(rawUrlLinks, `${route} raw URL link text`).toEqual([])
    }

    await page.goto('/en/writing/riddle-rush', { waitUntil: 'networkidle' })
    await expect(page.locator('body')).not.toContainText('Project Checklist')
  })

  test('404 page shows styled recovery buttons and returns to active locale root', async ({ page }) => {
    const response = await page.goto('/en/this-page-does-not-exist', { waitUntil: 'networkidle' })
    expect(response?.status()).toBe(404)

    const homeLink = page.getByRole('link', { name: 'Go back home' })
    await expect(homeLink).toBeVisible()
    const bgColor = await homeLink.evaluate(el => getComputedStyle(el).backgroundColor)
    expect(bgColor).not.toBe('rgba(0, 0, 0, 0)')

    await homeLink.click()
    await expect(page).toHaveURL(/\/en\/?$/)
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
    await page.goto('/de', { waitUntil: 'networkidle' })
    await expect(page.locator('nav a#experience')).toHaveAttribute('aria-label', 'Erfahrung')
    await expect(page.locator('nav a#works')).toHaveAttribute('aria-label', 'Projekte')
    await expect(page.locator('nav a#about')).toHaveAttribute('aria-label', 'Über mich')

    await page.goto('/en', { waitUntil: 'networkidle' })
    await expect(page.locator('nav a#experience')).toHaveAttribute('aria-label', 'Experience')
    await expect(page.locator('nav a#works')).toHaveAttribute('aria-label', 'Works')
  })

  test('language switcher preserves dynamic detail route slug between EN and DE', async ({ page }) => {
    await page.goto('/en/works/apollo-kpi-dashboard', { waitUntil: 'networkidle' })

    const deLink = page.locator('a[href="/de/works/apollo-kpi-dashboard"]').first()
    await expect(deLink).toBeVisible()
    await deLink.click()
    await expect(page).toHaveURL(/\/de\/works\/apollo-kpi-dashboard\/?$/)
    await expect(page.locator('h1')).toContainText('Apollo KPI Dashboard')

    // Fallback DE detail page carries noindex; EN page stays indexable.
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)

    const enLink = page.locator('a[href="/en/works/apollo-kpi-dashboard"]').first()
    await enLink.click()
    await expect(page).toHaveURL(/\/en\/works\/apollo-kpi-dashboard\/?$/)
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
