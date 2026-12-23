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
    <SettingsThemePicker class="fixed left-2 top-2 z-[60] print:hidden" />
    <SettingsLanguageToggle class="fixed right-1 z-[60] top-1 print:hidden" />
    <LayoutNavbar class="fixed bottom-0 left-1/2 z-50 -translate-x-1/2 sm:bottom-auto sm:top-0 print:hidden" />
    <ClientOnly>
      <AssistantDrawer v-if="flags['assistant-beta']" />
    </ClientOnly>
    <LayoutCalendlyButton :offset-for-assistant="Boolean(flags['assistant-beta'])" />
    <main class="portfolio-main flex-1 sm:mt-[50px] print:mt-0">
      <slot />
    </main>
    <LayoutFooter class="print:hidden" />
  </div>
</template>
