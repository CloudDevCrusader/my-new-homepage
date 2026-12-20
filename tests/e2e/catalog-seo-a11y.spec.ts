import { expect, test } from '@playwright/test'
import {
  assertCleanRouteRender,
  discoverImportedProjects,
} from './helpers'

const catalog = discoverImportedProjects()

const ALL_DETAIL_ROUTES: Array<{
  route: string
  expectedTitle: string
  expectedRobots: RegExp
}> = [
  ...catalog.company.flatMap(({ slug, title }) => [
    { route: `/en/works/${slug}`, expectedTitle: title, expectedRobots: /index, follow/ },
    { route: `/de/works/${slug}`, expectedTitle: title, expectedRobots: /noindex/ },
  ]),
  ...catalog.personal.flatMap(({ slug, title }) => [
    { route: `/en/writing/${slug}`, expectedTitle: title, expectedRobots: /index, follow/ },
    { route: `/de/writing/${slug}`, expectedTitle: title, expectedRobots: /noindex/ },
  ]),
]

test.describe('Full imported project & writing catalog E2E verification (EN + DE)', () => {
  for (const { route, expectedTitle, expectedRobots } of ALL_DETAIL_ROUTES) {
    test(`${route} renders "${expectedTitle}" with valid assets and robots policy`, async ({ page }, testInfo) => {
      // Full 22-route catalog sweep runs on desktop; mobile already covers representative routes & responsive shells.
      test.skip(testInfo.project.name !== 'desktop', 'Full catalog sweep runs once on desktop')

      await assertCleanRouteRender(page, route)
      await expect(page.locator('h1').first()).toHaveText(expectedTitle)
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', expectedRobots)
    })
  }
})

test.describe('Robots.txt & XML Sitemap integrity', () => {
  test('robots.txt and localized sitemaps list only valid HTTP 200 URLs and exclude noindex DE fallback routes', async ({ request }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'HTTP endpoint contract runs once')

    const robotsRes = await request.get('/robots.txt')
    expect(robotsRes.status()).toBe(200)
    const robotsText = await robotsRes.text()
    expect(robotsText).toContain('Sitemap: https://markuswagner.cloud/sitemap_index.xml')

    const indexRes = await request.get('/sitemap_index.xml')
    expect(indexRes.status()).toBe(200)
    const indexXml = await indexRes.text()
    expect(indexXml).toContain('/__sitemap__/en-US.xml')
    expect(indexXml).toContain('/__sitemap__/de-DE.xml')

    const [enSitemapRes, deSitemapRes] = await Promise.all([
      request.get('/__sitemap__/en-US.xml'),
      request.get('/__sitemap__/de-DE.xml'),
    ])
    expect(enSitemapRes.status()).toBe(200)
    expect(deSitemapRes.status()).toBe(200)

    const enXml = await enSitemapRes.text()
    const deXml = await deSitemapRes.text()

    // Extract <loc> and <image:loc> entries from both sitemaps.
    const extractPaths = (xml: string, tag: 'loc' | 'image:loc'): string[] =>
      Array.from(xml.matchAll(new RegExp(`<${tag}>https://markuswagner\\.cloud([^<]+)</${tag}>`, 'g')))
        .map(m => m[1]!)

    const enLocs = extractPaths(enXml, 'loc')
    const deLocs = extractPaths(deXml, 'loc')
    const imageLocs = [...new Set([...extractPaths(enXml, 'image:loc'), ...extractPaths(deXml, 'image:loc')])]

    expect(enLocs.length).toBeGreaterThanOrEqual(20)
    expect(deLocs).toEqual(expect.arrayContaining(['/de', '/de/about', '/de/contact', '/de/impressum', '/de/datenschutz']))

    // No DE fallback route (marked noindex) may appear as a <loc> in de-DE.xml.
    for (const forbiddenDeFallback of ['/de/cv', '/de/experience', '/de/works', '/de/writing']) {
      expect(
        deLocs.some(loc => loc === forbiddenDeFallback || loc.startsWith(`${forbiddenDeFallback}/`)),
        `de-DE.xml must exclude noindex fallback path ${forbiddenDeFallback}`,
      ).toBe(false)
    }

    // Every advertised page <loc> and <image:loc> must resolve with HTTP 200 on the static server.
    for (const urlPath of [...new Set([...enLocs, ...deLocs, ...imageLocs])]) {
      const res = await request.get(urlPath)
      expect(res.status(), `Sitemap URL ${urlPath} HTTP status`).toBe(200)
    }
  })
})

test.describe('Accessibility landmarks, interactive semantics & PII/security DOM invariants', () => {
  const AUDIT_ROUTES = [
    '/en',
    '/en/experience',
    '/en/works',
    '/en/works/brother-truck-showcase',
    '/en/writing/tutorialtranslator-net',
    '/en/about',
    '/en/contact',
    '/en/cv',
    '/en/impressum',
    '/en/datenschutz',
    '/de/impressum',
    '/de/datenschutz',
  ]

  for (const route of AUDIT_ROUTES) {
    test(`${route} satisfies landmarks, accessible names, interactive nesting, and link safety`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'DOM semantic audit runs once per route')

      await page.goto(route, { waitUntil: 'networkidle' })

      const expectedLang = route.startsWith('/de') ? 'de-DE' : 'en-US'
      await expect(page.locator('html')).toHaveAttribute('lang', expectedLang)
      await expect(page.locator('main')).toHaveCount(1)
      await expect(page.locator('nav[aria-label="Primary"]')).toHaveCount(1)
      await expect(page.locator('footer nav')).toHaveCount(1)
      await expect(page.locator('main h1').first()).toBeVisible()
      // Top-level and legal pages render a single h1; Markdown detail articles render a single header h1.
      if (route.includes('/works/') || route.includes('/writing/')) {
        await expect(page.locator('article > header > h1')).toHaveCount(1)
      }
      else {
        await expect(page.locator('h1')).toHaveCount(1)
      }

      const audit = await page.evaluate(() => {
        const missingImgAlt = Array.from(document.querySelectorAll('img'))
          .filter(img => !img.hasAttribute('alt'))
          .map(img => img.getAttribute('src'))

        const getAccessibleName = (el: Element): string => {
          const ariaLabel = el.getAttribute('aria-label')?.trim()
          if (ariaLabel)
            return ariaLabel
          const labelledBy = el.getAttribute('aria-labelledby')
          if (labelledBy) {
            const labelText = labelledBy
              .split(/\s+/)
              .map(id => document.getElementById(id)?.textContent?.trim() ?? '')
              .join(' ')
              .trim()
            if (labelText)
              return labelText
          }
          const text = el.textContent?.trim()
          if (text)
            return text
          const imgAlt = el.querySelector('img[alt]')?.getAttribute('alt')?.trim()
          if (imgAlt)
            return imgAlt
          const title = el.getAttribute('title')?.trim()
          return title ?? ''
        }

        const isRendered = (el: Element): boolean => {
          const style = getComputedStyle(el)
          return style.display !== 'none' && style.visibility !== 'hidden'
        }

        const unnamedControls = Array.from(document.querySelectorAll('a[href], button'))
          .filter(el => isRendered(el) && getAccessibleName(el).length === 0)
          .map(el => el.outerHTML.slice(0, 120))

        // Invalid HTML nesting: <button> wrapping <a> or <a> wrapping <button>.
        const nestedInteractive = [
          ...Array.from(document.querySelectorAll('button a')).map(el => `button>a: ${el.outerHTML.slice(0, 100)}`),
          ...Array.from(document.querySelectorAll('a button')).map(el => `a>button: ${el.outerHTML.slice(0, 100)}`),
        ]

        const unsafeBlankLinks = Array.from(document.querySelectorAll('a[target="_blank"]'))
          .filter(a => !(a.getAttribute('rel') ?? '').includes('noopener'))
          .map(a => a.getAttribute('href'))

        const leakedInternalLinks = Array.from(document.querySelectorAll('a[href]'))
          .map(a => a.getAttribute('href') ?? '')
          .filter(href => /^file:/i.test(href) || /notion\.so/i.test(href))

        return {
          missingImgAlt,
          unnamedControls,
          nestedInteractive,
          unsafeBlankLinks,
          leakedInternalLinks,
        }
      })

      expect(audit.missingImgAlt, `${route} images missing alt`).toEqual([])
      expect(audit.unnamedControls, `${route} controls without accessible name`).toEqual([])
      expect(audit.nestedInteractive, `${route} nested interactive button/link`).toEqual([])
      expect(audit.unsafeBlankLinks, `${route} target=_blank without rel*=noopener`).toEqual([])
      expect(audit.leakedInternalLinks, `${route} leaked file:// or notion.so links`).toEqual([])

      if (route.endsWith('/impressum') || route.endsWith('/datenschutz')) {
        await expect(page.locator('a[href^="tel:"]')).toHaveCount(0)
        const bodyText = await page.locator('body').innerText()
        expect(bodyText).not.toMatch(/(?:^|\s)\+49\b/)
        expect(bodyText).not.toMatch(/\b0049\b/)
      }
    })
  }
})
