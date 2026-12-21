<script setup lang="ts">
const { t } = useI18n()
const prefersReducedMotion = usePreferredReducedMotion()

const isScrolling = ref(false)

function onScroll() {
  isScrolling.value = window.scrollY > 0
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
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
    <UButton
      data-testid="scroll-to-top"
      :aria-label="t('global.scroll_to_top')"
      icon="lucide:arrow-up"
      color="neutral"
      variant="subtle"
      size="lg"
      square
      class="rounded-full transition-[opacity,background-color,color] duration-200 focus-inset-ring"
      :class="isScrolling ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'"
      :tabindex="isScrolling ? undefined : -1"
      :aria-hidden="!isScrolling ? 'true' : undefined"
      @click="scrollToTop"
    />
  </div>
</template>
