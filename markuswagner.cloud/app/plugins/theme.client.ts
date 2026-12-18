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

    if (saved && isThemeId(saved)) {
      setTheme(saved, { persist: false })
    }
    else {
      document.documentElement.setAttribute('data-theme', themeId.value)
    }
  })
})
