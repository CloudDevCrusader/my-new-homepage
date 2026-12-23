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
    class="flex items-center gap-1 print:hidden"
    @focusin="handleFocusIn"
    @focusout="handleFocusOut"
    @mouseenter="pauseHideTimer"
    @mouseleave="resumeHideTimer"
    @keydown="handleKeydown"
  >
    <!-- Full selector shown briefly on first visit -->
    <div
      v-if="showSelector"
      class="flex items-center gap-1 rounded-lg border border-default bg-elevated/90 p-1 shadow-sm backdrop-blur-xl"
    >
      <NuxtLink
        v-for="locale in locales"
        :key="locale.code"
        class="flex cursor-pointer select-none items-center justify-center rounded-md px-2 py-1 text-highlighted transition-[background-color,transform] duration-200 motion-reduce:transition-none hover:bg-accented motion-safe:active:scale-95 focus-inset-ring"
        :class="locale.code === current ? 'bg-primary/15 ring-1 ring-primary/40' : ''"
        :aria-current="locale.code === current ? 'true' : undefined"
        :to="switchLocalePath(locale.code)"
        :aria-label="locale.code === 'en' ? $t('global.switch_english') : $t('global.switch_german')"
        :title="t(locale.code === 'en' ? 'global.language_english' : 'global.language_german')"
      >
        <span class="text-base font-semibold leading-none">{{ flagFor(locale.code) }}</span>
      </NuxtLink>
    </div>

    <!-- Compact trigger after the delay; pulls the menu out to the left -->
    <ClientOnly v-else>
      <div class="relative inline-block">
        <UButton
          id="language-trigger"
          ref="triggerRef"
          color="neutral"
          variant="subtle"
          size="sm"
          square
          icon="lucide:chevron-left"
          class="backdrop-blur-xl transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none"
          :aria-label="open ? t('global.language_close') : t('global.language_open')"
          :aria-expanded="open"
          :aria-controls="menuId"
          :ui="{ leadingIcon: open ? 'rotate-180 transition-transform duration-200 motion-reduce:transition-none' : 'transition-transform duration-200 motion-reduce:transition-none' }"
          @click="toggleMenu"
        />

        <div
          :id="menuId"
          class="absolute right-full top-1/2 mr-1.5 -translate-y-1/2 origin-right shrink-0 overflow-hidden rounded-lg border border-default bg-elevated/95 p-1 shadow-md backdrop-blur-xl transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none"
          :class="open ? 'scale-100 opacity-100' : 'invisible pointer-events-none scale-95 opacity-0'"
        >
          <div class="flex items-center gap-1">
            <NuxtLink
              v-for="locale in locales"
              :key="locale.code"
              class="flex cursor-pointer select-none items-center justify-center rounded-md px-2 py-1 text-highlighted transition-[background-color,transform] duration-200 motion-reduce:transition-none hover:bg-accented motion-safe:active:scale-95 focus-inset-ring"
              :class="locale.code === current ? 'bg-primary/15 ring-1 ring-primary/40' : ''"
              :aria-current="locale.code === current ? 'true' : undefined"
              :to="switchLocalePath(locale.code)"
              :aria-label="locale.code === 'en' ? $t('global.switch_english') : $t('global.switch_german')"
              :title="t(locale.code === 'en' ? 'global.language_english' : 'global.language_german')"
            >
              <span class="text-base font-semibold leading-none">{{ flagFor(locale.code) }}</span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </ClientOnly>
  </div>
</template>
