export default defineNuxtPlugin((nuxtApp) => {
  const { themeId, setTheme } = usePortfolioTheme()

  nuxtApp.hook('app:mounted', () => {
    let saved: string | null
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY)
    }
    catch {
      saved = null
    }

    const resolved = resolveStoredThemeId(saved)
    if (resolved) {
      setTheme(resolved.id, { persist: resolved.migrated })
    }
    else if (saved !== null) {
      setTheme(DEFAULT_THEME_ID, { persist: false })
    }
    else {
      document.documentElement.setAttribute('data-theme', themeId.value)
    }
  })
})
