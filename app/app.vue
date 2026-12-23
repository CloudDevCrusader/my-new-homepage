<script setup lang="ts">
const { locale } = useI18n()
const { activeTheme } = usePortfolioTheme()
const routeLoading = useState<boolean>('route-loading', () => false)

// Local component strings only: this plan adds no i18n keys (08-02 owns the en/de inventory).
const t = (key: string) => {
  const strings: Record<string, Record<string, string>> = {
    routeLoading: { en: 'Loading page', de: 'Seite wird geladen' },
  }
  return strings[key]?.[locale.value] ?? strings[key]?.en ?? key
}
</script>

<template>
  <Html
    :lang="locale"
    :data-theme="activeTheme.id"
    class="font-geist text-default transition-colors duration-300 selection:bg-primary/30 selection:text-highlighted"
  >
    <Body>
      <UApp
        :toaster="{ position: 'bottom-left', ui: { viewport: 'bottom-20 sm:bottom-4 max-w-[calc(100%-6rem)] sm:max-w-none print:hidden' } }"
      >
        <LayoutAnimatedBackground />
        <LayoutScrollToTop class="print:hidden" />
        <NuxtLayout>
          <NuxtPage />
        </NuxtLayout>
        <ClientOnly>
          <ImageLightbox />
        </ClientOnly>
        <div
          data-route-mask
          aria-hidden="true"
          class="route-mask pointer-events-none fixed inset-0 z-[65] flex items-center justify-center bg-default/40 backdrop-blur-[1px] transition-opacity duration-150 print:hidden motion-reduce:transition-none motion-reduce:duration-0"
          :class="{ 'opacity-100': routeLoading, 'opacity-0': !routeLoading }"
        >
          <div
            data-testid="route-loading-skeleton"
            class="w-full max-w-2xl rounded-2xl border border-default bg-default/95 p-6 shadow-lg sm:p-8"
          >
            <div class="flex items-center gap-4">
              <USkeleton
                as="span"
                role="presentation"
                aria-hidden="true"
                class="inline-block size-16 shrink-0 animate-pulse rounded-full motion-reduce:animate-none print:animate-none"
              />
              <div class="min-w-0 flex-1 space-y-2">
                <USkeleton
                  as="span"
                  role="presentation"
                  aria-hidden="true"
                  class="block h-5 w-2/5 animate-pulse rounded-md motion-reduce:animate-none print:animate-none"
                />
                <USkeleton
                  as="span"
                  role="presentation"
                  aria-hidden="true"
                  class="block h-4 w-1/4 animate-pulse rounded-md motion-reduce:animate-none print:animate-none"
                />
              </div>
            </div>
            <div class="mt-6 space-y-3">
              <USkeleton
                as="span"
                role="presentation"
                aria-hidden="true"
                class="block h-4 w-full animate-pulse rounded-md motion-reduce:animate-none print:animate-none"
              />
              <USkeleton
                as="span"
                role="presentation"
                aria-hidden="true"
                class="block h-4 w-11/12 animate-pulse rounded-md motion-reduce:animate-none print:animate-none"
              />
              <USkeleton
                as="span"
                role="presentation"
                aria-hidden="true"
                class="block h-4 w-4/5 animate-pulse rounded-md motion-reduce:animate-none print:animate-none"
              />
            </div>
            <p class="mt-6 text-center text-xs font-medium text-default">
              {{ t('routeLoading') }}
            </p>
          </div>
        </div>
        <div
          role="status"
          aria-live="polite"
          class="sr-only"
        >
          {{ routeLoading ? t('routeLoading') : '' }}
        </div>
      </UApp>
    </Body>
  </Html>
</template>
