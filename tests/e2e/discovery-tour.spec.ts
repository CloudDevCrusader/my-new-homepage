import { expect, test, type Page } from '@playwright/test'

import { enableDiscoveryTourFlag } from './flag-helpers'
import { assertNoHorizontalOverflow, attachPageDiagnostics, switchLanguageViaToggle } from './helpers'

const TOUR_STORAGE_KEY = 'portfolio-discovery-tour'

/** Nuxt UI toast container (`li`) inside the toaster viewport, matched by title text. */
function toastByTitle(page: Page, title: string) {
  return page.locator('[data-slot="viewport"] li[data-slot="base"]', { hasText: title })
}

interface Box {
  x: number
  y: number
  width: number
  height: number
}

function boxesOverlap(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
}

async function readTourState(page: Page): Promise<{ version: number, status: string } | null> {
  const raw = await page.evaluate(key => localStorage.getItem(key), TOUR_STORAGE_KEY)
  return raw ? JSON.parse(raw) as { version: number, status: string } : null
}

test.describe('Discovery Tour — flag-off default isolation (D-06)', () => {
  for (const path of ['/en', '/de']) {
    test(`no tour chrome, invite toast, dialog, or storage mutations on ${path} with the flag off`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for localStorage inspection')

      const diagnostics = attachPageDiagnostics(page)
      await page.goto(path, { waitUntil: 'networkidle' })

      await expect(page.getByTestId('tour-trigger')).toHaveCount(0)
      await expect(page.getByTestId('tour-dialog')).toHaveCount(0)
      await expect(page.getByTestId('tour-backdrop')).toHaveCount(0)
      await expect(page.getByText('New here? Take a quick tour', { exact: true })).toHaveCount(0)
      await expect(page.getByText('Neu hier? Kurze Tour starten', { exact: true })).toHaveCount(0)

      const state = await readTourState(page)
      expect(state, 'flag-off must leave tour storage untouched').toBeNull()

      diagnostics.assertClean(`flag-off ${path}`)
    })
  }
})

test.describe('Discovery Tour — first-visit invite toast & dismiss persistence (D-01, D-06)', () => {
  test('invite toast sits bottom-left clear of corner controls and mobile nav; Dismiss persists and suppresses it on reload', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the invite toast and localStorage')

    await enableDiscoveryTourFlag(page)
    await page.goto('/en', { waitUntil: 'networkidle' })

    const toast = toastByTitle(page, 'New here? Take a quick tour')
    await expect(toast).toBeVisible()

    const toastBox = await toast.boundingBox()
    const viewport = page.viewportSize()
    expect(toastBox).not.toBeNull()
    expect(viewport).not.toBeNull()
    expect(toastBox!.x, 'invite toast must sit in the bottom-left quadrant').toBeLessThan(viewport!.width / 2)

    for (const selector of ['[data-testid="calendly-fab"]', '[data-testid="language-toggle"]', 'nav[aria-label="Primary"]']) {
      const target = page.locator(selector).first()
      if (await target.count() === 0)
        continue
      const targetBox = await target.boundingBox()
      if (!targetBox)
        continue
      expect(boxesOverlap(toastBox!, targetBox), `invite toast must not overlap ${selector}`).toBe(false)
    }

    await toast.getByRole('button', { name: 'Dismiss', exact: true }).click()
    await expect(toast).toHaveCount(0)

    const dismissed = await readTourState(page)
    expect(dismissed).not.toBeNull()
    expect(dismissed!.version).toBe(1)
    expect(dismissed!.status).toBe('dismissed')

    // Reload: the invite toast must never re-appear once dismissed.
    await page.reload({ waitUntil: 'networkidle' })
    await expect(page.getByTestId('tour-trigger')).toBeVisible()
    await expect(toastByTitle(page, 'New here? Take a quick tour')).toHaveCount(0)
  })
})

test.describe('Discovery Tour — flag-on core journey (D-01, D-02, D-04)', () => {
  test('start from toast, step through 5 home targets, finish, persist completed, and replay via tour-trigger', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the tour dialog')

    await enableDiscoveryTourFlag(page)
    await page.goto('/en', { waitUntil: 'networkidle' })

    const toast = toastByTitle(page, 'New here? Take a quick tour')
    await expect(toast).toBeVisible()
    await toast.getByRole('button', { name: 'Start tour', exact: true }).click()

    const dialog = page.getByTestId('tour-dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAttribute('role', 'dialog')
    await expect(page.getByTestId('tour-backdrop')).toBeVisible()

    // The spotlight rect is measured in a rAF after the dialog opens; toBeVisible
    // auto-retries until the cutout has a non-empty bounding box.
    const spotlight = page.getByTestId('tour-spotlight')
    await expect(spotlight).toBeVisible()
    const spotlightBox = await spotlight.boundingBox()
    expect(spotlightBox!.width).toBeGreaterThan(0)
    expect(spotlightBox!.height).toBeGreaterThan(0)

    await expect(page.getByTestId('tour-step-counter')).toHaveText('Step 1 of 5')
    await expect(page.getByTestId('tour-btn-prev')).toHaveCount(0)
    await assertNoHorizontalOverflow(page, 'tour open on home')

    for (let step = 2; step <= 5; step += 1) {
      await page.getByTestId('tour-btn-next').click()
      await expect(page.getByTestId('tour-step-counter')).toHaveText(`Step ${step} of 5`)
    }

    // Previous step walks back and forward again.
    await page.getByTestId('tour-btn-prev').click()
    await expect(page.getByTestId('tour-step-counter')).toHaveText('Step 4 of 5')
    await page.getByTestId('tour-btn-next').click()
    await expect(page.getByTestId('tour-step-counter')).toHaveText('Step 5 of 5')

    await expect(page.getByTestId('tour-btn-next')).toContainText('Finish tour')
    await page.getByTestId('tour-btn-next').click()
    await expect(dialog).toHaveCount(0)

    const completed = await readTourState(page)
    expect(completed).not.toBeNull()
    expect(completed!.version).toBe(1)
    expect(completed!.status).toBe('completed')
    await assertNoHorizontalOverflow(page, 'tour finished on home')

    // Replay via the top-left trigger, then dismiss via Skip tour.
    await page.getByTestId('tour-trigger').click()
    await expect(dialog).toBeVisible()
    await expect(page.getByTestId('tour-step-counter')).toHaveText('Step 1 of 5')
    await page.getByTestId('tour-btn-skip').click()
    await expect(dialog).toHaveCount(0)

    // Skipping a replay must not overwrite the persisted 'completed' state.
    const afterSkip = await readTourState(page)
    expect(afterSkip!.status).toBe('completed')
  })
})

test.describe('Discovery Tour — dynamic target resolution (D-04)', () => {
  test('assistant-beta appends a 6th step highlighting the AI assistant trigger', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the tour dialog')

    await enableDiscoveryTourFlag(page, { 'assistant-beta': true })
    await page.goto('/en', { waitUntil: 'networkidle' })

    await page.getByTestId('tour-trigger').click()
    await expect(page.getByTestId('tour-step-counter')).toHaveText('Step 1 of 6')

    for (let step = 2; step <= 6; step += 1) {
      await page.getByTestId('tour-btn-next').click()
      await expect(page.getByTestId('tour-step-counter')).toHaveText(`Step ${step} of 6`)
    }

    await expect(page.locator('#discovery-tour-title')).toHaveText('AI portfolio assistant')

    // The spotlight re-measures in a rAF after each step change; poll until the
    // cutout has settled around the assistant trigger.
    await expect.poll(async () => {
      const spotlightBox = await page.getByTestId('tour-spotlight').boundingBox()
      const assistantBox = await page.getByTestId('assistant-trigger').boundingBox()
      return spotlightBox !== null && assistantBox !== null && boxesOverlap(spotlightBox, assistantBox)
    }).toBe(true)

    await page.getByTestId('tour-btn-skip').click()
  })

  test('subpage route resolves only its 4 mounted targets', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the tour dialog')

    await enableDiscoveryTourFlag(page)
    await page.goto('/en/works', { waitUntil: 'networkidle' })

    await page.getByTestId('tour-trigger').click()
    await expect(page.getByTestId('tour-step-counter')).toHaveText('Step 1 of 4')

    for (let step = 2; step <= 4; step += 1) {
      await page.getByTestId('tour-btn-next').click()
      await expect(page.getByTestId('tour-step-counter')).toHaveText(`Step ${step} of 4`)
    }
    await expect(page.getByTestId('tour-btn-next')).toContainText('Finish tour')

    await page.getByTestId('tour-btn-skip').click()
    await expect(page.getByTestId('tour-dialog')).toHaveCount(0)
  })
})

test.describe('Discovery Tour — desktop breakpoint non-overlap (D-02)', () => {
  test('tour-trigger never overlaps the centered navbar or theme picker at 768/1024/1280px on /en and /de', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktop viewport breakpoint check')

    await page.addInitScript(() => {
      localStorage.setItem('portfolio-theme', 'catppuccin-macchiato')
    })
    await enableDiscoveryTourFlag(page)

    const checks: Array<{ path: string, width: number }> = [
      { path: '/en', width: 768 },
      { path: '/de', width: 768 },
      { path: '/en', width: 1024 },
      { path: '/de', width: 1024 },
      { path: '/en', width: 1280 },
      { path: '/de', width: 1280 },
    ]

    for (const { path, width } of checks) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(path, { waitUntil: 'networkidle' })
      await expect(page.getByTestId('tour-trigger')).toBeVisible()

      const triggerBox = await page.getByTestId('tour-trigger').boundingBox()
      const navBox = await page.locator('nav[aria-label="Primary"]').boundingBox()
      const themeBox = await page.getByTestId('theme-picker-trigger').boundingBox()
      expect(triggerBox).not.toBeNull()
      expect(navBox).not.toBeNull()
      expect(themeBox).not.toBeNull()

      expect(boxesOverlap(triggerBox!, navBox!), `tour-trigger overlaps navbar on ${path} at ${width}px`).toBe(false)
      expect(boxesOverlap(triggerBox!, themeBox!), `tour-trigger overlaps theme picker on ${path} at ${width}px`).toBe(false)
    }
  })
})

test.describe('Discovery Tour — bilingual EN/DE & live toast locale sync (D-05)', () => {
  test('German invite toast and tour controls render localized copy without overflow', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the tour dialog')

    await enableDiscoveryTourFlag(page)
    await page.goto('/de', { waitUntil: 'networkidle' })

    const toast = toastByTitle(page, 'Neu hier? Kurze Tour starten')
    await expect(toast).toBeVisible()
    await toast.getByRole('button', { name: 'Tour starten', exact: true }).click()

    const dialog = page.getByTestId('tour-dialog')
    await expect(dialog).toBeVisible()
    await expect(page.getByTestId('tour-step-counter')).toHaveText('Schritt 1 von 5')
    await expect(page.getByTestId('tour-btn-next')).toContainText('Nächster Schritt')
    await expect(page.getByTestId('tour-btn-skip')).toContainText('Tour überspringen')
    await expect(page.getByTestId('tour-btn-prev')).toHaveCount(0)
    await assertNoHorizontalOverflow(page, 'German tour open on /de')

    await page.getByTestId('tour-btn-next').click()
    await expect(page.getByTestId('tour-step-counter')).toHaveText('Schritt 2 von 5')
    await expect(page.getByTestId('tour-btn-prev')).toContainText('Vorheriger Schritt')

    for (let step = 3; step <= 5; step += 1) {
      await page.getByTestId('tour-btn-next').click()
      await expect(page.getByTestId('tour-step-counter')).toHaveText(`Schritt ${step} von 5`)
    }
    await expect(page.getByTestId('tour-btn-next')).toContainText('Tour beenden')
    await assertNoHorizontalOverflow(page, 'German tour final step on /de')

    await page.getByTestId('tour-btn-skip').click()
    await expect(dialog).toHaveCount(0)
  })

  test('open English invite toast updates in place to German on locale switch without duplicating', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the invite toast and locale switch')

    await enableDiscoveryTourFlag(page)
    await page.goto('/en', { waitUntil: 'networkidle' })

    await expect(toastByTitle(page, 'New here? Take a quick tour')).toBeVisible()

    await switchLanguageViaToggle(page, '/de')

    await expect(toastByTitle(page, 'Neu hier? Kurze Tour starten')).toBeVisible()
    await expect(toastByTitle(page, 'New here? Take a quick tour')).toHaveCount(0)
    await expect(page.locator('[data-slot="viewport"] li[data-slot="base"]')).toHaveCount(1)
  })
})

test.describe('Discovery Tour — keyboard navigation, focus trap & focus restoration (D-05)', () => {
  test('arrow keys step, Tab is trapped in the dialog, Escape closes and restores focus to the replay trigger', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for keyboard interaction')

    await enableDiscoveryTourFlag(page)
    await page.goto('/en', { waitUntil: 'networkidle' })

    const toast = toastByTitle(page, 'New here? Take a quick tour')
    await expect(toast).toBeVisible()
    await toast.getByRole('button', { name: 'Start tour', exact: true }).click()

    const dialog = page.getByTestId('tour-dialog')
    await expect(dialog).toBeVisible()
    await expect(page.locator('h1')).toHaveCount(1)

    await page.keyboard.press('ArrowRight')
    await expect(page.getByTestId('tour-step-counter')).toHaveText('Step 2 of 5')
    await page.keyboard.press('ArrowLeft')
    await expect(page.getByTestId('tour-step-counter')).toHaveText('Step 1 of 5')

    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press('Tab')
      const focusInside = await page.evaluate(() => {
        const dialogEl = document.querySelector('[data-testid="tour-dialog"]')
        return dialogEl !== null && dialogEl.contains(document.activeElement)
      })
      expect(focusInside, `Tab ${i + 1} must keep focus inside the tour dialog`).toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)

    // The invite toast button is long detached, so focus falls back to the
    // always-available replay trigger instead of document.body.
    await expect.poll(() => page.evaluate(() => (document.activeElement as HTMLElement | null)?.getAttribute('data-testid'))).toBe('tour-trigger')

    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('[role="status"][aria-live="polite"]')).toHaveCount(1)
  })
})

test.describe('Discovery Tour — reduced-motion profile (D-05)', () => {
  test('spotlight and trigger have zero transition duration and the spotlight tracks the projects target', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'reduced-motion', 'requires the reduced-motion emulation')

    const diagnostics = attachPageDiagnostics(page)
    await enableDiscoveryTourFlag(page)
    await page.goto('/en', { waitUntil: 'networkidle' })

    await page.getByTestId('tour-trigger').click()
    await expect(page.getByTestId('tour-dialog')).toBeVisible()

    await expect(page.getByTestId('tour-spotlight')).toHaveCSS('transition-duration', '0s')
    await expect(page.getByTestId('tour-trigger')).toHaveCSS('transition-duration', '0s')

    // Step through to the below-the-fold projects target (step 4 of 5 on home).
    for (let step = 2; step <= 4; step += 1) {
      await page.getByTestId('tour-btn-next').click()
      await expect(page.getByTestId('tour-step-counter')).toHaveText(`Step ${step} of 5`)
    }

    await expect.poll(async () => {
      const spotlightBox = await page.getByTestId('tour-spotlight').boundingBox()
      const targetBox = await page.locator('[data-aos-id="projects"]').boundingBox()
      return spotlightBox !== null && targetBox !== null && boxesOverlap(spotlightBox, targetBox)
    }).toBe(true)

    diagnostics.assertClean('reduced-motion tour')
  })
})

test.describe('Discovery Tour — no-JS graceful degradation (D-05)', () => {
  for (const path of ['/en', '/de']) {
    test(`renders zero tour markup with JavaScript disabled on ${path}`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'no-js', 'requires the javaScriptEnabled false project')

      await page.goto(path, { waitUntil: 'networkidle' })

      await expect(page.getByTestId('tour-trigger')).toHaveCount(0)
      await expect(page.getByTestId('tour-dialog')).toHaveCount(0)
      await expect(page.getByTestId('tour-backdrop')).toHaveCount(0)
      await expect(page.locator('h1').first()).toBeVisible()
    })
  }
})

test.describe('Discovery Tour — print media & 404 isolation (D-05)', () => {
  test('print media hides the trigger, backdrop, and dialog', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktop print emulation check')

    await enableDiscoveryTourFlag(page)
    await page.goto('/en', { waitUntil: 'networkidle' })

    await page.getByTestId('tour-trigger').click()
    await expect(page.getByTestId('tour-dialog')).toBeVisible()

    await page.emulateMedia({ media: 'print' })

    await expect(page.getByTestId('tour-trigger')).not.toBeVisible()
    await expect(page.getByTestId('tour-backdrop')).not.toBeVisible()
    await expect(page.getByTestId('tour-dialog')).not.toBeVisible()
  })

  test('404 error page renders no tour invite toast or trigger', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for diagnostics')

    const diagnostics = attachPageDiagnostics(page, { allow404Document: true })
    await enableDiscoveryTourFlag(page)

    const response = await page.goto('/en/non-existent-tour-check', { waitUntil: 'networkidle' })
    expect(response?.status()).toBe(404)

    await expect(page.getByTestId('tour-trigger')).toHaveCount(0)
    await expect(toastByTitle(page, 'New here? Take a quick tour')).toHaveCount(0)
    await expect(toastByTitle(page, 'Neu hier? Kurze Tour starten')).toHaveCount(0)

    diagnostics.assertClean('404 tour isolation')
  })
})
