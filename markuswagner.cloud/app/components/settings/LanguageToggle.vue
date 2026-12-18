<script setup lang="ts">
const { locale: current, setLocaleCookie, locales } = useI18n()

watch(current, (newLocale) => {
  setLocaleCookie(newLocale)
})

const switchLocalePath = useSwitchLocalePath()

// Show the full selector briefly when visiting the page, then collapse it
// behind a triangle trigger that pulls the language menu out on click.
const showSelector = ref(true)
const open = ref(false)
let hideTimer: ReturnType<typeof setTimeout> | null = null

const HIDE_DELAY = 3000

const startHideTimer = () => {
  hideTimer = setTimeout(() => {
    showSelector.value = false
  }, HIDE_DELAY)
}

onMounted(() => {
  startHideTimer()
})

onUnmounted(() => {
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
})

function toggleMenu() {
  open.value = !open.value
}

const flagFor = (code: string) => (code === 'en' ? '🇺🇸' : '🇩🇪')
</script>

<template>
  <div
    data-testid="language-toggle"
    class="fixed right-1 z-[60] top-1 flex items-center gap-1 print:hidden"
  >
    <!-- Full selector shown briefly on first visit -->
    <ClientOnly v-if="showSelector">
      <div class="flex items-center gap-3 rounded-lg border border-white/10 bg-zinc-900/90 px-3 py-1 backdrop-blur-xl">
        <NuxtLink
          v-for="locale in locales"
          :key="locale.code"
          class="cursor-pointer select-none text-white"
          :to="switchLocalePath(locale.code)"
          :aria-label="
            locale.code === 'en' ? $t('global.switch_english') : $t('global.switch_german')
          "
          :title="locale.code === 'en' ? 'English' : 'Deutsch'"
        >
          <span class="font-semibold text-lg">{{ flagFor(locale.code) }}</span>
        </NuxtLink>
      </div>
    </ClientOnly>

    <!-- Compact triangle trigger after the delay; pulls the menu out -->
    <ClientOnly v-else>
      <div class="relative inline-block">
        <button
          type="button"
          class="flex h-8 w-8 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/10"
          :aria-label="open ? 'Close language menu' : 'Open language menu'"
          :aria-expanded="open"
          @click="toggleMenu"
        >
          <UIcon
            name="lucide:chevron-right"
            class="size-4"
            :class="open ? 'rotate-180' : ''"
          />
        </button>

        <div
          class="absolute right-full mr-1 top-1/2 -translate-y-1/2 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-zinc-900/90 px-2 py-1 backdrop-blur-xl transition-all duration-300 ease-out"
          :class="open ? 'max-w-[180px] opacity-100' : 'invisible pointer-events-none max-w-0 opacity-0'"
        >
          <div class="flex items-center gap-2">
            <NuxtLink
              v-for="locale in locales"
              :key="locale.code"
              class="cursor-pointer select-none text-white"
              :to="switchLocalePath(locale.code)"
              :aria-label="
                locale.code === 'en' ? $t('global.switch_english') : $t('global.switch_german')
              "
              :title="locale.code === 'en' ? 'English' : 'Deutsch'"
            >
              <span class="font-semibold text-lg">{{ flagFor(locale.code) }}</span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </ClientOnly>
  </div>
</template>
