<script setup lang="ts">
import { useMouseInElement } from '@vueuse/core'

const props = withDefaults(defineProps<{
  as?: string
  from?: string
  via?: string
  to?: string
  size?: number
  mode?: 'before' | 'after'
}>(), {
  as: 'div',
  from: 'var(--theme-spotlight)',
  via: undefined,
  to: 'transparent',
  size: 250,
  mode: 'before',
})

const card = ref<HTMLElement | null>(null)
const { elementX, elementY } = useMouseInElement(card)

const spotlightColorStops = computed(() =>
  [props.from, props.via, props.to].filter(Boolean).join(','),
)
</script>

<template>
  <component
    :is="as"
    ref="card"
    :style="{
      '--x': `${elementX}px`,
      '--y': `${elementY}px`,
      '--spotlight-color-stops': spotlightColorStops,
      '--spotlight-size': `${size}px`,
    }"
    :class="{
      'before:absolute before:inset-0 before:bg-[radial-gradient(var(--spotlight-size)_circle_at_var(--x)_var(--y),var(--spotlight-color-stops))]':
        mode === 'before',
      'after:absolute after:inset-0 after:bg-[radial-gradient(var(--spotlight-size)_circle_at_var(--x)_var(--y),var(--spotlight-color-stops))]':
        mode === 'after',
    }"
    class="relative transform-gpu overflow-hidden"
  >
    <slot />
  </component>
</template>
