<script setup lang="ts">
defineProps({
  as: {
    type: String,
    default: 'button',
  },
  rounded: {
    type: Boolean,
    default: false,
  },
  animate: {
    type: Boolean,
    default: true,
  },
  transparent: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <component
    :is="as"
    :type="as === 'button' ? 'button' : undefined"
    :class="`group relative inline-flex items-center overflow-hidden transition ${rounded ? 'rounded-full' : 'rounded-md px-8 py-1'} ${
      transparent ? '' : 'bg-accented'
    }`"
  >
    <div
      v-if="animate"
      class="absolute inset-0 flex items-center [container-type:inline-size]"
    >
      <div
        data-testid="spotlight-spinner"
        class="absolute size-[100cqw] motion-safe:animate-spin motion-reduce:animate-none bg-[conic-gradient(from_0_at_50%_50%,var(--theme-spotlight-highlight)_0deg,transparent_60deg,transparent_300deg,var(--theme-spotlight-highlight)_360deg)] opacity-0 transition-opacity duration-300 motion-reduce:transition-none group-hover:opacity-100"
      />
    </div>

    <div
      class="absolute inset-0.5 sm:backdrop-blur-md"
      :class="[
        transparent ? 'bg-elevated sm:bg-elevated/80' : 'bg-accented',
        rounded ? 'rounded-full' : 'rounded-md',
      ]"
    />

    <div
      class="absolute bottom-0 left-1/2 h-1/3 w-4/5 origin-bottom -translate-x-1/2 bg-[var(--theme-spotlight-glow)] opacity-50 blur-md transition-[opacity,transform] duration-500 motion-reduce:transition-none group-hover:opacity-100 motion-safe:group-hover:scale-y-125"
      :class="rounded ? 'rounded-full' : 'rounded-md'"
    />

    <slot />
  </component>
</template>
