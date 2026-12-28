<script setup lang="ts">
const { locale, t } = useI18n()
const { activeTheme } = usePortfolioTheme()
const routeLoading = useState<boolean>('route-loading', () => false)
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
          role="status"
          aria-live="polite"
          class="sr-only"
        >
          {{ routeLoading ? t('global.route_loading') : '' }}
        </div>
      </UApp>
    </Body>
  </Html>
</template>
