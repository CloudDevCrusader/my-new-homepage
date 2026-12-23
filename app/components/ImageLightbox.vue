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
          class="fixed right-4 top-4 z-10 rounded-full border border-white/25 bg-black/75 text-white shadow-lg transition-colors hover:bg-black/95"
          @click="closeModal()"
        />

        <LoadingSpinner
          v-if="isLoading"
          decorative
          size="md"
          color="primary"
          class="pointer-events-none absolute"
        />

        <figure
          class="flex max-h-full max-w-full flex-col items-center justify-center"
          @click.stop
        >
          <img
            v-if="fullSrc"
            ref="imgEl"
            :src="fullSrc"
            :alt="activeImage?.alt ?? ''"
            data-testid="image-lightbox-img"
            decoding="async"
            class="max-h-[88dvh] max-w-[94vw] rounded-lg object-contain shadow-2xl transition-opacity duration-150 motion-reduce:transition-none"
            :class="isLoading ? 'opacity-0' : 'opacity-100'"
            @load="isLoading = false"
            @error="isLoading = false"
          >
          <figcaption
            v-if="activeImage?.alt"
            class="mt-3 max-w-[90vw] truncate rounded-full bg-black/65 px-3 py-1 text-center text-xs text-white/90"
          >
            {{ activeImage.alt }}
          </figcaption>
        </figure>
      </div>
    </template>
  </UModal>
</template>
