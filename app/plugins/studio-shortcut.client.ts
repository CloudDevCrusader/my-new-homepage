export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  if (!config.public.studioEnabled)
    return

  const studioRoute = String(config.public.studioRoute || '/_studio')

  const onKeydown = (event: KeyboardEvent) => {
    if (!isStudioToggleShortcut(event))
      return

    if (isEditableElement(event.target) && !isStudioOverlayOpen())
      return

    event.preventDefault()
    toggleNuxtStudio({
      studioRoute,
      currentPath: window.location.pathname,
      navigateToUrl: (url) => {
        window.location.href = url
      },
      navigateBack: () => {
        if (window.history.length > 1)
          window.history.back()
        else
          window.location.href = '/'
      },
    })
  }

  window.addEventListener('keydown', onKeydown)
})
