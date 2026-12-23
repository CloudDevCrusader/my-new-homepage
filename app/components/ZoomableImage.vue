<script setup lang="ts">
const props = withDefaults(defineProps<{
  src?: string
  alt?: string
  thumbWidth?: number
  quality?: number
  zoomable?: boolean
  showZoomIcon?: boolean
  loading?: 'lazy' | 'eager'
  fetchpriority?: 'high' | 'low' | 'auto'
  imgClass?: string
  wrapperClass?: string
  ariaHidden?: boolean
}>(), {
  src: undefined,
  alt: '',
  thumbWidth: 800,
  quality: 75,
  zoomable: true,
  showZoomIcon: true,
  loading: 'lazy',
  fetchpriority: undefined,
  imgClass: '',
  wrapperClass: '',
  ariaHidden: false,
})

const { open } = useImageLightbox()
const { t } = useI18n()
const withBase = useAssetPath()

const safeSrc = computed(() => sanitizeLocalImageSrc(props.src))
const canOptimize = computed(() => Boolean(safeSrc.value && isOptimizableRasterImage(safeSrc.value)))

const rawResolvedSrc = computed(() => {
  if (!safeSrc.value)
    return undefined
  return safeSrc.value.startsWith('/') ? withBase(safeSrc.value) : safeSrc.value
})

const loadingAttr = computed(() => (props.loading === 'lazy' ? 'lazy' : undefined))
const ariaHiddenAttr = computed(() => (props.ariaHidden ? 'true' : undefined))
const isInteractive = computed(() => Boolean(safeSrc.value && props.zoomable && !props.ariaHidden))

const triggerLabel = computed(() => {
  const cleanAlt = props.alt?.trim()
  return cleanAlt
    ? t('global.lightbox_open_with_alt', { alt: cleanAlt })
    : t('global.lightbox_open')
})

function openLightbox() {
  if (!safeSrc.value)
    return
  open({
    src: safeSrc.value,
    alt: props.alt ?? '',
  })
}
</script>

<template>
  <button
    v-if="isInteractive && safeSrc"
    type="button"
    data-testid="zoomable-image-trigger"
    :data-full-src="rawResolvedSrc"
    :aria-label="triggerLabel"
    :class="[
      'group/zoom relative block cursor-zoom-in p-0 text-left focus-inset-ring',
      props.wrapperClass,
    ]"
    @click="openLightbox"
  >
    <NuxtImg
      v-if="canOptimize"
      :src="safeSrc"
      :width="props.thumbWidth"
      :quality="props.quality"
      format="webp"
      densities="x1"
      :alt="props.alt ?? ''"
      :loading="loadingAttr"
      :fetchpriority="props.fetchpriority"
      decoding="async"
      :aria-hidden="ariaHiddenAttr"
      :class="props.imgClass"
    />
    <img
      v-else
      :src="rawResolvedSrc"
      :alt="props.alt ?? ''"
      :loading="loadingAttr"
      :fetchpriority="props.fetchpriority"
      decoding="async"
      :aria-hidden="ariaHiddenAttr"
      :class="props.imgClass"
    >
    <span
      v-if="props.showZoomIcon"
      aria-hidden="true"
      class="pointer-events-none absolute right-2 bottom-2 flex size-7 scale-90 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white opacity-0 shadow-sm backdrop-blur-xs transition-[opacity,transform] duration-200 group-hover/zoom:scale-100 group-hover/zoom:opacity-100 group-focus-visible/zoom:scale-100 group-focus-visible/zoom:opacity-100 motion-reduce:scale-100 motion-reduce:transition-none"
    >
      <UIcon
        name="lucide:maximize-2"
        class="size-3.5"
      />
    </span>
  </button>

  <NuxtImg
    v-else-if="safeSrc && canOptimize"
    :src="safeSrc"
    :width="props.thumbWidth"
    :quality="props.quality"
    format="webp"
    densities="x1"
    :alt="props.alt ?? ''"
    :loading="loadingAttr"
    :fetchpriority="props.fetchpriority"
    decoding="async"
    :aria-hidden="ariaHiddenAttr"
    :class="props.imgClass"
  />

  <img
    v-else-if="rawResolvedSrc"
    :src="rawResolvedSrc"
    :alt="props.alt ?? ''"
    :loading="loadingAttr"
    :fetchpriority="props.fetchpriority"
    decoding="async"
    :aria-hidden="ariaHiddenAttr"
    :class="props.imgClass"
  >
</template>
