<script setup lang="ts">
import { defineComponent, h } from 'vue'
import type { MDCRoot } from '@nuxtjs/mdc'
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

const parsedBody = ref<MDCRoot | null>(null)
let parseSeq = 0

watch(
  [() => props.text, () => props.streaming, allowed],
  async ([text, streaming, allowedSet]) => {
    const seq = ++parseSeq
    const source = text ?? ''
    if (!source.trim()) {
      parsedBody.value = null
      return
    }

    try {
      const highlight = !streaming && source.includes('```')
      const body = await parseAssistantMarkdown(source, allowedSet, { highlight })
      if (seq === parseSeq)
        parsedBody.value = body
    }
    catch {
      if (seq === parseSeq)
        parsedBody.value = null
    }
  },
  { immediate: true },
)
</script>

<template>
  <MDCRenderer
    v-if="parsedBody"
    :body="parsedBody"
    :data="{}"
    :prose="true"
    :components="assistantComponents"
    tag="div"
    class="assistant-prose"
  />
  <span
    v-else
    class="assistant-text"
  >{{ text }}</span>
</template>
