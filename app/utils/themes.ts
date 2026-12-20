export type ThemeId = 'dracula' | 'emerald' | 'nord' | 'sunset' | 'daylight'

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
    id: 'emerald',
    colorMode: 'dark',
    colors: {
      primary: 'emerald',
      secondary: 'teal',
      success: 'emerald',
      info: 'sky',
      warning: 'amber',
      error: 'red',
      neutral: 'neutral',
    },
    swatches: ['#34d399', '#2dd4bf'],
  },
  {
    id: 'nord',
    colorMode: 'dark',
    colors: {
      primary: 'nord',
      secondary: 'sky',
      success: 'emerald',
      info: 'cyan',
      warning: 'amber',
      error: 'rose',
      neutral: 'slate',
    },
    swatches: ['#88c0d0', '#5e81ac'],
  },
  {
    id: 'sunset',
    colorMode: 'dark',
    colors: {
      primary: 'amber',
      secondary: 'rose',
      success: 'emerald',
      info: 'sky',
      warning: 'orange',
      error: 'red',
      neutral: 'stone',
    },
    swatches: ['#fbbf24', '#fb7185'],
  },
  {
    id: 'daylight',
    colorMode: 'light',
    colors: {
      primary: 'dracula',
      secondary: 'pink',
      success: 'green',
      info: 'cyan',
      warning: 'orange',
      error: 'red',
      neutral: 'slate',
    },
    swatches: ['#7c3aed', '#f8fafc'],
  },
] as const

export function isThemeId(id?: string | null): id is ThemeId {
  return PORTFOLIO_THEMES.some(theme => theme.id === id)
}

export function getThemeById(id?: string | null): PortfolioTheme {
  return PORTFOLIO_THEMES.find(theme => theme.id === id) ?? PORTFOLIO_THEMES[0]!
}
