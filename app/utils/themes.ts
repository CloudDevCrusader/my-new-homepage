export type ThemeId
  = | 'dracula'
    | 'catppuccin-mocha'
    | 'catppuccin-macchiato'
    | 'catppuccin-frappe'
    | 'catppuccin-latte'
    | 'neo'
    | 'light'
    | 'dark'

export interface PortfolioThemeColors {
  primary: string
  secondary: string
  success: string
  info: string
  warning: string
  error: string
  neutral: string
}

export interface PortfolioTheme {
  id: ThemeId
  colorMode: 'dark' | 'light'
  colors: PortfolioThemeColors
  swatches: [string, string]
}

export const THEME_STORAGE_KEY = 'portfolio-theme'
export const DEFAULT_THEME_ID: ThemeId = 'dracula'

const LEGACY_THEME_MIGRATIONS = new Map<string, ThemeId>([
  ['daylight', 'catppuccin-latte'],
])

export const PORTFOLIO_THEMES: readonly PortfolioTheme[] = [
  {
    id: 'dracula',
    colorMode: 'dark',
    colors: {
      primary: 'dracula',
      secondary: 'pink',
      success: 'green',
      info: 'cyan',
      warning: 'orange',
      error: 'red',
      neutral: 'slate',
    },
    swatches: ['#bd93f9', '#ff79c6'],
  },
  {
    id: 'catppuccin-mocha',
    colorMode: 'dark',
    colors: {
      primary: 'ctp-mocha',
      secondary: 'pink',
      success: 'green',
      info: 'sky',
      warning: 'amber',
      error: 'rose',
      neutral: 'slate',
    },
    swatches: ['#cba6f7', '#f5c2e7'],
  },
  {
    id: 'catppuccin-macchiato',
    colorMode: 'dark',
    colors: {
      primary: 'ctp-macchiato',
      secondary: 'teal',
      success: 'green',
      info: 'sky',
      warning: 'amber',
      error: 'rose',
      neutral: 'slate',
    },
    swatches: ['#8aadf4', '#8bd5ca'],
  },
  {
    id: 'catppuccin-frappe',
    colorMode: 'dark',
    colors: {
      primary: 'ctp-frappe',
      secondary: 'rose',
      success: 'green',
      info: 'sky',
      warning: 'amber',
      error: 'red',
      neutral: 'slate',
    },
    swatches: ['#ef9f76', '#eebebe'],
  },
  {
    id: 'catppuccin-latte',
    colorMode: 'light',
    colors: {
      primary: 'ctp-latte',
      secondary: 'indigo',
      success: 'green',
      info: 'sky',
      warning: 'amber',
      error: 'rose',
      neutral: 'slate',
    },
    swatches: ['#8839ef', '#7287fd'],
  },
  {
    id: 'neo',
    colorMode: 'dark',
    colors: {
      primary: 'neo-primary',
      secondary: 'pink',
      success: 'green',
      info: 'cyan',
      warning: 'amber',
      error: 'rose',
      neutral: 'slate',
    },
    swatches: ['#8b5cf6', '#ec4899'],
  },
  {
    id: 'light',
    colorMode: 'light',
    colors: {
      primary: 'light-primary',
      secondary: 'blue',
      success: 'green',
      info: 'cyan',
      warning: 'amber',
      error: 'rose',
      neutral: 'slate',
    },
    swatches: ['#2563eb', '#3b82f6'],
  },
  {
    id: 'dark',
    colorMode: 'dark',
    colors: {
      primary: 'dark-primary',
      secondary: 'violet',
      success: 'green',
      info: 'cyan',
      warning: 'amber',
      error: 'rose',
      neutral: 'slate',
    },
    swatches: ['#6366f1', '#a855f7'],
  },
] as const

export function isThemeId(id?: string | null): id is ThemeId {
  return PORTFOLIO_THEMES.some(theme => theme.id === id)
}

export function resolveStoredThemeId(saved?: string | null): { id: ThemeId, migrated: boolean } | null {
  if (!saved) {
    return null
  }
  if (isThemeId(saved)) {
    return { id: saved, migrated: false }
  }
  const migrated = LEGACY_THEME_MIGRATIONS.get(saved)
  if (migrated) {
    return { id: migrated, migrated: true }
  }
  return null
}

export function getThemeById(id?: string | null): PortfolioTheme {
  return PORTFOLIO_THEMES.find(theme => theme.id === id) ?? PORTFOLIO_THEMES[0]!
}
