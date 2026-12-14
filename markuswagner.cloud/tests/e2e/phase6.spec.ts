import { expect, test } from '@playwright/test'

const PHASE6_ROUTES = [
  '/en/cv',
  '/de/cv',
  '/en/impressum',
  '/de/impressum',
  '/en/datenschutz',
  '/de/datenschutz',
]

const CV_ROUTES = ['/en/cv', '/de/cv'] as const

test.describe('Phase 6 routes render cleanly without errors, broken images, raw URLs, or overflow', () => {
  for (const route of PHASE6_ROUTES) {
    test(`${route} loads cleanly on desktop and mobile`, async ({ page }) => {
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

      // No raw https:// or http:// URLs appear as visible link text.
      const rawUrlLinks = await page.evaluate(() =>
        Array.from(document.querySelectorAll('a'))
          .map(a => (a.textContent ?? '').trim())
          .filter(text => /^https?:\/\//i.test(text)),
      )
      expect(rawUrlLinks, `${route} raw URL link text`).toEqual([])

      // Redundant external Google Drive resume links must be filtered out of /en/cv and /de/cv.
      if (route === '/en/cv' || route === '/de/cv') {
        await expect(page.locator('a[href*="docs.google.com"]')).toHaveCount(0)
      }

      expect(pageErrors, `${route} uncaught page errors`).toEqual([])
      expect(consoleErrors, `${route} console errors`).toEqual([])
    })
  }
})

test.describe('CV route redirect and @media print layout (CV-01)', () => {
  test('/cv redirects to /en/cv', async ({ page }) => {
    await page.goto('/cv', { waitUntil: 'networkidle' })
    await expect(page).toHaveURL(/\/en\/cv\/?$/)
    await expect(page.locator('h1').first()).toBeVisible()
  })

  for (const route of CV_ROUTES) {
    test(`${route} applies clean @media print layout without chrome or attr(href) URL injection`, async ({ page }) => {
      await page.goto(route, { waitUntil: 'networkidle' })

      const navbar = page.locator('nav[aria-label="Primary"]')
      const footer = page.locator('footer')
      const printToolbar = page.locator('[data-print-hide]')
      const otherLocaleHref = route === '/en/cv' ? '/de/cv' : '/en/cv'
      const languageToggleLink = page.locator(`a[href="${otherLocaleHref}"]`).first()

      // Wait for ClientOnly LanguageToggle hydration on screen before emulating print media.
      await expect(languageToggleLink).toBeVisible()
      await page.emulateMedia({ media: 'print' })

      await expect(navbar).not.toBeVisible()
      await expect(footer).not.toBeVisible()
      await expect(printToolbar).not.toBeVisible()
      await expect(languageToggleLink).not.toBeVisible()
      await expect(page.locator('h1').first()).toBeVisible()

      // Verify explicit display: none on chrome elements and light ink-on-white surfaces.
      const printStyles = await page.evaluate((altHref) => {
        const navEl = document.querySelector('nav[aria-label="Primary"]')
        const footerEl = document.querySelector('footer')
        const toolbarEl = document.querySelector('[data-print-hide]')
        const sheetEl = document.querySelector('.cv-sheet')
        const headingEl = document.querySelector('.cv-sheet h1')
        const langLink = document.querySelector(`a[href="${altHref}"]`)
        const langWrapper = langLink?.closest('div') ?? null

        return {
          navDisplay: navEl ? getComputedStyle(navEl).display : null,
          footerDisplay: footerEl ? getComputedStyle(footerEl).display : null,
          toolbarDisplay: toolbarEl ? getComputedStyle(toolbarEl).display : null,
          langWrapperDisplay: langWrapper ? getComputedStyle(langWrapper).display : null,
          bodyBg: getComputedStyle(document.body).backgroundColor,
          sheetBg: sheetEl ? getComputedStyle(sheetEl).backgroundColor : null,
          headingColor: headingEl ? getComputedStyle(headingEl).color : null,
        }
      }, otherLocaleHref)

      expect(printStyles.navDisplay, `${route} print navbar display`).toBe('none')
      expect(printStyles.footerDisplay, `${route} print footer display`).toBe('none')
      expect(printStyles.toolbarDisplay, `${route} print toolbar display`).toBe('none')
      expect(printStyles.langWrapperDisplay, `${route} print language toggle display`).toBe('none')
      expect(printStyles.bodyBg, `${route} print body background`).toBe('rgb(255, 255, 255)')
      expect(printStyles.sheetBg, `${route} print .cv-sheet background`).toBe('rgb(255, 255, 255)')
      expect(printStyles.headingColor, `${route} print heading dark ink`).not.toBe('rgb(255, 255, 255)')

      // No a::after pseudo-element injects raw http:// or https:// URLs in print.
      const injectedUrls = await page.evaluate(() =>
        Array.from(document.querySelectorAll('.cv-sheet a'))
          .map(a => getComputedStyle(a, '::after').content)
          .filter(content => /https?:\/\//i.test(content)),
      )
      expect(injectedUrls, `${route} print ::after injected URLs`).toEqual([])
    })
  }
})

test.describe('Hosted CV PDF artifacts and download links (CV-02)', () => {
  test('EN and DE CV PDFs are served with HTTP 200, application/pdf, %PDF- header, and size >= 5120 bytes', async ({ request }) => {
    for (const pdfPath of ['/cv/markus-wagner-cv-en.pdf', '/cv/markus-wagner-cv-de.pdf']) {
      const res = await request.get(pdfPath)
      expect(res.status(), `${pdfPath} HTTP status`).toBe(200)
      expect(res.headers()['content-type'], `${pdfPath} content-type`).toContain('application/pdf')

      const bytes = await res.body()
      expect(bytes.subarray(0, 5).toString('ascii'), `${pdfPath} %PDF- magic header`).toBe('%PDF-')
      expect(bytes.byteLength, `${pdfPath} byte length`).toBeGreaterThanOrEqual(5120)
    }
  })

  test('CV and Home pages expose matching locale PDF download links', async ({ page }) => {
    const expectations: Array<{ route: string, pdfHref: string }> = [
      { route: '/en/cv', pdfHref: '/cv/markus-wagner-cv-en.pdf' },
      { route: '/en', pdfHref: '/cv/markus-wagner-cv-en.pdf' },
      { route: '/de/cv', pdfHref: '/cv/markus-wagner-cv-de.pdf' },
      { route: '/de', pdfHref: '/cv/markus-wagner-cv-de.pdf' },
    ]

    for (const { route, pdfHref } of expectations) {
      await page.goto(route, { waitUntil: 'networkidle' })
      await expect(page.locator(`a[href="${pdfHref}"]`).first()).toBeVisible()
    }
  })
})

test.describe('Legal page footer reachability and EN <-> DE language switching (LEGAL-01)', () => {
  test('EN footer reaches Impressum and Datenschutz with unique hreflang and locale switcher works', async ({ page }) => {
    await page.goto('/en', { waitUntil: 'networkidle' })

    const impressumLink = page.locator('footer a[href="/en/impressum"]')
    await expect(impressumLink).toBeVisible()
    await impressumLink.click()

    await expect(page).toHaveURL(/\/en\/impressum\/?$/)
    await expect(page.locator('h1').first()).toBeVisible()
    await expect(page.locator('body')).toContainText('DDG')
    await expect(page.locator('body')).toContainText('[OWNER TODO:')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index, follow/)

    await expect(page.locator('link[hreflang="en"]')).toHaveCount(1)
    await expect(page.locator('link[hreflang="de"]')).toHaveCount(1)
    await expect(page.locator('link[hreflang="x-default"]')).toHaveCount(1)
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute('href', 'https://markuswagner.cloud/en/impressum')
    await expect(page.locator('link[hreflang="de"]')).toHaveAttribute('href', 'https://markuswagner.cloud/de/impressum')

    // Switch EN -> DE on /impressum.
    const switchToDe = page.locator('a[href="/de/impressum"]').first()
    await expect(switchToDe).toBeVisible()
    await switchToDe.click()
    await expect(page).toHaveURL(/\/de\/impressum\/?$/)
    await expect(page.locator('body')).toContainText('DDG')
    await expect(page.locator('body')).toContainText('[OWNER TODO:')

    // Navigate to EN Datenschutz via EN footer.
    await page.goto('/en', { waitUntil: 'networkidle' })
    const datenschutzLink = page.locator('footer a[href="/en/datenschutz"]')
    await expect(datenschutzLink).toBeVisible()
    await datenschutzLink.click()
    await expect(page).toHaveURL(/\/en\/datenschutz\/?$/)
    await expect(page.locator('body')).toContainText('GDPR')
  })

  test('DE footer reaches Datenschutz and Impressum and switches back to EN', async ({ page }) => {
    await page.goto('/de', { waitUntil: 'networkidle' })

    const datenschutzLink = page.locator('footer a[href="/de/datenschutz"]')
    await expect(datenschutzLink).toBeVisible()
    await datenschutzLink.click()

    await expect(page).toHaveURL(/\/de\/datenschutz\/?$/)
    await expect(page.locator('h1').first()).toBeVisible()
    await expect(page.locator('body')).toContainText('DSGVO')
    await expect(page.locator('body')).toContainText('[OWNER TODO:')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index, follow/)

    await expect(page.locator('link[hreflang="en"]')).toHaveCount(1)
    await expect(page.locator('link[hreflang="de"]')).toHaveCount(1)
    await expect(page.locator('link[hreflang="x-default"]')).toHaveCount(1)
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute('href', 'https://markuswagner.cloud/en/datenschutz')
    await expect(page.locator('link[hreflang="de"]')).toHaveAttribute('href', 'https://markuswagner.cloud/de/datenschutz')

    // Switch DE -> EN on /datenschutz.
    const switchToEn = page.locator('a[href="/en/datenschutz"]').first()
    await expect(switchToEn).toBeVisible()
    await switchToEn.click()
    await expect(page).toHaveURL(/\/en\/datenschutz\/?$/)
    await expect(page.locator('body')).toContainText('GDPR')

    // Verify DE footer Impressum link as well.
    await page.goto('/de', { waitUntil: 'networkidle' })
    const impressumLink = page.locator('footer a[href="/de/impressum"]')
    await expect(impressumLink).toBeVisible()
    await impressumLink.click()
    await expect(page).toHaveURL(/\/de\/impressum\/?$/)
    await expect(page.locator('body')).toContainText('DDG')
  })

  test('language switcher preserves /cv route between EN and DE with expected robots meta', async ({ page }) => {
    await page.goto('/en/cv', { waitUntil: 'networkidle' })
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index, follow/)

    const deLink = page.locator('a[href="/de/cv"]').first()
    await expect(deLink).toBeVisible()
    await deLink.click()
    await expect(page).toHaveURL(/\/de\/cv\/?$/)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)

    const enLink = page.locator('a[href="/en/cv"]').first()
    await expect(enLink).toBeVisible()
    await enLink.click()
    await expect(page).toHaveURL(/\/en\/cv\/?$/)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index, follow/)
  })
})
