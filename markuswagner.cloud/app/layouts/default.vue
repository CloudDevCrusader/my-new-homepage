<script setup lang="ts">
const i18nHead = useLocaleHead({ seo: true })

useHead(() => ({
  htmlAttrs: i18nHead.value.htmlAttrs,
  link: i18nHead.value.link,
  meta: i18nHead.value.meta,
}))
</script>

<template>
  <div>
    <SettingsLanguageToggle class="fixed right-1 z-50 top-1 print:hidden" />
    <LayoutNavbar class="fixed bottom-0 z-50 flex sm:bottom-auto sm:top-0 print:hidden" />
    <div class="sm:mt-[50px] print:mt-0">
      <slot />
    </div>
    <LayoutFooter class="print:hidden" />
  </div>
</template>
