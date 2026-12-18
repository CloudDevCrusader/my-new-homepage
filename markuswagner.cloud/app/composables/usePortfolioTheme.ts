export function usePortfolioTheme() {
  const themeId = useState<ThemeId>('portfolio-theme', () => DEFAULT_THEME_ID)
  const appConfig = useAppConfig()
  const colorMode = useColorMode()

  const activeTheme = computed(() => getThemeById(themeId.value))

  function setTheme(id: ThemeId, options: { persist?: boolean } = {}) {
    const theme = getThemeById(id)
    themeId.value = theme.id
    Object.assign(appConfig.ui.colors, theme.colors)

    if (import.meta.client) {
      colorMode.preference = theme.colorMode
      document.documentElement.setAttribute('data-theme', theme.id)
      if (options.persist !== false) {
        try {
          localStorage.setItem(THEME_STORAGE_KEY, theme.id)
        }
        catch {
          // Ignore storage errors (e.g. private browsing restrictions).
        }
      }
    }
  }

  return {
    themes: PORTFOLIO_THEMES,
    themeId,
    activeTheme,
    setTheme,
  }
}
