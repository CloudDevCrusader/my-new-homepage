import { expect, test } from '@playwright/test'

test.describe('Portfolio tag filtering and per-page SEO metadata', () => {
  test('filters works by tag, expands extra tags, and resets to All', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Tag filter interaction runs once on desktop')

    await page.goto('/en/works', { waitUntil: 'networkidle' })

    const cards = page.locator('ul.portfolio-grid > li')
    const initialCount = await cards.count()
    expect(initialCount).toBeGreaterThan(2)

    const allButton = page.getByTestId('tag-filter-all')
    await expect(allButton).toHaveAttribute('aria-pressed', 'true')

    const b2bButton = page.getByTestId('tag-filter-b2b')
    await b2bButton.click()
    await expect(b2bButton).toHaveAttribute('aria-pressed', 'true')
    await expect(allButton).toHaveAttribute('aria-pressed', 'false')

    const filteredCount = await cards.count()
    expect(filteredCount).toBeGreaterThan(0)
    expect(filteredCount).toBeLessThan(initialCount)

    // Clicking the active tag again toggles back to All.
    await b2bButton.click()
    await expect(allButton).toHaveAttribute('aria-pressed', 'true')
    await expect(cards).toHaveCount(initialCount)

    // Expanding hidden tags reveals additional filter chips.
    const toggle = page.getByTestId('tag-filter-toggle')
    await expect(toggle).toBeVisible()
    const beforeExpandCount = await page.getByTestId('tag-filter-bar').locator('button').count()
    await toggle.click()
    const afterExpandCount = await page.getByTestId('tag-filter-bar').locator('button').count()
    expect(afterExpandCount).toBeGreaterThan(beforeExpandCount)
  })

  test('emits route-specific og:url and consolidated Person JSON-LD on detail pages', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'SEO metadata check runs once on desktop')

    await page.goto('/en/works/apollo-kpi-dashboard', { waitUntil: 'networkidle' })

    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      'content',
      'https://markuswagner.cloud/en/works/apollo-kpi-dashboard',
    )
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
      'content',
      'Apollo KPI Dashboard',
    )

    const ldScripts = page.locator('script[type="application/ld+json"]')
    await expect(ldScripts).toHaveCount(1)
    const jsonLd = await ldScripts.first().textContent()
    expect(jsonLd).toContain('Person')
    expect(jsonLd).toContain('Markus Wagner')
  })

  test('navbar always shows avatar and applies glow and zoom to the active page', async ({ page }) => {
    await page.goto('/en', { waitUntil: 'networkidle' })

    // Avatar is visible immediately at y=0 on root pages as well as subpages.
    const avatar = page.getByTestId('navbar-avatar')
    await expect(avatar).toBeVisible()
    await expect(avatar.locator('img')).toBeVisible()

    const homeLink = page.locator('nav[aria-label="Primary"] a#home')
    const worksLink = page.locator('nav[aria-label="Primary"] a#works')

    await expect(homeLink).toHaveAttribute('aria-current', 'page')
    const homeStyle = await homeLink.evaluate((el) => {
      const s = getComputedStyle(el)
      return { transform: s.transform, boxShadow: s.boxShadow }
    })
    expect(homeStyle.boxShadow).not.toBe('none')
    expect(homeStyle.transform).not.toBe('none')

    const inactiveStyle = await worksLink.evaluate(el => getComputedStyle(el).transform)
    expect(inactiveStyle).toBe('none')

    // Navigating shifts glow and zoom to the new active route while keeping the avatar visible.
    await worksLink.click()
    await expect(page).toHaveURL(/\/en\/works\/?$/)
    await expect(avatar).toBeVisible()
    await expect(worksLink).toHaveAttribute('aria-current', 'page')
    const activeWorksStyle = await worksLink.evaluate((el) => {
      const s = getComputedStyle(el)
      return { transform: s.transform, boxShadow: s.boxShadow }
    })
    expect(activeWorksStyle.boxShadow).not.toBe('none')
    expect(activeWorksStyle.transform).not.toBe('none')
  })
})
