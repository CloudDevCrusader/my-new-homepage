<script setup lang="ts">
type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg'
type SpinnerColor = 'primary' | 'secondary' | 'neutral' | 'muted' | 'inverted'

const props = withDefaults(defineProps<{
  size?: SpinnerSize
  color?: SpinnerColor
  label?: string
  decorative?: boolean
}>(), {
  size: 'md',
  color: 'primary',
  label: undefined,
  decorative: false,
})

const SIZE_CLASSES: Record<SpinnerSize, string> = {
  xs: 'size-3.5',
  sm: 'size-4',
  md: 'size-5',
  lg: 'size-6',
}

const COLOR_CLASSES: Record<SpinnerColor, string> = {
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  neutral: 'bg-elevated',
  muted: 'bg-muted',
  inverted: 'bg-inverted',
}
</script>

<template>
  <div
    class="inline-flex items-center gap-2"
    :role="props.decorative ? undefined : 'status'"
    :aria-live="props.decorative ? undefined : 'polite'"
    :aria-hidden="props.decorative ? 'true' : undefined"
  >
    <USkeleton
      as="span"
      role="presentation"
      aria-hidden="true"
      class="inline-block shrink-0 animate-pulse rounded-full motion-reduce:animate-none print:animate-none"
      :class="[SIZE_CLASSES[props.size], COLOR_CLASSES[props.color]]"
    />
    <span
      v-if="props.label"
      class="text-xs font-medium text-default"
    >
      {{ props.label }}
    </span>
  </div>
</template>
