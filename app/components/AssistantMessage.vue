<script setup lang="ts">
import { defineComponent, h } from 'vue'
import type { MarkdownDocument } from 'comark'
import { NuxtLink } from '#components'
import { parseAssistantMarkdown } from '~/utils/assistantMarkdown'

const props = defineProps<{
  text: string
  streaming?: boolean
}>()

const routes = useRuntimeConfig().public.assistantRoutes as string[]
const allowed = computed(() => new Set(routes))

const AssistantLink = defineComponent({
  name: 'AssistantLink',
  props: {
    href: {
      type: String,
      default: '',
    },
  },
  setup(linkProps, { slots }) {
    return () => {
      if (!linkProps.href.startsWith('/'))
        return h('span', slots.default?.())
      return h(
        NuxtLink,
        {
          to: linkProps.href,
          class: 'text-primary underline underline-offset-2',
        },
        slots.default,
      )
    }
  },
})

const assistantComponents = {
  a: AssistantLink,
}

const parsedDoc = ref<MarkdownDocument | null>(null)
let parseSeq = 0

watch(
  [() => props.text, () => props.streaming, allowed],
  async ([text, streaming, allowedSet]) => {
    const seq = ++parseSeq
    const source = text ?? ''
    if (!source.trim()) {
      parsedDoc.value = null
      return
    }

    try {
      const highlight = !streaming && source.includes('```')
      const doc = await parseAssistantMarkdown(source, allowedSet, { highlight, streaming: Boolean(streaming) })
      if (seq === parseSeq)
        parsedDoc.value = doc
    }
    catch {
      if (seq === parseSeq)
        parsedDoc.value = null
    }
  },
  { immediate: true },
)
</script>

<template>
  <Suspense v-if="parsedDoc">
    <MarkdownDocument
      :value="parsedDoc"
      :components="assistantComponents"
      :streaming="Boolean(streaming)"
      class="assistant-prose"
    />
    <template #fallback>
      <span class="assistant-text">{{ text }}</span>
    </template>
  </Suspense>
  <span
    v-else
    class="assistant-text"
  >{{ text }}</span>
</template>
