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
  <div class="fixed bottom-36 right-6 z-50 sm:bottom-24">
    <UButton
      data-testid="scroll-to-top"
      :aria-label="t('global.scroll_to_top')"
      icon="lucide:arrow-up"
      color="neutral"
      variant="subtle"
      size="lg"
      square
      class="group rounded-full shadow-md backdrop-blur-xl transition-[opacity,transform,background-color,color,box-shadow] duration-200 motion-reduce:transition-none motion-reduce:translate-y-0 hover:shadow-lg focus-inset-ring"
      :class="isScrolling ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'"
      :ui="{ leadingIcon: 'transition-transform duration-200 motion-safe:group-hover:-translate-y-0.5 motion-reduce:transition-none' }"
      :tabindex="isScrolling ? undefined : -1"
      :aria-hidden="!isScrolling ? 'true' : undefined"
      @click="scrollToTop"
    />
  </div>
</template>
