<script setup lang="ts">
const { isOpen, activeImage } = useImageLightbox()
const { t } = useI18n()
const withBase = useAssetPath()

const imgEl = ref<HTMLImageElement | null>(null)
const isLoading = ref(false)

const fullSrc = computed(() => {
  if (!activeImage.value)
    return ''

  const src = activeImage.value.src
  return src.startsWith('/') ? withBase(src) : src
})

watch(fullSrc, (nextSrc) => {
  if (!nextSrc) {
    isLoading.value = false
    return
  }

  isLoading.value = true
  nextTick(() => {
    if (imgEl.value?.complete && imgEl.value.naturalWidth > 0)
      isLoading.value = false
  })
}, { immediate: true })
</script>

<template>
  <UModal
    v-model:open="isOpen"
    fullscreen
    :title="activeImage?.alt || t('global.lightbox_title')"
    :description="t('global.lightbox_description')"
    :ui="{
      overlay: 'z-[90] bg-black/85 backdrop-blur-sm',
      content: 'z-[95] bg-transparent divide-none shadow-none ring-0',
    }"
  >
    <template #content="{ close: closeModal }">
      <div
        data-testid="image-lightbox-backdrop"
        class="relative flex h-dvh w-screen items-center justify-center p-4 sm:p-8"
        @click.self="closeModal()"
      >
        <UButton
          data-testid="image-lightbox-close"
          icon="lucide:x"
          color="neutral"
          variant="solid"
          size="lg"
          square
          :aria-label="t('global.lightbox_close')"
          class="fixed right-4 top-4 z-10 rounded-full border border-white/25 bg-black/75 text-white shadow-lg transition-[transform,background-color] duration-200 hover:bg-black/95 motion-safe:hover:scale-105 motion-safe:active:scale-95 motion-reduce:transition-none"
          @click="closeModal()"
        />

        <figure
          class="flex max-h-full max-w-full flex-col items-center justify-center"
          @click.stop
        >
          <div class="grid place-items-center">
            <USkeleton
              v-if="isLoading"
              as="span"
              data-testid="image-lightbox-skeleton"
              role="presentation"
              aria-hidden="true"
              class="pointer-events-none col-start-1 row-start-1 h-[55dvh] w-[min(88vw,48rem)] max-w-full animate-pulse rounded-xl motion-reduce:animate-none print:animate-none"
            />
            <img
              v-if="fullSrc"
              ref="imgEl"
              :src="fullSrc"
              :alt="activeImage?.alt ?? ''"
              data-testid="image-lightbox-img"
              decoding="async"
              class="col-start-1 row-start-1 max-h-[88dvh] max-w-[94vw] rounded-lg object-contain shadow-2xl transition-[opacity,transform] duration-200 ease-out motion-reduce:scale-100 motion-reduce:transition-none"
              :class="isLoading ? 'scale-[0.98] opacity-0' : 'scale-100 opacity-100'"
              @load="isLoading = false"
              @error="isLoading = false"
            >
          </div>
          <figcaption
            v-if="activeImage?.alt"
            class="mt-3 max-w-[90vw] truncate rounded-full bg-black/65 px-3 py-1 text-center text-xs text-white/90 transition-opacity duration-200 motion-reduce:transition-none"
            :class="isLoading ? 'opacity-0' : 'opacity-100'"
          >
            {{ activeImage.alt }}
          </figcaption>
        </figure>
      </div>
    </template>
  </UModal>
</template>
