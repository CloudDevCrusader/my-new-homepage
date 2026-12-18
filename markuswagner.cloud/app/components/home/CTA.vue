<script setup lang="ts">
const { locale, t } = useI18n()

const pdfLocale = computed(() => (locale.value === 'de' ? 'de' : 'en'))
const pdfHref = computed(() => `/cv/markus-wagner-cv-${pdfLocale.value}.pdf`)
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-4 sm:gap-2">
    <div class="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-3">
      <UTooltip
        :text="$t('global.email')"
        :shortcuts="['⌘', 'O']"
      >
        <SpotlightButton as="div">
          <NuxtLinkLocale
            class="font-newsreader relative flex items-center justify-center gap-2 bg-gradient-to-b from-white/25 to-white bg-clip-text text-lg font-medium text-transparent transition-all duration-200"
            to="/contact"
          >
            {{ t("global.contact") }}
            <UIcon
              name="heroicons-envelope"
              class="size-5 text-white/80"
            />
          </NuxtLinkLocale>
        </SpotlightButton>
      </UTooltip>
      <SpotlightButton as="div">
        <a
          :href="pdfHref"
          download
          class="font-newsreader relative flex items-center justify-center gap-2 bg-gradient-to-b from-white/25 to-white bg-clip-text text-lg font-medium text-transparent transition-all duration-200"
        >
          {{ t('global.cv') }}
          <UIcon
            name="lucide:file-down"
            class="size-5 text-white/80"
            aria-hidden="true"
          />
        </a>
      </SpotlightButton>
    </div>
  </div>
</template>
