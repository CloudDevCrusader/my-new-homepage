import { expect, test } from '@playwright/test'
import { attachPageDiagnostics } from './helpers'

async function waitForImgLoaded(
  locator: ReturnType<import('@playwright/test').Page['locator']>,
  options: { scroll?: boolean } = {},
) {
  if (options.scroll !== false)
    await locator.scrollIntoViewIfNeeded()
  await expect
    .poll(async () => locator.evaluate(el => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0), {
      timeout: 10_000,
    })
    .toBe(true)
}

test.describe('Image lightbox & thumbnail optimization', () => {
  test('project detail prose image serves smaller IPX WebP thumbnail, opens full-res original, and closes via X, Escape, and backdrop', async ({ page, request }) => {
    const diagnostics = attachPageDiagnostics(page)
    await page.goto('/en/works/wissintra-skill-database', { waitUntil: 'networkidle' })

    const trigger = page.getByTestId('zoomable-image-trigger').first()
    await expect(trigger).toBeVisible()
    const accessibleLabel = await trigger.getAttribute('aria-label')
    expect((accessibleLabel ?? '').trim().length).toBeGreaterThan(0)

    const thumbImg = trigger.locator('img')
    await waitForImgLoaded(thumbImg)

    const thumbSrc = (await thumbImg.getAttribute('src')) ?? ''
    const fullSrc = (await trigger.getAttribute('data-full-src')) ?? ''
    expect(thumbSrc).toContain('/_ipx/')
    expect(fullSrc).not.toContain('/_ipx/')
    expect(fullSrc).toContain('/notion/')

    const thumbNaturalWidth = await thumbImg.evaluate(el => (el as HTMLImageElement).naturalWidth)
    expect(thumbNaturalWidth).toBeGreaterThan(0)
    expect(thumbNaturalWidth).toBeLessThanOrEqual(800)

    // Compare actual served byte sizes: IPX thumbnail vs untouched full-resolution original.
    const [thumbRes, fullRes] = await Promise.all([
      request.get(thumbSrc),
      request.get(fullSrc),
    ])
    expect(thumbRes.status()).toBe(200)
    expect(fullRes.status()).toBe(200)
    const thumbBytes = (await thumbRes.body()).byteLength
    const fullBytes = (await fullRes.body()).byteLength
    expect(thumbBytes).toBeLessThan(fullBytes)

    // Open lightbox by clicking thumbnail trigger.
    await trigger.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()

    const lightboxImg = page.getByTestId('image-lightbox-img')
    await expect(lightboxImg).toBeVisible()
    const lightboxSrc = (await lightboxImg.getAttribute('src')) ?? ''
    expect(lightboxSrc).not.toContain('/_ipx/')
    expect(lightboxSrc).toContain('/notion/')
    await waitForImgLoaded(lightboxImg)

    const fullNaturalWidth = await lightboxImg.evaluate(el => (el as HTMLImageElement).naturalWidth)
    expect(fullNaturalWidth).toBeGreaterThan(thumbNaturalWidth)

    const closeBtn = page.getByTestId('image-lightbox-close')
    await expect(closeBtn).toBeVisible()
    const closeLabel = await closeBtn.getAttribute('aria-label')
    expect((closeLabel ?? '').trim().length).toBeGreaterThan(0)

    // Close via X button.
    await closeBtn.click()
    await expect(dialog).toBeHidden()

    // Re-open and close via Escape key.
    await trigger.click()
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()

    // Re-open and close by clicking the empty backdrop outside the centered figure.
    await trigger.click()
    await expect(dialog).toBeVisible()
    const backdrop = page.getByTestId('image-lightbox-backdrop')
    await backdrop.click({ position: { x: 12, y: 12 } })
    await expect(dialog).toBeHidden()

    diagnostics.assertClean('project detail lightbox')
  })

  test('home and about profile pictures serve small thumbnails and open full-resolution original', async ({ page }) => {
    const diagnostics = attachPageDiagnostics(page)

    // Home hero avatar: the page's only zoomable-image trigger wraps it.
    await page.goto('/en', { waitUntil: 'networkidle' })
    const homeAvatar = page.getByTestId('zoomable-image-trigger').locator('img')
    await expect(homeAvatar).toBeVisible()
    await waitForImgLoaded(homeAvatar)

    const homeSrc = (await homeAvatar.getAttribute('src')) ?? ''
    expect(homeSrc).toContain('/_ipx/')
    const homeNaturalWidth = await homeAvatar.evaluate(el => (el as HTMLImageElement).naturalWidth)
    expect(homeNaturalWidth).toBeGreaterThan(0)
    expect(homeNaturalWidth).toBeLessThanOrEqual(192)

    const homeTrigger = page.getByTestId('zoomable-image-trigger').first()
    await homeTrigger.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()

    const lightboxImg = page.getByTestId('image-lightbox-img')
    await expect(lightboxImg).toHaveAttribute('src', /\/assets\/profile_picture_mw\.png$/)
    await expect(lightboxImg).not.toHaveAttribute('src', /\/_ipx\//)
    await waitForImgLoaded(lightboxImg)
    const fullPortraitWidth = await lightboxImg.evaluate(el => (el as HTMLImageElement).naturalWidth)
    expect(fullPortraitWidth).toBeGreaterThan(1000)

    await page.getByTestId('image-lightbox-close').click()
    await expect(dialog).toBeHidden()

    // About page foreground profile picture + scrolled floating navbar avatar
    await page.goto('/en/about', { waitUntil: 'networkidle' })
    const aboutTrigger = page.getByTestId('zoomable-image-trigger').first()
    await expect(aboutTrigger).toBeVisible()
    await aboutTrigger.click()
    await expect(dialog).toBeVisible()
    await expect(lightboxImg).toHaveAttribute('src', /\/assets\/profile_picture_mw\.png$/)
    await page.getByTestId('image-lightbox-close').click()
    await expect(dialog).toBeHidden()

    await page.evaluate(() => window.scrollTo(0, 200))
    const navbarAvatar = page.locator('header nav a[aria-label="View profile"] img')
    await expect(navbarAvatar).toBeVisible()
    await waitForImgLoaded(navbarAvatar, { scroll: false })
    expect((await navbarAvatar.getAttribute('src')) ?? '').toContain('/_ipx/')

    diagnostics.assertClean('profile pictures lightbox')
  })

  test('animated GIF bypasses IPX while staying zoomable and project cards remain non-nested links', async ({ page }) => {
    const diagnostics = attachPageDiagnostics(page)

    // Animated GIF stays native (no /_ipx/) and opens in fullscreen lightbox.
    await page.goto('/en/works/aws-success-story-scalenc', { waitUntil: 'networkidle' })
    const gifTrigger = page.getByTestId('zoomable-image-trigger').first()
    await expect(gifTrigger).toBeVisible()
    const gifImg = gifTrigger.locator('img')
    await waitForImgLoaded(gifImg)
    const gifSrc = (await gifImg.getAttribute('src')) ?? ''
    expect(gifSrc).not.toContain('/_ipx/')
    expect(gifSrc).toMatch(/\.gif$/i)

    await gifTrigger.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(page.getByTestId('image-lightbox-img')).toHaveAttribute('src', /\.gif$/i)
    await page.getByTestId('image-lightbox-close').click()
    await expect(dialog).toBeHidden()

    // Project list cards serve IPX thumbnails for raster images with zero nested interactive buttons inside links.
    await page.goto('/en/works', { waitUntil: 'networkidle' })
    const nestedButtons = await page.locator('a button').count()
    expect(nestedButtons).toBe(0)

    const cardImgs = page.locator('ul.portfolio-grid img')
    const cardImgCount = await cardImgs.count()
    expect(cardImgCount).toBeGreaterThan(0)

    const rasterSrcs: string[] = []
    for (let i = 0; i < cardImgCount; i++) {
      const src = (await cardImgs.nth(i).getAttribute('src')) ?? ''
      if (/\.(?:jpe?g|png|webp|avif)$/i.test(src))
        rasterSrcs.push(src)
    }
    expect(rasterSrcs.length).toBeGreaterThan(0)
    for (const src of rasterSrcs) {
      expect(src).toContain('/_ipx/')
    }

    // Clicking the first project card navigates cleanly to its detail route.
    const firstCardLink = page.locator('ul.portfolio-grid a').first()
    const targetHref = await firstCardLink.getAttribute('href')
    expect(targetHref).toBeTruthy()
    await firstCardLink.click()
    await expect(page).toHaveURL(new RegExp(`${targetHref!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\/?$`))

    diagnostics.assertClean('gif bypass and project cards')
  })
})
