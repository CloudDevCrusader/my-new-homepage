<script setup lang="ts">
const isOpen = defineModel<boolean>('open', { default: false })

const { locale } = useI18n()
const localePath = useLocalePath()
const withBase = useAssetPath()

const t = (key: string) => {
  const strings: Record<string, Record<string, string>> = {
    aiBadge: { en: 'AI Assistant', de: 'KI-Assistent' },
    disabledNotice: { en: 'AI assistant is not configured. Visit the contact page or read the CV.', de: 'KI-Assistent ist nicht konfiguriert. Besuchen Sie die Kontaktseite oder lesen Sie den Lebenslauf.' },
    disabledTitle: { en: 'AI assistant unavailable', de: 'KI-Assistent nicht verfügbar' },
  }
  return strings[key]?.[locale.value] ?? strings[key]?.en ?? key
}
</script>

<template>
  <USlideover
    v-model:open="isOpen"
    :title="t('aiBadge')"
    :description="t('disabledNotice')"
    side="right"
  >
    <template #title>
      <div class="flex items-center gap-2">
        <UBadge
          color="primary"
          variant="subtle"
          size="sm"
          icon="lucide:bot"
          :label="t('aiBadge')"
        />
      </div>
    </template>

    <template #body>
      <div
        data-testid="assistant-fallback"
        class="flex flex-col gap-3"
      >
        <UAlert
          color="warning"
          variant="subtle"
          icon="lucide:info"
          :title="t('disabledTitle')"
          :description="t('disabledNotice')"
        />
        <div class="flex flex-wrap gap-2">
          <UButton
            :to="localePath('/cv')"
            color="neutral"
            variant="outline"
            size="sm"
            icon="lucide:file-text"
            label="CV"
          />
          <UButton
            :to="localePath('/contact')"
            color="neutral"
            variant="outline"
            size="sm"
            icon="lucide:mail"
            label="Contact"
          />
          <UButton
            :to="withBase('/llms.txt')"
            external
            target="_blank"
            rel="noopener"
            color="neutral"
            variant="outline"
            size="sm"
            icon="lucide:file-code-2"
            label="llms.txt"
          />
          <UButton
            :to="withBase('/llms-full.txt')"
            external
            target="_blank"
            rel="noopener"
            color="neutral"
            variant="outline"
            size="sm"
            icon="lucide:file-code-2"
            label="llms-full.txt"
          />
        </div>
      </div>
    </template>
  </USlideover>
</template>
