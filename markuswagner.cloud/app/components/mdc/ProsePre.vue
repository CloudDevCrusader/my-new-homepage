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
const { copy, copied } = useClipboard({ copiedDuring: 2000 })

const headerLabel = computed(() => props.filename || props.language || '')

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
      <UButton
        color="neutral"
        variant="ghost"
        size="xs"
        square
        :icon="copied ? 'lucide:check' : 'lucide:copy'"
        :aria-label="copied ? 'Code copied' : 'Copy code'"
        class="print:hidden"
        @click="onCopy"
      />
    </div>

    <div class="relative">
      <UButton
        v-if="!headerLabel"
        color="neutral"
        variant="ghost"
        size="xs"
        square
        :icon="copied ? 'lucide:check' : 'lucide:copy'"
        :aria-label="copied ? 'Code copied' : 'Copy code'"
        class="absolute right-2.5 top-2.5 print:hidden"
        @click="onCopy"
      />
      <pre
        ref="preRef"
        :class="['overflow-x-auto p-3.5 text-xs leading-relaxed', props.class]"
      ><slot /></pre>
    </div>
  </div>
</template>
