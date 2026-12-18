<script setup lang="ts">
const { t } = useI18n()
const prefersReducedMotion = usePreferredReducedMotion()

const isScrolling = ref(false)

onMounted(() => {
  window.addEventListener('scroll', () => {
    isScrolling.value = window.scrollY > 0
  })
})

function scrollToTop() {
  // Choose the scroll behavior at the call site from the OS preference so a
  // reduced-motion user gets an instant jump instead of a smooth animation.
  // usePreferredReducedMotion() resolves to "reduce" | "no-preference".
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion.value === 'reduce' ? 'auto' : 'smooth',
  })
}
</script>

<template>
  <div class="fixed bottom-36 right-3 z-50 sm:bottom-20">
    <SpotlightButton
      data-testid="scroll-to-top"
      :aria-label="t('global.scroll_to_top')"
      class="flex size-10 items-center justify-center p-1 text-muted focus-inset-ring"
      rounded
      :class="{ 'opacity-100': isScrolling, 'pointer-events-none opacity-0': !isScrolling }"
      :tabindex="isScrolling ? undefined : -1"
      @click="scrollToTop"
    >
      <UIcon
        name="heroicons-arrow-up"
        class="z-20 size-6"
      />
    </SpotlightButton>
  </div>
</template>
