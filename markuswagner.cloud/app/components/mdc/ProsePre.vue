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
  <div class="my-4 overflow-hidden rounded-lg border border-white/10 bg-zinc-900/80">
    <div
      v-if="headerLabel"
      class="flex items-center justify-between gap-2 border-b border-white/10 bg-white/5 px-3.5 py-2 text-xs text-neutral-400"
    >
      <span class="truncate font-mono">{{ headerLabel }}</span>
      <button
        type="button"
        :aria-label="copied ? 'Code copied' : 'Copy code'"
        class="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded border border-white/10 bg-white/5 text-neutral-300 transition-colors hover:border-white/25 hover:text-white print:hidden"
        @click="onCopy"
      >
        <UIcon
          :name="copied ? 'lucide:check' : 'lucide:copy'"
          class="size-3.5"
          aria-hidden="true"
        />
      </button>
    </div>

    <div class="relative">
      <button
        v-if="!headerLabel"
        type="button"
        :aria-label="copied ? 'Code copied' : 'Copy code'"
        class="absolute right-2.5 top-2.5 inline-flex size-7 cursor-pointer items-center justify-center rounded border border-white/10 bg-zinc-950/75 text-neutral-300 transition-colors hover:border-white/25 hover:text-white print:hidden"
        @click="onCopy"
      >
        <UIcon
          :name="copied ? 'lucide:check' : 'lucide:copy'"
          class="size-3.5"
          aria-hidden="true"
        />
      </button>
      <pre
        ref="preRef"
        :class="['overflow-x-auto p-3.5 text-xs leading-relaxed', props.class]"
      ><slot /></pre>
    </div>
  </div>
</template>
