<script setup lang="ts">
import * as locales from '@nuxt/ui/locale'

const { locale } = useI18n()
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
    class="font-geist text-[var(--ui-text)] transition-colors duration-300 selection:bg-white/60 selection:text-zinc-800"
  >
    <Body>
      <LayoutScrollToTop class="print:hidden" />
      <NuxtLayout>
        <UApp :locale="locales[locale]">
          <NuxtPage />
        </UApp>
        <div
          data-route-mask
          aria-hidden="true"
          class="route-mask pointer-events-none fixed inset-0 z-[65] flex items-center justify-center bg-neutral-950/40 backdrop-blur-[1px] opacity-0 transition-opacity duration-150 print:hidden motion-reduce:transition-none motion-reduce:duration-0"
          :class="{ 'opacity-100': routeLoading }"
        >
          <div class="flex items-center gap-2 rounded-full border border-white/15 bg-neutral-900/85 px-4 py-2 shadow-lg">
            <span class="size-4 animate-spin rounded-full border-2 border-white/20 border-t-white motion-reduce:animate-none print:animate-none" />
            <span class="text-xs font-medium text-white/80">
              {{ routeLoading ? t('routeLoading') : '' }}
            </span>
          </div>
        </div>
        <div
          role="status"
          aria-live="polite"
          class="sr-only"
        >
          {{ routeLoading ? t('routeLoading') : '' }}
        </div>
      </NuxtLayout>
      <DotPattern class="absolute inset-0 -z-10 size-full fill-white/5 [mask-image:radial-gradient(white,transparent_85%)] print:hidden" />
    </Body>
  </Html>
</template>
