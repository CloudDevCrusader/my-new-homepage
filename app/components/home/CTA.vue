<script setup lang="ts">
const { locale, t } = useI18n()
const localePath = useLocalePath()
const withBase = useAssetPath()

const pdfLocale = computed(() => (locale.value === 'de' ? 'de' : 'en'))
const pdfHref = computed(() => withBase(`/cv/markus-wagner-cv-${pdfLocale.value}.pdf`))
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-4 sm:gap-2">
    <div class="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-3">
      <UButton
        :to="localePath('/contact')"
        color="primary"
        variant="solid"
        size="lg"
        trailing-icon="lucide:mail"
        class="group font-newsreader italic transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none hover:shadow-md hover:shadow-primary/25"
        :ui="{ trailingIcon: 'transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none' }"
        :label="t('global.contact')"
      />
      <UButton
        :to="pdfHref"
        external
        download
        color="neutral"
        variant="subtle"
        size="lg"
        trailing-icon="lucide:file-down"
        class="group font-newsreader italic transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none hover:shadow-sm"
        :ui="{ trailingIcon: 'transition-transform duration-200 motion-safe:group-hover:translate-y-0.5 motion-reduce:transition-none' }"
        :label="t('global.cv')"
      />
    </div>
  </div>
</template>
