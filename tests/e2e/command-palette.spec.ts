import { expect, test, type Page } from '@playwright/test'

import { enableDiscoveryTourFlag } from './flag-helpers'
import { attachPageDiagnostics } from './helpers'

function paletteTrigger(page: Page) {
  return page.getByTestId('command-palette-trigger')
}

function navbarTrigger(page: Page) {
  return page.getByTestId('navbar-command-palette')
}

function paletteInput(page: Page) {
  return page.getByTestId('command-palette-input')
}

function commandButton(page: Page, id: string) {
  return page.getByTestId(`command-${id}`)
}

async function openWithShortcut(page: Page) {
  await page.keyboard.press('Meta+K')
}

async function expectPaletteOpen(page: Page) {
  await expect(paletteInput(page)).toBeVisible()
}

async function expectPaletteClosed(page: Page) {
  await expect(paletteInput(page)).toBeHidden()
}

test.describe('Command palette — open / close', () => {
  test('opens with Cmd/Ctrl+K and shows the search input', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the palette shortcut')

    const diagnostics = attachPageDiagnostics(page)
    await page.goto('/en', { waitUntil: 'networkidle' })

    await openWithShortcut(page)
    await expectPaletteOpen(page)
    await expect(paletteInput(page)).toHaveAttribute('placeholder', /Search for a command/i)

    diagnostics.assertClean('palette opens via shortcut')
  })

  test('opens via the top-left trigger button', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the palette')

    await page.goto('/en', { waitUntil: 'networkidle' })

    await paletteTrigger(page).click()
    await expectPaletteOpen(page)
    await expect(paletteInput(page)).toHaveAttribute('placeholder', /Search for a command/i)
  })

  test('opens via the navbar trigger button', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the palette')

    await page.goto('/en', { waitUntil: 'networkidle' })

    await navbarTrigger(page).click()
    await expectPaletteOpen(page)
  })

  test('closes on Escape', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the palette')

    await page.goto('/en', { waitUntil: 'networkidle' })

    await openWithShortcut(page)
    await expectPaletteOpen(page)

    await page.keyboard.press('Escape')
    await expectPaletteClosed(page)
  })

  test('no-js: keyboard shortcut does not open the palette', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'no-js', 'requires JavaScript disabled')

    await page.goto('/en', { waitUntil: 'networkidle' })

    // The trigger markup is server-rendered but non-functional without JS.
    await expect(paletteTrigger(page)).toHaveCount(1)
    await expect(navbarTrigger(page)).toHaveCount(1)

    // Meta+K must not open the palette.
    await openWithShortcut(page)
    await expect(paletteInput(page)).not.toBeVisible()
  })
})

test.describe('Command palette — help commands', () => {
  test('/help shows a help toast', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the palette')

    const diagnostics = attachPageDiagnostics(page)
    await page.goto('/en', { waitUntil: 'networkidle' })

    await openWithShortcut(page)
    await expectPaletteOpen(page)

    await expect(commandButton(page, 'help-help')).toBeVisible()
    await commandButton(page, 'help-help').click()
    await expectPaletteClosed(page)
    await expect(page.getByText('Command palette', { exact: true })).toBeVisible()
    await expect(
      page.locator('[data-slot="description"]').filter({
        hasText: 'Press Cmd/Ctrl+K to open. Type to search commands and pages. Click a result to run it.',
      }),
    ).toBeVisible()

    diagnostics.assertClean('help command runs without error')
  })

  test('/? shows the same help toast', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the palette')

    const diagnostics = attachPageDiagnostics(page)
    await page.goto('/en', { waitUntil: 'networkidle' })

    await openWithShortcut(page)
    await expectPaletteOpen(page)

    await expect(commandButton(page, 'help-?')).toBeVisible()
    await commandButton(page, 'help-?').click()
    await expectPaletteClosed(page)
    await expect(page.getByText('Command palette', { exact: true })).toBeVisible()
    await expect(
      page.locator('[data-slot="description"]').filter({
        hasText: 'Press Cmd/Ctrl+K to open. Type to search commands and pages. Click a result to run it.',
      }),
    ).toBeVisible()

    diagnostics.assertClean('help command runs without error')
  })

  test('/help shows the German help toast', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the palette')

    await page.goto('/de', { waitUntil: 'networkidle' })

    await openWithShortcut(page)
    await expectPaletteOpen(page)

    await expect(commandButton(page, 'lang-en')).toContainText('Englisch')
    await expect(commandButton(page, 'lang-de')).toContainText('Deutsch')
    await commandButton(page, 'help-help').click()
    await expectPaletteClosed(page)
    await expect(page.getByText('Befehlspalette', { exact: true })).toBeVisible()
    await expect(
      page.locator('[data-slot="description"]').filter({
        hasText: 'Drücken Sie Cmd/Ctrl+K zum Öffnen. Tippen Sie, um Befehle und Seiten zu durchsuchen. Klicken Sie auf ein Ergebnis, um es auszuführen.',
      }),
    ).toBeVisible()
  })
})

test.describe('Command palette — theme and language commands', () => {
  test('switches theme via the palette', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the palette')

    const html = page.locator('html')
    await page.goto('/en', { waitUntil: 'networkidle' })
    await expect(html).toHaveAttribute('data-theme', 'dracula')

    await openWithShortcut(page)
    await expectPaletteOpen(page)

    await commandButton(page, 'theme-catppuccin-latte').click()
    await expectPaletteClosed(page)
    await expect(html).toHaveAttribute('data-theme', 'catppuccin-latte')
    await expect(html).toHaveClass(/\blight\b/)
  })

  test('switches language via the palette', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the palette')

    await page.goto('/en', { waitUntil: 'networkidle' })

    await openWithShortcut(page)
    await expectPaletteOpen(page)

    await commandButton(page, 'lang-de').click()
    await expectPaletteClosed(page)

    await expect(page).toHaveURL(/\/de\/?$/)
    await expect(page.locator('h1').first()).toBeVisible()
  })

  test('tour command is disabled by default (flag off)', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the palette')

    await page.goto('/en', { waitUntil: 'networkidle' })

    await openWithShortcut(page)
    await expectPaletteOpen(page)

    await expect(commandButton(page, 'tour')).toBeDisabled()
  })

  test('tour command starts the discovery tour when the flag is on', async ({
    page,
  }: { page: Page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the palette')

    // The flag must be enabled before navigation so the component fetches it.
    await enableDiscoveryTourFlag(page)
    await page.goto('/en', { waitUntil: 'networkidle' })

    await openWithShortcut(page)
    await expectPaletteOpen(page)

    await expect(commandButton(page, 'tour')).not.toBeDisabled()

    await commandButton(page, 'tour').click()
    await expect(page.getByTestId('tour-dialog')).toBeVisible()
    await page.getByTestId('tour-btn-skip').click()
    await expect(page.getByTestId('tour-dialog')).toHaveCount(0)
  })
})

test.describe('Command palette — page search (headline + content)', () => {
  test('finds a portfolio page by headline keyword and navigates to it', async ({
    page,
  }: { page: Page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the palette')

    const diagnostics = attachPageDiagnostics(page)
    await page.goto('/en', { waitUntil: 'networkidle' })

    await openWithShortcut(page)
    await expectPaletteOpen(page)

    await paletteInput(page).fill('apollo')
    await expect(commandButton(page, 'page-/en/works/apollo-kpi-dashboard')).toBeVisible()

    await commandButton(page, 'page-/en/works/apollo-kpi-dashboard').click()
    await expectPaletteClosed(page)
    await expect(page).toHaveURL(/\/en\/works\/apollo-kpi-dashboard\/?$/)
    await expect(page.locator('h1').first()).toContainText('Apollo KPI Dashboard')

    diagnostics.assertClean('page search navigates to apollo dashboard')
  })

  test('query filters results down to a single match', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the palette')

    await page.goto('/en', { waitUntil: 'networkidle' })

    await openWithShortcut(page)
    await expectPaletteOpen(page)

    await paletteInput(page).fill('theme')
    // Theme commands match; static non-theme commands (tour, help, language) are filtered out.
    await expect(commandButton(page, 'theme-dracula')).toBeVisible()
    await expect(commandButton(page, 'tour')).toHaveCount(0)
    await expect(commandButton(page, 'help-help')).toHaveCount(0)
  })

  test('shows not-found when nothing matches', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires JavaScript for the palette')

    await page.goto('/en', { waitUntil: 'networkidle' })

    await openWithShortcut(page)
    await expectPaletteOpen(page)

    await paletteInput(page).fill('zzzznonexistent')
    await expect(page.getByText('Command not found')).toBeVisible()
    await expect(page.getByText('Befehl nicht gefunden')).toHaveCount(0)
  })
})
