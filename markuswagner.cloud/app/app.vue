<script setup lang="ts">
import * as locales from '@nuxt/ui/locale'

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
      <UApp :locale="locales[locale]">
        <LayoutScrollToTop class="print:hidden" />
        <NuxtLayout>
          <NuxtPage />
        </NuxtLayout>
        <div
          data-route-mask
          aria-hidden="true"
          class="route-mask pointer-events-none fixed inset-0 z-[65] flex items-center justify-center bg-default/40 backdrop-blur-[1px] opacity-0 transition-opacity duration-150 print:hidden motion-reduce:transition-none motion-reduce:duration-0"
          :class="{ 'opacity-100': routeLoading }"
        >
          <div class="flex items-center gap-2 rounded-full border border-default bg-elevated/90 px-4 py-2 shadow-lg">
            <LoadingSpinner
              size="sm"
              color="primary"
              decorative
              :label="routeLoading ? t('routeLoading') : undefined"
            />
          </div>
        </div>
        <div
          role="status"
          aria-live="polite"
          class="sr-only"
        >
          {{ routeLoading ? t('routeLoading') : '' }}
        </div>
        <DotPattern class="absolute inset-0 -z-10 size-full fill-[var(--theme-dot-fill)] [mask-image:radial-gradient(white,transparent_85%)] print:hidden" />
      </UApp>
    </Body>
  </Html>
</template>
