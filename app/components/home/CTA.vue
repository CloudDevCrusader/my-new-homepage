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
      <UTooltip
        :text="$t('global.email')"
        :kbds="['⌘', 'O']"
      >
        <UButton
          :to="localePath('/contact')"
          color="primary"
          variant="solid"
          size="lg"
          trailing-icon="lucide:mail"
          class="font-newsreader italic"
          :label="t('global.contact')"
        />
      </UTooltip>
      <UButton
        :to="pdfHref"
        external
        download
        color="neutral"
        variant="subtle"
        size="lg"
        trailing-icon="lucide:file-down"
        class="font-newsreader italic"
        :label="t('global.cv')"
      />
    </div>
  </div>
</template>
