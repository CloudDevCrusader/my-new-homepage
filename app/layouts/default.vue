<script setup lang="ts">
const i18nHead = useLocaleHead({ seo: true })
const flags = await useFeatureFlags()

useHead(() => ({
  htmlAttrs: i18nHead.value.htmlAttrs,
  link: i18nHead.value.link,
  meta: i18nHead.value.meta,
}))
</script>

<template>
  <div class="flex min-h-screen flex-col print:min-h-0">
    <div class="fixed left-3 top-2.5 z-[60] flex items-center gap-2 print:hidden">
      <SettingsThemePicker />
      <!-- Collapse search + palette triggers below lg so chrome-right ≤ navbar-left at 768px /de (DSGN-01, D-05). TourTrigger stays (gated by discovery-tour flag). -->
      <div class="hidden lg:flex items-center gap-2">
        <LayoutContentSearch />
        <LayoutCommandPalette />
      </div>
      <ClientOnly>
        <TourTrigger v-if="flags['discovery-tour']" />
      </ClientOnly>
    </div>
    <SettingsLanguageToggle class="fixed right-3 top-2.5 z-[60] print:hidden" />
    <LayoutNavbar class="fixed bottom-0 left-1/2 z-50 -translate-x-1/2 sm:bottom-auto sm:top-0 print:hidden" />
    <ClientOnly>
      <TourOverlay v-if="flags['discovery-tour']" />
    </ClientOnly>
    <div class="fixed bottom-20 right-6 z-[60] flex flex-col items-end gap-2 sm:bottom-6 print:hidden">
      <ClientOnly>
        <AssistantDrawer v-if="flags['assistant-beta']" />
      </ClientOnly>
      <LayoutCalendlyButton />
    </div>
    <main class="portfolio-main flex-1 sm:mt-12 print:mt-0">
      <slot />
    </main>
    <LayoutFooter class="print:hidden" />
  </div>
</template>
