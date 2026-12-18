<script setup lang="ts">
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
const triggerRef = ref<HTMLButtonElement | null>(null)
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
  triggerRef.value?.focus()
}

const handleFocusIn = () => pauseHideTimer()

const handleFocusOut = (event: FocusEvent) => {
  const next = event.relatedTarget as Node | null
  if (next && wrapperRef.value?.contains(next))
    return
  resumeHideTimer()
}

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
    <ClientOnly v-if="showSelector">
      <div class="flex items-center gap-3 rounded-lg border border-white/10 bg-zinc-900/90 px-3 py-1 backdrop-blur-xl">
        <NuxtLink
          v-for="locale in locales"
          :key="locale.code"
          class="cursor-pointer select-none text-white"
          :to="switchLocalePath(locale.code)"
          :aria-label="locale.code === 'en' ? $t('global.switch_english') : $t('global.switch_german')"
          :title="t(locale.code === 'en' ? 'global.language_english' : 'global.language_german')"
        >
          <span class="font-semibold text-lg">{{ flagFor(locale.code) }}</span>
        </NuxtLink>
      </div>
    </ClientOnly>

    <!-- Compact triangle trigger after the delay; pulls the menu out -->
    <ClientOnly v-else>
      <div class="relative inline-block">
        <button
          id="language-trigger"
          ref="triggerRef"
          type="button"
          class="flex h-8 w-8 items-center justify-center rounded-lg text-white focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors hover:bg-white/10"
          :aria-label="open ? t('global.language_close') : t('global.language_open')"
          :aria-expanded="open"
          :aria-controls="menuId"
          @click="toggleMenu"
        >
          <UIcon
            name="lucide:chevron-right"
            class="size-4"
            :class="open ? 'rotate-180' : ''"
          />
        </button>

        <div
          :id="menuId"
          class="absolute right-full mr-1 top-1/2 -translate-y-1/2 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-zinc-900/90 px-2 py-1 backdrop-blur-xl transition-[max-width,opacity] duration-300 ease-out"
          :class="open ? 'max-w-[180px] opacity-100' : 'invisible pointer-events-none max-w-0 opacity-0'"
        >
          <div class="flex items-center gap-2">
            <NuxtLink
              v-for="locale in locales"
              :key="locale.code"
              class="cursor-pointer select-none text-white focus-inset-ring"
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
