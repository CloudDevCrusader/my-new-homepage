export interface LightboxImage {
  src: string
  alt: string
}

export function useImageLightbox() {
  const activeImage = useState<LightboxImage | null>('image-lightbox-item', () => null)

  const isOpen = computed<boolean>({
    get: () => activeImage.value !== null,
    set: (value: boolean) => {
      if (!value)
        activeImage.value = null
    },
  })

  function open(item: { src: string, alt?: string }) {
    const safeSrc = sanitizeLocalImageSrc(item.src)
    if (!safeSrc)
      return

    activeImage.value = {
      src: safeSrc,
      alt: (item.alt ?? '').trim(),
    }
  }

  function close() {
    activeImage.value = null
  }

  return {
    activeImage: readonly(activeImage),
    isOpen,
    open,
    close,
  }
}
