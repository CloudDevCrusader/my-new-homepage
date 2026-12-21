<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'

const { t, locale: current, setLocaleCookie, locales } = useI18n()

watch(current, (newLocale) => {
  setLocaleCookie(newLocale)
})

const switchLocalePath = useSwitchLocalePath()

// Show the full selector briefly when visiting the page, then collapse it
// behind a triangle trigger that pulls the language menu out on click.
const showSelector = ref(true)
const open = ref(false)
const menuId = 'language-menu'
const wrapperRef = ref<HTMLElement | null>(null)
const triggerRef = ref<ComponentPublicInstance | null>(null)
let hideTimer: ReturnType<typeof setTimeout> | null = null

const HIDE_DELAY = 3000

const clearHideTimer = () => {
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
}

const startHideTimer = () => {
  if (open.value)
    return
  clearHideTimer()
  hideTimer = setTimeout(() => {
    hideTimer = null
    showSelector.value = false
  }, HIDE_DELAY)
}

// Pause while the pointer or focus is inside the component, so the menu can
// never collapse out from under a keyboard or mouse user (pitfall 10).
const pauseHideTimer = () => clearHideTimer()

const resumeHideTimer = () => {
  if (!open.value)
    startHideTimer()
}

const toggleMenu = () => {
  open.value = !open.value
  if (open.value)
    clearHideTimer()
  else
    startHideTimer()
}

const closeMenu = () => {
  if (!open.value)
    return
  open.value = false
  startHideTimer()
  ;(triggerRef.value?.$el as HTMLElement | undefined)?.focus()
}

const handleFocusIn = () => pauseHideTimer()

const handleFocusOut = (event: FocusEvent) => {
  const next = event.relatedTarget as Node | null
  if (next && wrapperRef.value?.contains(next))
    return
  if (open.value)
    open.value = false
  resumeHideTimer()
}

onClickOutside(wrapperRef, () => {
  if (open.value)
    open.value = false
})

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && open.value) {
    event.stopPropagation()
    closeMenu()
  }
}

const flagFor = (code: string) => (code === 'en' ? '🇺🇸' : '🇩🇪')

onMounted(() => {
  startHideTimer()
})

onUnmounted(() => {
  clearHideTimer()
})
</script>

<template>
  <div
    ref="wrapperRef"
    data-testid="language-toggle"
    class="fixed right-1 z-[60] top-1 flex items-center gap-1 print:hidden"
    @focusin="handleFocusIn"
    @focusout="handleFocusOut"
    @mouseenter="pauseHideTimer"
    @mouseleave="resumeHideTimer"
    @keydown="handleKeydown"
  >
    <!-- Full selector shown briefly on first visit -->
    <div
      v-if="showSelector"
      class="flex items-center gap-3 rounded-lg border border-default bg-elevated/90 px-3 py-1 backdrop-blur-xl"
    >
      <NuxtLink
        v-for="locale in locales"
        :key="locale.code"
        class="cursor-pointer select-none text-highlighted"
        :to="switchLocalePath(locale.code)"
        :aria-label="locale.code === 'en' ? $t('global.switch_english') : $t('global.switch_german')"
        :title="t(locale.code === 'en' ? 'global.language_english' : 'global.language_german')"
      >
        <span class="font-semibold text-lg">{{ flagFor(locale.code) }}</span>
      </NuxtLink>
    </div>

    <!-- Compact triangle trigger after the delay; pulls the menu out -->
    <ClientOnly v-else>
      <div class="relative inline-block">
        <UButton
          id="language-trigger"
          ref="triggerRef"
          color="neutral"
          variant="ghost"
          size="sm"
          square
          icon="lucide:chevron-right"
          :aria-label="open ? t('global.language_close') : t('global.language_open')"
          :aria-expanded="open"
          :aria-controls="menuId"
          :ui="{ leadingIcon: open ? 'rotate-180 transition-transform motion-reduce:transition-none' : 'transition-transform motion-reduce:transition-none' }"
          @click="toggleMenu"
        />

        <div
          :id="menuId"
          class="absolute right-full mr-1 top-1/2 -translate-y-1/2 origin-right shrink-0 overflow-hidden rounded-lg border border-default bg-elevated/90 px-2 py-1 backdrop-blur-xl transition-[transform,scale,opacity] duration-300 ease-out motion-reduce:transition-none"
          :class="open ? 'scale-x-100 opacity-100' : 'invisible pointer-events-none scale-x-95 opacity-0'"
        >
          <div class="flex items-center gap-2">
            <NuxtLink
              v-for="locale in locales"
              :key="locale.code"
              class="cursor-pointer select-none text-highlighted focus-inset-ring"
              :to="switchLocalePath(locale.code)"
              :aria-label="locale.code === 'en' ? $t('global.switch_english') : $t('global.switch_german')"
              :title="t(locale.code === 'en' ? 'global.language_english' : 'global.language_german')"
            >
              <span class="font-semibold text-lg">{{ flagFor(locale.code) }}</span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </ClientOnly>
  </div>
</template>
