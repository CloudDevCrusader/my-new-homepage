import { expect, test } from '@playwright/test'
import {
  assertCleanRouteRender,
  switchLanguageViaToggle,
} from './helpers'

const PHASE6_ROUTES = [
  '/en/cv',
  '/de/cv',
  '/en/impressum',
  '/de/impressum',
  '/en/datenschutz',
  '/de/datenschutz',
]

const CV_ROUTES = ['/en/cv', '/de/cv'] as const

test.describe('German CV education override (DE-01)', () => {
  test('/de/cv renders the German education entries instead of the English fallback', async ({ page }) => {
    await page.goto('/de/cv', { waitUntil: 'networkidle' })
    await expect(page.locator('body')).toContainText('ITS-Stuttgart — Stuttgart-Vaihingen')
    await expect(page.locator('body')).toContainText('Technisches Fachabitur')
    await expect(page.locator('body')).toContainText('Realschule Remseck, Pattonville')
    await expect(page.locator('body')).toContainText('Mittlerer Bildungsabschluss')
    await expect(page.locator('body')).toContainText('Silcherschule, Kornwestheim')
    await expect(page.locator('body')).toContainText('Grundschulabschluss')
    await expect(page.locator('body')).not.toContainText('Technical secondary school leaving certificate')
  })
})

test.describe('Phase 6 routes render cleanly without errors, broken images, raw URLs, or overflow', () => {
  for (const route of PHASE6_ROUTES) {
    test(`${route} loads cleanly on desktop and mobile`, async ({ page }) => {
      await assertCleanRouteRender(page, route)

      // Redundant external Google Drive resume links must be filtered out of /en/cv and /de/cv.
      if (route === '/en/cv' || route === '/de/cv') {
        await expect(page.locator('a[href*="docs.google.com"]')).toHaveCount(0)
      }
    })
  }
})

test.describe('CV route redirect, print trigger, and @media print layout (CV-01)', () => {
  test('/cv redirects to /en/cv', async ({ page }) => {
    await page.goto('/cv', { waitUntil: 'networkidle' })
    await expect(page).toHaveURL(/\/en\/cv\/?$/)
    await expect(page.locator('h1').first()).toBeVisible()
  })

  test('Print CV toolbar button invokes window.print()', async ({ page }) => {
    await page.goto('/en/cv', { waitUntil: 'networkidle' })

    await page.evaluate(() => {
      ;(window as unknown as { __printCalls: number }).__printCalls = 0
      window.print = () => {
        ;(window as unknown as { __printCalls: number }).__printCalls += 1
      }
    })

    await page.getByRole('button', { name: 'Print CV' }).click()
    const printCalls = await page.evaluate(() => (window as unknown as { __printCalls: number }).__printCalls)
    expect(printCalls).toBe(1)
  })

  for (const route of CV_ROUTES) {
    test(`${route} applies clean @media print layout without chrome or attr(href) URL injection`, async ({ page }) => {
      await page.goto(route, { waitUntil: 'networkidle' })

      const navbar = page.locator('nav[aria-label="Primary"]')
      const footer = page.locator('footer')
      const printToolbar = page.locator('[data-print-hide]')
      const languageToggle = page.getByTestId('language-toggle')

      // Wait for ClientOnly LanguageToggle hydration on screen before emulating print media.
      await expect(languageToggle.locator('a, button').first()).toBeAttached()
      await page.emulateMedia({ media: 'print' })

      await expect(navbar).not.toBeVisible()
      await expect(footer).not.toBeVisible()
      await expect(printToolbar).not.toBeVisible()
      await expect(languageToggle).not.toBeVisible()
      await expect(page.locator('h1').first()).toBeVisible()

      // Verify explicit display: none on chrome elements and light ink-on-white surfaces.
      const printStyles = await page.evaluate(() => {
        const navEl = document.querySelector('nav[aria-label="Primary"]')
        const footerEl = document.querySelector('footer')
        const toolbarEl = document.querySelector('[data-print-hide]')
        const langRootEl = document.querySelector('[data-testid="language-toggle"]')
        const sheetEl = document.querySelector('.cv-sheet')
        const headingEl = document.querySelector('.cv-sheet h1')

        return {
          navDisplay: navEl ? getComputedStyle(navEl).display : null,
          footerDisplay: footerEl ? getComputedStyle(footerEl).display : null,
          toolbarDisplay: toolbarEl ? getComputedStyle(toolbarEl).display : null,
          langWrapperDisplay: langRootEl ? getComputedStyle(langRootEl).display : null,
          bodyBg: getComputedStyle(document.body).backgroundColor,
          sheetBg: sheetEl ? getComputedStyle(sheetEl).backgroundColor : null,
          headingColor: headingEl ? getComputedStyle(headingEl).color : null,
        }
      })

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

  test('CV and Home pages expose matching locale PDF download links with download attribute', async ({ page }) => {
    const expectations: Array<{ route: string, pdfHref: string }> = [
      { route: '/en/cv', pdfHref: '/cv/markus-wagner-cv-en.pdf' },
      { route: '/en', pdfHref: '/cv/markus-wagner-cv-en.pdf' },
      { route: '/de/cv', pdfHref: '/cv/markus-wagner-cv-de.pdf' },
      { route: '/de', pdfHref: '/cv/markus-wagner-cv-de.pdf' },
    ]

    for (const { route, pdfHref } of expectations) {
      await page.goto(route, { waitUntil: 'networkidle' })
      const pdfLink = page.locator(`a[href="${pdfHref}"]`).first()
      await expect(pdfLink).toBeVisible()
      await expect(pdfLink).toHaveAttribute('download', '')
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

    // Switch EN -> DE on /impressum (works whether launch bar is still shown or collapsed).
    await switchLanguageViaToggle(page, '/de/impressum')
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
    await switchLanguageViaToggle(page, '/en/datenschutz')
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

    await switchLanguageViaToggle(page, '/de/cv')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)

    await switchLanguageViaToggle(page, '/en/cv')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index, follow/)
  })
})
