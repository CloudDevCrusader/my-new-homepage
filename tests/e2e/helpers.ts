import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { expect, type Page } from '@playwright/test'

const CONTENT_PROJECT_DIR = path.resolve(process.cwd(), 'content/en/project')

export interface ProjectCatalog {
  company: Array<{ slug: string, title: string }>
  personal: Array<{ slug: string, title: string }>
}

export function discoverImportedProjects(): ProjectCatalog {
  const files = fs.readdirSync(CONTENT_PROJECT_DIR).filter(f => f.endsWith('.md')).sort()
  const company: Array<{ slug: string, title: string }> = []
  const personal: Array<{ slug: string, title: string }> = []

  for (const file of files) {
    const raw = fs.readFileSync(path.join(CONTENT_PROJECT_DIR, file), 'utf8')
    const { data } = matter(raw)
    const slug = String(data.slug ?? file.replace(/\.md$/, ''))
    const title = String(data.title ?? slug)
    if (data.kind === 'company')
      company.push({ slug, title })
    else if (data.kind === 'personal')
      personal.push({ slug, title })
  }

  return { company, personal }
}

export interface PageDiagnostics {
  consoleErrors: string[]
  pageErrors: string[]
  failedResponses: string[]
  assertClean: (label: string) => void
}

export function attachPageDiagnostics(
  page: Page,
  options: { allow404Document?: boolean } = {},
): PageDiagnostics {
  const consoleErrors: string[] = []
  const pageErrors: string[] = []
  const failedResponses: string[] = []

  page.on('console', (msg) => {
    if (msg.type() !== 'error')
      return
    const text = msg.text()
    if (options.allow404Document && text.includes('status of 404'))
      return
    consoleErrors.push(text)
  })

  page.on('pageerror', err => pageErrors.push(err.message))

  page.on('response', (res) => {
    if (res.status() < 400)
      return
    const url = res.url()
    if (!url.startsWith('http://127.0.0.1:') && !url.startsWith('http://localhost:'))
      return
    if (options.allow404Document && res.status() === 404 && res.request().resourceType() === 'document')
      return
    failedResponses.push(`${res.status()} ${res.request().resourceType()} ${new URL(url).pathname}`)
  })

  return {
    consoleErrors,
    pageErrors,
    failedResponses,
    assertClean(label: string) {
      expect(pageErrors, `${label} uncaught page errors`).toEqual([])
      expect(consoleErrors, `${label} console errors`).toEqual([])
      expect(failedResponses, `${label} failed network responses`).toEqual([])
    },
  }
}

export async function assertAllImagesLoaded(page: Page, label: string): Promise<void> {
  const issues = await page.evaluate(async () => {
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
      .filter((img) => {
        const src = img.getAttribute('src') ?? ''
        const isExternal = /^https?:\/\//i.test(src)
        return !img.complete || img.naturalWidth === 0 || isExternal
      })
      .map(img => ({
        src: img.getAttribute('src'),
        alt: img.getAttribute('alt'),
        naturalWidth: img.naturalWidth,
      }))
  })

  expect(issues, `${label} broken or external images`).toEqual([])
}

export async function assertNoHorizontalOverflow(page: Page, label: string): Promise<void> {
  const configuredWidth = page.viewportSize()?.width
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }))
  const targetWidth = configuredWidth ?? overflow.innerWidth
  expect(overflow.innerWidth, `${label} mobile layout viewport zoom-out`).toBeLessThanOrEqual(targetWidth + 1)
  expect(overflow.scrollWidth, `${label} horizontal overflow`).toBeLessThanOrEqual(targetWidth + 1)
}

export async function assertNoRawUrlLinks(page: Page, label: string): Promise<void> {
  const rawUrlLinks = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a'))
      .map(a => (a.textContent ?? '').trim())
      .filter(text => /^https?:\/\//i.test(text)),
  )
  expect(rawUrlLinks, `${label} raw URL link text`).toEqual([])
}

export async function assertTitleBranding(page: Page, label: string): Promise<void> {
  const title = await page.title()
  expect(title.trim().length, `${label} non-empty document title`).toBeGreaterThan(0)
  expect(title, `${label} package name leak`).not.toContain('markuswagner-cloud')
  expect(title, `${label} duplicate title suffix`).not.toContain('Portfolio | Markus Wagner | Portfolio')
}

export async function assertCleanRouteRender(page: Page, route: string): Promise<void> {
  const diagnostics = attachPageDiagnostics(page)
  const response = await page.goto(route, { waitUntil: 'networkidle' })
  expect(response?.status(), `${route} HTTP status`).toBe(200)

  await expect(page.locator('h1').first(), `${route} visible h1`).toBeVisible()
  await assertAllImagesLoaded(page, route)
  await assertNoHorizontalOverflow(page, route)
  await assertNoRawUrlLinks(page, route)
  await assertTitleBranding(page, route)
  diagnostics.assertClean(route)
}

export async function switchLanguageViaToggle(page: Page, targetHref: string): Promise<void> {
  const toggle = page.getByTestId('language-toggle')
  await expect(toggle).toBeVisible()

  // Wait for ClientOnly hydration inside LanguageToggle (either initial link bar or collapsed menu button).
  await expect(toggle.locator('a, button').first()).toBeAttached()
  // Hover to pause the 3s auto-collapse timer before checking visibility / clicking.
  await toggle.hover()

  const targetLink = toggle.locator(`a[href="${targetHref}"]`).first()
  if (!(await targetLink.isVisible())) {
    const openMenuButton = toggle.getByRole('button', { name: /Open language menu|Sprachmenü öffnen/ })
    await expect(openMenuButton).toBeVisible()
    await openMenuButton.click()
  }

  await expect(targetLink).toBeVisible()
  await targetLink.click()

  const escaped = targetHref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  await expect(page).toHaveURL(new RegExp(`${escaped}\\/?$`), { timeout: 15_000 })
}
