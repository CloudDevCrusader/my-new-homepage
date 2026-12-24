<script setup lang="ts">
import type { LocaleObject } from 'vue-i18n'
import type { ContentSearchSection } from '~/composables/useContentSearchIndex'
import type { PortfolioTheme } from '~/utils/themes'
import Fuse from 'fuse.js'
import { computed, nextTick, onMounted, onUnmounted, ref, unref, watch } from 'vue'

const { t, locale: currentLocale, locales: rawLocales, setLocaleCookie } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const { startTour } = useDiscoveryTour()
const { themes, activeTheme, setTheme } = usePortfolioTheme()
const toast = useToast()

const flags = await useFeatureFlags()
const { files: pageFiles } = useContentSearchIndex()

const locales = computed(() => unref(rawLocales))

// Shared open state so the navbar trigger and the top-left trigger control
// the same palette modal.
const open = useState<boolean>('command-palette-open', () => false)
const query = ref('')
// `ref="inputRef"` on <UInput> binds to the component instance, which exposes
// its inner native <input> as `instance.inputRef`.
const inputRef = ref<{ inputRef?: HTMLInputElement | null } | null>(null)

function openPalette() {
  open.value = true
  nextTick(() => {
    inputRef.value?.inputRef?.focus()
  })
}

function closePalette() {
  open.value = false
  query.value = ''
}

watch(open, (isOpen) => {
  if (isOpen) {
    nextTick(() => {
      inputRef.value?.inputRef?.focus()
    })
  }
})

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

function buildHelpCommand(alias: string): Command {
  return {
    id: `help-${alias}`,
    label: `/${alias}`,
    hint: t('global.command_palette.help_hint'),
    icon: 'lucide:help-circle',
    run: () => {
      toast.add({
        title: t('global.command_palette.help_title'),
        description: t('global.command_palette.help_description'),
        timeout: 5000,
        icon: 'lucide:help-circle',
      })
      closePalette()
    },
  }
}

function buildTourCommand(): Command {
  return {
    id: 'tour',
    label: t('global.command_palette.tour'),
    hint: t('global.command_palette.tour_hint'),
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
      ? t('global.command_palette.theme_active')
      : t('global.command_palette.theme_hint'),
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
    label: t(locale.code === 'en' ? 'global.language_english' : 'global.language_german'),
    hint: active
      ? t('global.command_palette.language_active')
      : t('global.command_palette.language_hint'),
    icon: 'lucide:globe',
    active,
    run: () => {
      setLocaleCookie(locale.code)
      navigateTo(switchLocalePath(locale.code))
      closePalette()
    },
  }
}

function pageIcon(id: string): string {
  if (id.includes('/cv')) return 'lucide:file-text'
  if (id.includes('/works/')) return 'lucide:briefcase'
  if (id.includes('/writing/')) return 'lucide:pen-line'
  if (id.includes('/experience')) return 'lucide:history'
  return 'lucide:file-text'
}

function buildPageCommand(page: ContentSearchSection): Command {
  return {
    id: `page-${page.id}`,
    label: page.title,
    hint: page.titles.length ? page.titles.join(' › ') : page.id,
    icon: pageIcon(page.id),
    run: () => {
      navigateTo(page.id)
      closePalette()
    },
  }
}

const staticCommands = computed<Command[]>(() => [
  buildHelpCommand('help'),
  buildHelpCommand('?'),
  buildTourCommand(),
  ...themes.map(buildThemeCommand),
  ...locales.value.map(buildLocaleCommand),
])

const fuseInstance = computed(() =>
  new Fuse(pageFiles.value, {
    keys: ['title', 'content'],
    includeScore: true,
    ignoreLocation: true,
    threshold: 0.25,
  }),
)

const pageCommands = computed<Command[]>(() => {
  const q = query.value.trim()
  if (!q) {
    return []
  }
  return fuseInstance.value.search(q).map(result => buildPageCommand(result.item))
})

const filteredStatic = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) {
    return staticCommands.value
  }
  return staticCommands.value.filter(
    command =>
      command.label.toLowerCase().includes(q)
      || command.hint?.toLowerCase().includes(q),
  )
})

const filteredCommands = computed<Command[]>(() => {
  const q = query.value.trim()
  if (!q) {
    return filteredStatic.value
  }
  return [...filteredStatic.value, ...pageCommands.value]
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
        icon="lucide:command"
        :aria-label="t('global.command')"
        :title="t('global.command')"
        class="backdrop-blur-xl transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none"
        @click="openPalette"
      />
    </template>

    <template #header>
      <div class="flex w-full items-center gap-2">
        <UIcon
          name="lucide:command"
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
