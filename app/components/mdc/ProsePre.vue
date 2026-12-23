<script setup lang="ts">
const props = defineProps<{
  code?: string
  language?: string | null
  filename?: string | null
  highlights?: number[]
  meta?: string | null
  class?: string | null
}>()

const preRef = ref<HTMLPreElement | null>(null)
const { t } = useI18n()
const { copy, copied } = useClipboard({ copiedDuring: 2000 })

const headerLabel = computed(() => props.filename || props.language || '')
const copyLabel = computed(() => (copied.value ? t('global.code_copied') : t('global.copy_code')))

function onCopy() {
  const text = props.code ?? preRef.value?.textContent ?? ''
  if (text)
    copy(text)
}
</script>

<template>
  <div class="my-4 overflow-hidden rounded-lg border border-default bg-elevated/80">
    <div
      v-if="headerLabel"
      class="flex items-center justify-between gap-2 border-b border-default bg-muted px-3.5 py-2 text-xs text-muted"
    >
      <span class="truncate font-mono">{{ headerLabel }}</span>
      <UTooltip :text="copyLabel">
        <UButton
          color="neutral"
          variant="ghost"
          size="xs"
          square
          :icon="copied ? 'lucide:check' : 'lucide:copy'"
          :aria-label="copyLabel"
          class="transition-colors duration-150 print:hidden"
          :class="copied ? 'text-success' : ''"
          @click="onCopy"
        />
      </UTooltip>
    </div>

    <div class="relative">
      <UTooltip
        v-if="!headerLabel"
        :text="copyLabel"
      >
        <UButton
          color="neutral"
          variant="ghost"
          size="xs"
          square
          :icon="copied ? 'lucide:check' : 'lucide:copy'"
          :aria-label="copyLabel"
          class="absolute right-2.5 top-2.5 transition-colors duration-150 print:hidden"
          :class="copied ? 'text-success' : ''"
          @click="onCopy"
        />
      </UTooltip>
      <pre
        ref="preRef"
        :class="['overflow-x-auto p-3.5 text-xs leading-relaxed', props.class]"
      ><slot /></pre>
    </div>
  </div>
</template>
