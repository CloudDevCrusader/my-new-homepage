import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_THEME_ID,
  getThemeById,
  isThemeId,
  PORTFOLIO_THEMES,
  resolveStoredThemeId,
} from '../../app/utils/themes'

const ROOT = path.resolve(import.meta.dirname, '../..')

function relativeLuminance(hex: string): number {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)!
    .map(channel => Number.parseInt(channel, 16) / 255)
    .map(value => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

function contrastRatio(hexA: string, hexB: string): number {
  const [lighter, darker] = [relativeLuminance(hexA), relativeLuminance(hexB)].sort((a, b) => b - a)
  return (lighter! + 0.05) / (darker! + 0.05)
}

function extractThemeBlock(css: string, themeId: string): string {
  const pattern = new RegExp(`html\\[data-theme="${themeId}"\\]\\s*\\{([^}]*)\\}`)
  const match = css.match(pattern)
  expect(match, `missing CSS block for html[data-theme="${themeId}"]`).not.toBeNull()
  return match![1]!
}

function extractVar(block: string, name: string): string {
  const match = block.match(new RegExp(`${name}:\\s*([^;]+);`))
  expect(match, `missing CSS variable ${name}`).not.toBeNull()
  return match![1]!.trim()
}

describe('portfolio themes registry', () => {
  it('keeps dracula as default and exposes the 4 Catppuccin flavors', () => {
    expect(DEFAULT_THEME_ID).toBe('dracula')
    expect(PORTFOLIO_THEMES.map(t => t.id)).toEqual([
      'dracula',
      'catppuccin-mocha',
      'catppuccin-macchiato',
      'catppuccin-frappe',
      'catppuccin-latte',
      'neo',
      'light',
      'dark',
    ])
  })

  it('assigns distinct Nuxt UI primary palettes and expected color modes', () => {
    const byId = Object.fromEntries(PORTFOLIO_THEMES.map(t => [t.id, t]))
    expect(byId['dracula']?.colorMode).toBe('dark')
    expect(byId['catppuccin-mocha']?.colorMode).toBe('dark')
    expect(byId['catppuccin-macchiato']?.colorMode).toBe('dark')
    expect(byId['catppuccin-frappe']?.colorMode).toBe('dark')
    expect(byId['catppuccin-latte']?.colorMode).toBe('light')

    const primaries = PORTFOLIO_THEMES.map(t => t.colors.primary)
    expect(primaries).toEqual([
      'dracula',
      'ctp-mocha',
      'ctp-macchiato',
      'ctp-frappe',
      'ctp-latte',
      'neo-primary',
      'light-primary',
      'dark-primary',
    ])
  })

  it('migrates legacy daylight storage key to catppuccin-latte and rejects removed/unknown keys', () => {
    expect(resolveStoredThemeId('daylight')).toEqual({ id: 'catppuccin-latte', migrated: true })
    expect(resolveStoredThemeId('catppuccin-mocha')).toEqual({ id: 'catppuccin-mocha', migrated: false })
    expect(resolveStoredThemeId('dracula')).toEqual({ id: 'dracula', migrated: false })
    expect(resolveStoredThemeId('emerald')).toBeNull()
    expect(resolveStoredThemeId('nord')).toBeNull()
    expect(resolveStoredThemeId('sunset')).toBeNull()
    expect(resolveStoredThemeId('unknown')).toBeNull()
    expect(resolveStoredThemeId('toString')).toBeNull()
    expect(resolveStoredThemeId('constructor')).toBeNull()
    expect(resolveStoredThemeId('valueOf')).toBeNull()
    expect(resolveStoredThemeId('__proto__')).toBeNull()
    expect(resolveStoredThemeId(null)).toBeNull()
    expect(isThemeId('daylight')).toBe(false)
    expect(getThemeById('unknown').id).toBe('dracula')
  })
})

describe('theme assets and i18n parity', () => {
  it('defines matching en and de i18n labels for every theme', () => {
    const expectedIds = PORTFOLIO_THEMES.map(t => t.id)
    for (const locale of ['en', 'de'] as const) {
      const json = JSON.parse(fs.readFileSync(path.join(ROOT, `i18n/locales/${locale}/global.json`), 'utf8'))
      expect(Object.keys(json.themes)).toEqual(expectedIds)
      for (const id of expectedIds) {
        expect(json.themes[id]).toBeTruthy()
      }
    }
  })

  it('defines primary color scales and WCAG AA (>= 4.5:1) muted/placeholder contrast in main.css', () => {
    const css = fs.readFileSync(path.join(ROOT, 'app/assets/style/main.css'), 'utf8')
    for (const theme of PORTFOLIO_THEMES) {
      expect(css, `missing --color-${theme.colors.primary}-400`).toContain(`--color-${theme.colors.primary}-400:`)
      expect(css, `missing --color-${theme.colors.primary}-500`).toContain(`--color-${theme.colors.primary}-500:`)

      const block = extractThemeBlock(css, theme.id)
      const bgCard = extractVar(block, '--bg-card')
      const fontMuted = extractVar(block, '--font-muted')
      const fontPlaceholder = extractVar(block, '--font-placeholder')

      expect(bgCard).toMatch(/^#[0-9a-f]{6}$/i)
      expect(fontMuted).toMatch(/^#[0-9a-f]{6}$/i)
      expect(fontPlaceholder).toMatch(/^#[0-9a-f]{6}$/i)
      expect(contrastRatio(fontMuted, bgCard), `${theme.id} --font-muted vs --bg-card`).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(fontPlaceholder, bgCard), `${theme.id} --font-placeholder vs --bg-card`).toBeGreaterThanOrEqual(4.5)
    }

    const latteBlock = extractThemeBlock(css, 'catppuccin-latte')
    const latteBg = extractVar(latteBlock, '--ui-bg')
    const latteDimmed = extractVar(latteBlock, '--ui-text-dimmed')
    expect(contrastRatio(latteDimmed, latteBg), 'catppuccin-latte --ui-text-dimmed vs --ui-bg').toBeGreaterThanOrEqual(4.5)
  })

  it('defines a unique --theme-aurora-1 token per theme in AnimatedBackground.vue', () => {
    const vue = fs.readFileSync(path.join(ROOT, 'app/components/layout/AnimatedBackground.vue'), 'utf8')
    const auroraValues = PORTFOLIO_THEMES.map((theme) => {
      const block = extractThemeBlock(vue, theme.id)
      return extractVar(block, '--theme-aurora-1')
    })
    expect(new Set(auroraValues).size).toBe(PORTFOLIO_THEMES.length)
  })
})
