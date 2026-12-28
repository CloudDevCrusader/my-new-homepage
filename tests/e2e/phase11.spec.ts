import { expect, test } from '@playwright/test'
import { assertNoHorizontalOverflow } from './helpers'

const THIRD_PARTY_AUDIO_RE = /soundcloud\.com|mixcloud\.com/i
const THEMES = ['dracula', 'neo', 'light', 'dark', 'catppuccin-latte'] as const

test.describe('Key Client Logos (CLNT-01)', () => {
  for (const locale of ['/en', '/de'] as const) {
    test(`renders 8 loaded white-plate logos on ${locale} with proper alt text, fixed 96px height, and zero overflow`, async ({ page }) => {
      await page.goto(locale, { waitUntil: 'networkidle' })

      const plates = page.getByTestId('client-logo-plate')
      await expect(plates).toHaveCount(8)

      const beforeHeights = await plates.evaluateAll(els => els.map(el => Math.round(el.getBoundingClientRect().height)))
      for (const h of beforeHeights) {
        expect(h, `${locale} plate height before image decode`).toBe(96)
      }

      const imgs = plates.locator('img')
      await expect(imgs).toHaveCount(8)
      for (let i = 0; i < 8; i++) {
        const plate = plates.nth(i)
        const img = imgs.nth(i)
        await img.scrollIntoViewIfNeeded()

        await expect(plate).toHaveCSS('background-color', 'rgb(255, 255, 255)')
        const alt = (await img.getAttribute('alt'))?.trim() ?? ''
        expect(alt.length, `${locale} client #${i} non-empty alt`).toBeGreaterThan(0)
        expect(alt, `${locale} client #${i} alt must not expose filenames`).not.toMatch(/\.(webp|jpeg|jpg|png)$/i)

        await expect.poll(
          () => img.evaluate(el => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0),
          { timeout: 5_000 },
        ).toBe(true)
      }

      const afterHeights = await plates.evaluateAll(els => els.map(el => Math.round(el.getBoundingClientRect().height)))
      expect(afterHeights, `${locale} zero CLS plate height after decode`).toEqual(beforeHeights)
      await assertNoHorizontalOverflow(page, `${locale} key clients`)
    })
  }

  test('keeps white plates legible across themes and prints as a 4-column grid with zero skeletons', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop theme and print matrix')

    await page.goto('/en', { waitUntil: 'networkidle' })
    const plates = page.getByTestId('client-logo-plate')
    await expect(plates).toHaveCount(8)

    for (const theme of THEMES) {
      await page.evaluate((id) => {
        document.documentElement.setAttribute('data-theme', id)
      }, theme)
      await expect(plates.first(), `theme ${theme} white plate`).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    }

    await page.emulateMedia({ media: 'print' })
    await page.waitForTimeout(200)
    const printGrid = await page.evaluate(() => {
      const list = document.querySelector('[data-aos-id="key-clients"] ul')
      const columns = list ? getComputedStyle(list).gridTemplateColumns.trim().split(/\s+/).length : 0
      const visibleSkeletons = [...document.querySelectorAll('[data-testid^="section-skeleton-"]')]
        .filter(el => getComputedStyle(el).display !== 'none')
        .length
      return { columns, visibleSkeletons }
    })
    expect(printGrid.columns, 'print grid must use 4 columns').toBe(4)
    expect(printGrid.visibleSkeletons, 'print must show zero skeletons').toBe(0)
  })
})

test.describe('Live Sets / My Sound (SOUND-01)', () => {
  for (const locale of ['/en', '/de'] as const) {
    test(`blocks third-party iframes and network requests on initial ${locale} load`, async ({ page }, testInfo) => {
      const audioRequests: string[] = []
      page.on('request', (req) => {
        if (THIRD_PARTY_AUDIO_RE.test(req.url())) {
          audioRequests.push(req.url())
        }
      })

      await page.goto(locale, { waitUntil: 'networkidle' })
      await expect(page.locator('iframe')).toHaveCount(0)
      expect(audioRequests, `${locale} zero third-party audio requests before click`).toEqual([])

      const externalLinks = page.locator('[data-aos-id="live-sets"] a[target="_blank"]')
      const linkCount = await externalLinks.count()
      expect(linkCount).toBeGreaterThanOrEqual(2)
      for (let i = 0; i < linkCount; i++) {
        const link = externalLinks.nth(i)
        await expect(link).toHaveAttribute('href', /^https:\/\//)
        await expect(link).toHaveAttribute('rel', /noopener/)
        await expect(link).toHaveAttribute('rel', /noreferrer/)
      }

      if (testInfo.project.name === 'no-js') {
        await expect(page.locator('[data-testid^="section-skeleton-"]')).toHaveCount(0)
      }
    })
  }

  test('DE mobile Mixcloud facade fits inside 180px slot without clipping or overlap', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'Mobile 375px facade check')

    await page.goto('/de', { waitUntil: 'networkidle' })
    const mixcloudCard = page.getByTestId('audio-embed-card-mixcloud')
    await mixcloudCard.scrollIntoViewIfNeeded()

    const slotCheck = await mixcloudCard.evaluate((card) => {
      const btn = card.querySelector('[data-testid="audio-embed-load-mixcloud"]') as HTMLElement | null
      const slot = btn?.parentElement?.parentElement as HTMLElement | null
      const facade = btn?.parentElement as HTMLElement | null
      const text = facade?.querySelector('p') as HTMLElement | null
      if (!btn || !slot || !facade || !text)
        return null

      const btnRect = btn.getBoundingClientRect()
      const textRect = text.getBoundingClientRect()
      const overlaps = !(
        textRect.bottom <= btnRect.top + 1
        || btnRect.bottom <= textRect.top + 1
        || textRect.right <= btnRect.left + 1
        || btnRect.right <= textRect.left + 1
      )
      return {
        slotHeight: Math.round(slot.getBoundingClientRect().height),
        facadeScrollHeight: facade.scrollHeight,
        facadeClientHeight: facade.clientHeight,
        overlaps,
      }
    })

    expect(slotCheck, 'Mixcloud facade elements must exist').not.toBeNull()
    expect(slotCheck!.slotHeight).toBe(180)
    expect(slotCheck!.facadeScrollHeight).toBeLessThanOrEqual(slotCheck!.facadeClientHeight + 2)
    expect(slotCheck!.overlaps, 'disclosure copy must not overlap Load button').toBe(false)
    await assertNoHorizontalOverflow(page, 'DE mobile live sets')
  })

  test('clicking SoundCloud loads only one sandboxed iframe at fixed 300px height and unloads cleanly', async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop' && testInfo.project.name !== 'reduced-motion',
      'Interactive click-to-load test runs on desktop and reduced-motion',
    )

    const mixcloudRequests: string[] = []
    page.on('request', (req) => {
      if (/mixcloud\.com/i.test(req.url()))
        mixcloudRequests.push(req.url())
    })

    await page.route('https://w.soundcloud.com/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: '<!doctype html><html><body>Synthetic SoundCloud Player</body></html>',
      })
    })

    await page.goto('/en', { waitUntil: 'networkidle' })
    const soundcloudCard = page.getByTestId('audio-embed-card-soundcloud')
    await soundcloudCard.scrollIntoViewIfNeeded()

    const loadBtn = page.getByTestId('audio-embed-load-soundcloud')
    const slotHeightBefore = await loadBtn.evaluate(el => Math.round(el.parentElement!.parentElement!.getBoundingClientRect().height))
    expect(slotHeightBefore).toBe(300)

    await loadBtn.click()

    const iframe = page.locator('iframe')
    await expect(iframe).toHaveCount(1)
    await expect(iframe).toHaveAttribute('sandbox', /allow-scripts/)
    await expect(iframe).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin')

    const slotHeightAfter = await iframe.evaluate(el => Math.round(el.parentElement!.parentElement!.getBoundingClientRect().height))
    expect(slotHeightAfter, 'zero CLS slot height after loading SoundCloud').toBe(300)
    expect(mixcloudRequests, 'Mixcloud must stay idle when only SoundCloud is clicked').toEqual([])

    await page.getByTestId('audio-embed-unload-soundcloud').click()
    await expect(page.locator('iframe')).toHaveCount(0)
    await expect(page.getByTestId('audio-embed-load-soundcloud')).toBeVisible()
  })

  test('Mixcloud desktop error alert fits inside 120px slot with working external fallback link', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop Mixcloud 120px error-state check')

    await page.route('https://player-widget.mixcloud.com/**', async (route) => {
      await route.abort()
    })

    await page.goto('/en', { waitUntil: 'networkidle' })
    const mixcloudCard = page.getByTestId('audio-embed-card-mixcloud')
    await mixcloudCard.scrollIntoViewIfNeeded()

    await page.getByTestId('audio-embed-load-mixcloud').click()

    // Browsers do not fire native DOM `error` events on cross-origin or aborted <iframe> navigations;
    // keep route.abort() active for zero external calls and dispatch `error` to verify the @error handler UI.
    const iframe = mixcloudCard.locator('iframe')
    await expect(iframe).toBeAttached()
    await iframe.dispatchEvent('error')

    const alert = mixcloudCard.locator('[role="alert"]')
    await expect(alert).toBeVisible({ timeout: 5_000 })

    const fallbackLink = alert.locator('a[href^="https://www.mixcloud.com/"]')
    await expect(fallbackLink).toBeVisible()
    await expect(fallbackLink).toHaveAttribute('target', '_blank')
    await expect(fallbackLink).toHaveAttribute('rel', /noopener/)
    await expect(fallbackLink).toHaveAttribute('rel', /noreferrer/)

    const fit = await alert.evaluate((el) => {
      const slot = el.parentElement!.parentElement as HTMLElement
      return {
        slotHeight: Math.round(slot.getBoundingClientRect().height),
        scrollHeight: slot.scrollHeight,
        clientHeight: slot.clientHeight,
        alertHeight: Math.round(el.getBoundingClientRect().height),
      }
    })
    expect(fit.slotHeight).toBe(120)
    expect(fit.scrollHeight).toBeLessThanOrEqual(fit.clientHeight + 2)
    expect(fit.alertHeight).toBeLessThanOrEqual(120)
  })

  test('print mode hides facades and iframes while showing concise fallback text', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop print media emulation')

    await page.goto('/en', { waitUntil: 'networkidle' })
    await page.emulateMedia({ media: 'print' })
    await page.waitForTimeout(200)

    const result = await page.evaluate(() => {
      const section = document.querySelector('[data-aos-id="live-sets"]')
      if (!section)
        return null
      const loadBtn = section.querySelector('[data-testid="audio-embed-load-soundcloud"]') as HTMLElement | null
      const slot = loadBtn?.parentElement?.parentElement as HTMLElement | null
      const printText = section.querySelector('.hidden.print\\:flex') as HTMLElement | null
      const iframes = [...section.querySelectorAll('iframe')].filter(el => getComputedStyle(el).display !== 'none').length
      return {
        slotDisplay: slot ? getComputedStyle(slot).display : 'none',
        printTextDisplay: printText ? getComputedStyle(printText).display : 'none',
        printTextContent: printText?.textContent?.trim() ?? '',
        visibleIframes: iframes,
      }
    })

    expect(result).not.toBeNull()
    expect(result!.slotDisplay).toBe('none')
    expect(result!.visibleIframes).toBe(0)
    expect(result!.printTextDisplay).not.toBe('none')
    expect(result!.printTextContent).toContain('SoundCloud')
  })

  test('privacy pages document SoundCloud and Mixcloud click-consent embeds', async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop' && testInfo.project.name !== 'no-js',
      'Static privacy policy copy check runs on desktop and no-js',
    )

    for (const route of ['/en/datenschutz', '/de/datenschutz'] as const) {
      await page.goto(route, { waitUntil: 'networkidle' })
      const body = page.locator('body')
      await expect(body).toContainText('SoundCloud')
      await expect(body).toContainText('Mixcloud')
    }
  })
})
