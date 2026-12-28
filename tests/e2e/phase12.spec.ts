import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'
import {
  assertNoHorizontalOverflow,
  attachPageDiagnostics,
} from './helpers'

const BILINGUAL_SLUG = 'bilingual-static-portfolios-with-nuxt-content'
const EN_ONLY_SLUG = 'building-reliable-serverless-comments'

const BREADCRUMB_ROUTES = [
  '/en/posts',
  `/en/posts/${BILINGUAL_SLUG}`,
  '/en/works',
  '/en/works/apollo-kpi-dashboard',
  '/en/writing',
  '/en/experience',
  '/en/about',
  '/en/cv',
  '/en/contact',
  '/en/impressum',
  '/en/datenschutz',
  '/de/posts',
] as const

test.describe('Posts list, tag filter & detail routes (POST-01)', () => {
  for (const locale of ['/en', '/de'] as const) {
    test(`${locale}/posts renders heading, posts, single footer nav, and tag filter bar`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name === 'mobile', 'Covered by dedicated mobile overflow spec')
      const diagnostics = attachPageDiagnostics(page)
      const response = await page.goto(`${locale}/posts`, { waitUntil: 'networkidle' })
      expect(response?.status()).toBe(200)

      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('footer nav')).toHaveCount(1)
      await expect(page.getByTestId('tag-filter-bar')).toBeVisible()
      await expect(page.locator('main ul > li').first()).toBeVisible()

      if (testInfo.project.name === 'desktop' && locale === '/en') {
        await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1)
        await expect(page.locator('link[rel="alternate"][hreflang="de"]')).toHaveCount(1)
        await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1)

        await page.getByTestId('tag-filter-nuxt').click()
        await expect(page.locator('main ul > li')).toHaveCount(1)

        await page.getByTestId('tag-filter-all').click()
        await expect(page.locator('main ul > li')).toHaveCount(2)
      }

      if (testInfo.project.name === 'no-js') {
        await expect(page.locator('[data-testid^="section-skeleton-"]')).toHaveCount(0)
      }

      diagnostics.assertClean(`${locale}/posts`)
    })
  }

  test('renders bilingual EN/DE post detail with SEO hreflang and DE fallback noindex parity', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'SEO/fallback matrix runs once on desktop')

    // EN translated post
    const enDiagnostics = attachPageDiagnostics(page)
    const enRes = await page.goto(`/en/posts/${BILINGUAL_SLUG}`, { waitUntil: 'networkidle' })
    expect(enRes?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('footer nav')).toHaveCount(1)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index,\s*follow/)
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1)
    await expect(page.locator('link[rel="alternate"][hreflang="de"]')).toHaveCount(1)
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1)
    enDiagnostics.assertClean(`/en/posts/${BILINGUAL_SLUG}`)

    // DE translated post (index, follow, no fallback alert)
    const deRes = await page.goto(`/de/posts/${BILINGUAL_SLUG}`, { waitUntil: 'networkidle' })
    expect(deRes?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index,\s*follow/)
    await expect(page.locator('article').getByText(/noch nicht auf Deutsch|not yet translated/i)).toHaveCount(0)

    // DE EN-only fallback post (noindex, follow + fallback alert)
    const fallbackRes = await page.goto(`/de/posts/${EN_ONLY_SLUG}`, { waitUntil: 'networkidle' })
    expect(fallbackRes?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex,\s*follow/)
    await expect(page.locator('article [role="alert"]').first().or(page.locator('article').getByText(/Englisch|English/i).first())).toBeVisible()
  })

  test('posts discovery links appear in Navbar, Footer, and HomePosts teaser', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Home discovery check runs on desktop')

    for (const locale of ['/en', '/de'] as const) {
      await page.goto(locale, { waitUntil: 'networkidle' })
      await expect(page.locator('nav[aria-label="Primary"] a#posts')).toBeVisible()
      await expect(page.locator('footer nav a[href*="/posts"]')).toBeVisible()

      const homePosts = page.locator('[data-aos-id="posts"]')
      await expect(homePosts).toBeVisible()
      await expect(homePosts.locator(`a[href*="/posts/${BILINGUAL_SLUG}"]`).first()).toBeVisible()
      await expect(homePosts.locator(`a[href$="${locale}/posts"]`).first()).toBeVisible()
    }
  })

  test('renders posts cleanly with reduced-motion and no-js profiles (no stuck skeletons)', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'reduced-motion' && testInfo.project.name !== 'no-js', 'Profile-specific check')

    for (const route of ['/en/posts', `/en/posts/${BILINGUAL_SLUG}`]) {
      const diagnostics = attachPageDiagnostics(page)
      const res = await page.goto(route, { waitUntil: 'networkidle' })
      expect(res?.status()).toBe(200)
      await expect(page.locator('h1').first()).toBeVisible()
      await expect(page.locator('[data-testid^="section-skeleton-"]')).toHaveCount(0)
      diagnostics.assertClean(`${testInfo.project.name} ${route}`)
    }

    await expect(page.getByTestId('comments-unavailable')).toBeVisible()
  })
})

test.describe('Site-wide breadcrumbs & responsive layout guardrails', () => {
  test('shows breadcrumbs across all subpages and hides them on print CV', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Breadcrumb sweep runs once on desktop')

    for (const route of BREADCRUMB_ROUTES) {
      const res = await page.goto(route, { waitUntil: 'networkidle' })
      expect(res?.status(), `${route} HTTP status`).toBe(200)
      const label = route.startsWith('/de') ? 'Brotkrümelnavigation' : 'breadcrumb'
      await expect(page.locator(`nav[aria-label="${label}"]`), `${route} breadcrumb visible`).toBeVisible()
    }

    await page.goto('/en/cv', { waitUntil: 'networkidle' })
    const breadcrumb = page.locator('nav[aria-label="breadcrumb"]')
    await expect(breadcrumb).toBeVisible()
    await page.emulateMedia({ media: 'print' })
    await expect(breadcrumb).toHaveCSS('display', 'none')
  })

  test('keeps left chrome, primary navbar, and language toggle separated at 768px on /de', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', '768px tablet clearance check runs on desktop project')

    await page.setViewportSize({ width: 768, height: 900 })
    await page.goto('/de', { waitUntil: 'networkidle' })

    const themeTrigger = page.getByTestId('theme-picker-trigger')
    await expect(themeTrigger).toBeVisible()
    const themeBox = await themeTrigger.boundingBox()
    expect(themeBox).not.toBeNull()

    let leftChromeRight = themeBox!.x + themeBox!.width
    const tourTrigger = page.getByTestId('tour-trigger')
    if (await tourTrigger.count() > 0 && await tourTrigger.first().isVisible()) {
      const tourBox = await tourTrigger.first().boundingBox()
      if (tourBox) {
        leftChromeRight = Math.max(leftChromeRight, tourBox.x + tourBox.width)
      }
    }

    const nav = page.locator('nav[aria-label="Primary"]')
    await expect(nav).toBeVisible()
    const navBox = await nav.boundingBox()
    expect(navBox).not.toBeNull()

    const rightToggle = page.getByTestId('language-toggle')
    await expect(rightToggle).toBeVisible()
    const rightToggleBox = await rightToggle.boundingBox()
    expect(rightToggleBox).not.toBeNull()

    expect(leftChromeRight, 'left chrome right edge must clear navbar left edge at 768px /de').toBeLessThanOrEqual(navBox!.x)
    expect(navBox!.x + navBox!.width, 'navbar right edge must clear language toggle at 768px /de').toBeLessThanOrEqual(rightToggleBox!.x)
  })

  test('produces zero horizontal overflow at 375px mobile on posts routes', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'Mobile 375px overflow check')

    for (const route of ['/en/posts', `/en/posts/${EN_ONLY_SLUG}`]) {
      const diagnostics = attachPageDiagnostics(page)
      const res = await page.goto(route, { waitUntil: 'networkidle' })
      expect(res?.status()).toBe(200)
      await expect(page.locator('h1').first()).toBeVisible()
      await assertNoHorizontalOverflow(page, route)
      diagnostics.assertClean(`mobile ${route}`)
    }
  })
})

test.describe('Static GitHub Pages degraded comments & XSS safety (COMM-01, COMM-02)', () => {
  for (const locale of ['/en', '/de'] as const) {
    test(`shows unavailable notice with zero API/auth requests on static ${locale} post detail`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name === 'mobile', 'Checked on desktop, reduced-motion, and no-js')

      const apiRequests: string[] = []
      page.on('request', (req) => {
        if (/\/api\/comments|\/api\/auth\/me/.test(req.url())) {
          apiRequests.push(req.url())
        }
      })

      const diagnostics = attachPageDiagnostics(page)
      const route = `${locale}/posts/${BILINGUAL_SLUG}`
      const res = await page.goto(route, { waitUntil: 'networkidle' })
      expect(res?.status()).toBe(200)

      await expect(page.getByTestId('comments-unavailable')).toBeVisible()
      expect(apiRequests, `${route} must issue zero comments/auth requests`).toEqual([])
      diagnostics.assertClean(`static degraded ${route}`)
    })
  }

  test('comments components contain zero v-html directives', () => {
    const commentsDir = path.resolve(process.cwd(), 'app/components/comments')
    const files = fs.readdirSync(commentsDir).filter(file => file.endsWith('.vue'))
    expect(files.length).toBeGreaterThan(0)
    for (const file of files) {
      const content = fs.readFileSync(path.join(commentsDir, file), 'utf8')
      expect(content, `${file} must never use v-html`).not.toContain('v-html')
    }
  })
})

// Note: scripts/serve-static.mjs serves .output/public built with
// commentsEnabled: false and authEnabled: false. Live Auth0/Redis/SSE handler
// contracts are verified unconditionally in tests/server/auth-routes.test.ts
// and tests/server/comments-routes.test.ts. Set E2E_LIVE_COMMENTS=1 against a
// live-enabled build to exercise the mocked browser flow below.
test.describe('Mocked live Auth0 + SSE comments', () => {
  test.skip(process.env.E2E_LIVE_COMMENTS !== '1', 'Requires a build with commentsEnabled/authEnabled enabled')

  test('renders signed-in POST comment as literal text (no XSS) and pauses/resumes SSE on visibilitychange', async ({ page }) => {
    const xssPayload = '<img src=x onerror=alert(1)>'
    const state = {
      eventSourceOpens: 0,
      eventSourceCloses: 0,
      comments: [
        {
          id: 'c-1',
          seq: 1,
          postSlug: BILINGUAL_SLUG,
          displayName: 'Grace Hopper',
          body: 'Initial comment',
          createdAt: '2026-12-28T00:00:00.000Z',
        },
      ],
    }

    await page.addInitScript(() => {
      const stats = { opens: 0, closes: 0 }
      ;(window as unknown as { __sseStats: typeof stats }).__sseStats = stats
      class MockEventSource {
        url: string
        onopen: (() => void) | null = null
        onerror: (() => void) | null = null
        constructor(url: string) {
          this.url = url
          stats.opens += 1
          setTimeout(() => this.onopen?.(), 10)
        }

        addEventListener() {}
        removeEventListener() {}
        close() {
          stats.closes += 1
        }
      }
      ;(window as unknown as { EventSource: unknown }).EventSource = MockEventSource
    })

    await page.route('**/api/auth/me', route => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ authenticated: true, user: { name: 'Ada Lovelace' } }),
    }))

    await page.route('**/api/comments**', async (route) => {
      if (route.request().method() === 'POST') {
        const body = route.request().postDataJSON() as { body: string }
        const created = {
          id: 'c-2',
          seq: 2,
          postSlug: BILINGUAL_SLUG,
          displayName: 'Ada Lovelace',
          body: body.body,
          createdAt: new Date().toISOString(),
        }
        state.comments.push(created)
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ ok: true, accepted: true, comment: created }),
        })
        return
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ comments: state.comments, latestSeq: state.comments.length }),
      })
    })

    await page.goto(`/en/posts/${BILINGUAL_SLUG}`, { waitUntil: 'networkidle' })
    await expect(page.getByTestId('comment-item')).toHaveCount(1)

    await page.waitForTimeout(1600)
    await page.locator('[data-testid="comments-form"] textarea').fill(xssPayload)
    await page.locator('[data-testid="comments-form"] button[type="submit"]').click()

    await expect(page.getByTestId('comment-item')).toHaveCount(2)
    await expect(page.getByTestId('comments-list')).toContainText(xssPayload)
    await expect(page.locator('[data-testid="comments-list"] img[src="x"]')).toHaveCount(0)

    const beforeHide = await page.evaluate(() => (window as unknown as { __sseStats: { opens: number, closes: number } }).__sseStats)
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    const afterHide = await page.evaluate(() => (window as unknown as { __sseStats: { opens: number, closes: number } }).__sseStats)
    expect(afterHide.closes).toBeGreaterThan(beforeHide.closes)

    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    const afterShow = await page.evaluate(() => (window as unknown as { __sseStats: { opens: number, closes: number } }).__sseStats)
    expect(afterShow.opens).toBeGreaterThan(beforeHide.opens)
  })
})
