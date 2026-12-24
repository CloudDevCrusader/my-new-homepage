<script setup lang="ts">
import type { LocaleObject } from 'vue-i18n'
import type { PortfolioTheme } from '~/utils/themes'
import { computed, nextTick, onMounted, onUnmounted, ref, unref } from 'vue'

const { t, locale: currentLocale, locales: rawLocales, setLocaleCookie } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const { startTour } = useDiscoveryTour()
const { themes, activeTheme, setTheme } = usePortfolioTheme()

const flags = await useFeatureFlags()

const locales = computed(() => unref(rawLocales))

const open = ref(false)
const query = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

function openPalette() {
  open.value = true
  nextTick(() => {
    inputRef.value?.focus()
  })
}

function closePalette() {
  open.value = false
  query.value = ''
}

function onKeydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    openPalette()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})

const tourDisabled = computed(() => !flags.value['discovery-tour'])

interface Command {
  id: string
  label: string
  hint?: string
  icon: string
  disabled?: boolean
  active?: boolean
  run: () => void
}

function buildTourCommand(): Command {
  return {
    id: 'tour',
    label: t('command_palette.tour'),
    hint: t('command_palette.tour_hint'),
    icon: 'lucide:compass',
    disabled: tourDisabled.value,
    run: () => {
      startTour()
      closePalette()
    },
  }
}

function buildThemeCommand(theme: PortfolioTheme): Command {
  const active = activeTheme.id === theme.id
  return {
    id: `theme-${theme.id}`,
    label: t(`global.themes.${theme.id}`),
    hint: active
      ? t('command_palette.theme_active')
      : t('command_palette.theme_hint'),
    icon: theme.colorMode === 'light' ? 'lucide:sun' : 'lucide:moon',
    active,
    run: () => {
      setTheme(theme.id)
      closePalette()
    },
  }
}

function buildLocaleCommand(locale: LocaleObject): Command {
  const active = locale.code === currentLocale.value
  return {
    id: `lang-${locale.code}`,
    label: t(`global.language_${locale.code}`),
    hint: active
      ? t('command_palette.language_active')
      : t('command_palette.language_hint'),
    icon: 'lucide:globe',
    active,
    run: () => {
      setLocaleCookie(locale.code)
      navigateTo(switchLocalePath(locale.code))
      closePalette()
    },
  }
}

const commands = computed<Command[]>(() => [
  buildTourCommand(),
  ...themes.map(buildThemeCommand),
  ...locales.value.map(buildLocaleCommand),
])

const filteredCommands = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) {
    return commands.value
  }
  return commands.value.filter(
    command =>
      command.label.toLowerCase().includes(q)
      || command.hint?.toLowerCase().includes(q),
  )
})
</script>

<template>
  <UModal v-model:open="open">
    <template #default>
      <UButton
        data-testid="command-palette-trigger"
        type="button"
        color="neutral"
        variant="subtle"
        size="sm"
        square
        icon="lucide:search"
        :aria-label="t('global.command')"
        :title="t('global.command')"
        class="backdrop-blur-xl transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none"
        @click="openPalette"
      />
    </template>

    <template #header>
      <div class="flex w-full items-center gap-2">
        <UIcon
          name="lucide:search"
          class="size-4 shrink-0 text-muted"
          aria-hidden="true"
        />
        <UInput
          ref="inputRef"
          v-model="query"
          data-testid="command-palette-input"
          size="sm"
          :placeholder="t('global.search')"
          class="w-full"
        />
      </div>
    </template>

    <template #body>
      <div
        v-if="filteredCommands.length"
        class="flex w-full flex-col gap-0.5"
      >
        <UButton
          v-for="command in filteredCommands"
          :key="command.id"
          :data-testid="`command-${command.id}`"
          :disabled="command.disabled"
          :color="command.active ? 'primary' : 'neutral'"
          :variant="command.active ? 'subtle' : 'ghost'"
          size="sm"
          class="w-full justify-between text-left text-sm"
          @click="command.run"
        >
          <div class="flex items-center gap-3 min-w-0">
            <UIcon
              :name="command.icon"
              class="size-4 shrink-0 text-muted"
              aria-hidden="true"
            />
            <div class="truncate">
              <div class="font-medium leading-tight">
                {{ command.label }}
              </div>
              <div
                v-if="command.hint"
                class="text-xs text-muted truncate"
              >
                {{ command.hint }}
              </div>
            </div>
          </div>
          <span
            v-if="command.active"
            class="shrink-0 text-xs text-primary"
            aria-hidden="true"
          >
            <UIcon
              name="lucide:check"
              class="size-3.5"
            />
          </span>
        </UButton>
      </div>
      <div
        v-else
        class="p-3 text-center text-sm text-muted"
      >
        {{ t('global.not_found') }}
      </div>
    </template>
  </UModal>
</template>
