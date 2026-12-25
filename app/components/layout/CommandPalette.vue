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
const { files: pageFiles } = await useContentSearchIndex()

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
  group: 'actions' | 'themes' | 'languages' | 'pages'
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
    group: 'actions',
    label: `/${alias}`,
    hint: t('global.command_palette.help_hint'),
    icon: 'lucide:help-circle',
    run: () => {
      closePalette()
      toast.add({
        title: t('global.command_palette.help_title'),
        description: t('global.command_palette.help_description'),
        duration: 5000,
        icon: 'lucide:help-circle',
      })
    },
  }
}

function buildTourCommand(): Command {
  return {
    id: 'tour',
    group: 'actions',
    label: t('global.command_palette.tour'),
    hint: t('global.command_palette.tour_hint'),
    icon: 'lucide:compass',
    disabled: tourDisabled.value,
    run: () => {
      closePalette()
      nextTick(() => {
        startTour()
      })
    },
  }
}

function buildThemeCommand(theme: PortfolioTheme): Command {
  const active = activeTheme.value.id === theme.id
  return {
    id: `theme-${theme.id}`,
    group: 'themes',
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
    group: 'languages',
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
    group: 'pages',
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

const groupedCommands = computed(() => {
  const definitions: { id: Command['group'], label: string }[] = [
    { id: 'actions', label: t('global.command') },
    { id: 'themes', label: t('global.command_palette.theme') },
    { id: 'languages', label: t('global.command_palette.language') },
    { id: 'pages', label: t('global.pages_group') },
  ]
  return definitions
    .map(group => ({
      ...group,
      items: filteredCommands.value.filter(command => command.group === group.id),
    }))
    .filter(group => group.items.length > 0)
})
</script>

<template>
  <UModal
    v-model:open="open"
    :ui="{
      content: 'overflow-hidden bg-default ring ring-default shadow-2xl sm:max-w-xl',
      header: 'p-4 border-b border-default',
      body: 'max-h-[60vh] overflow-y-auto p-2 sm:p-4',
      footer: 'border-t border-default bg-elevated/60 px-4 py-2',
    }"
  >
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
          name="lucide:search"
          class="size-4 shrink-0 text-muted"
          aria-hidden="true"
        />
        <UInput
          ref="inputRef"
          v-model="query"
          data-testid="command-palette-input"
          variant="none"
          size="md"
          :placeholder="t('global.search')"
          class="w-full"
          :ui="{ base: 'px-0 text-sm text-highlighted placeholder:text-muted focus-visible:outline-none' }"
        />
        <UKbd
          value="escape"
          size="sm"
          class="hidden shrink-0 sm:inline-flex"
        />
      </div>
    </template>

    <template #body>
      <div
        v-if="groupedCommands.length"
        class="flex w-full flex-col gap-4"
      >
        <section
          v-for="group in groupedCommands"
          :key="group.id"
          class="flex flex-col gap-1"
        >
          <h3 class="px-2 text-xs font-semibold uppercase tracking-wider text-muted">
            {{ group.label }}
          </h3>
          <div class="flex flex-col gap-1">
            <UButton
              v-for="command in group.items"
              :key="command.id"
              :data-testid="`command-${command.id}`"
              :disabled="command.disabled"
              :color="command.active ? 'primary' : 'neutral'"
              :variant="command.active ? 'subtle' : 'ghost'"
              size="sm"
              class="w-full justify-between rounded-lg p-2 text-left text-sm transition-colors duration-150 motion-reduce:transition-none"
              @click="command.run"
            >
              <div class="flex min-w-0 items-center gap-2">
                <span
                  class="flex size-8 shrink-0 items-center justify-center rounded-md border transition-colors duration-150 motion-reduce:transition-none"
                  :class="command.active
                    ? 'border-primary/40 bg-primary/10 text-primary'
                    : 'border-default bg-elevated text-muted'"
                  aria-hidden="true"
                >
                  <UIcon
                    :name="command.icon"
                    class="size-4"
                  />
                </span>
                <div class="min-w-0 truncate">
                  <div
                    class="truncate text-sm font-semibold leading-tight"
                    :class="command.active ? 'text-primary' : 'text-highlighted'"
                  >
                    {{ command.label }}
                  </div>
                  <div
                    v-if="command.hint"
                    class="truncate text-xs font-normal leading-normal text-muted"
                  >
                    {{ command.hint }}
                  </div>
                </div>
              </div>
              <span
                v-if="command.active"
                class="flex shrink-0 items-center text-xs font-semibold text-primary"
                aria-hidden="true"
              >
                <UIcon
                  name="lucide:check"
                  class="size-4"
                />
              </span>
            </UButton>
          </div>
        </section>
      </div>
      <div
        v-else
        class="flex flex-col items-center justify-center gap-2 p-8 text-center text-muted"
      >
        <UIcon
          name="lucide:search-x"
          class="size-6 text-muted"
          aria-hidden="true"
        />
        <p class="text-sm font-normal text-muted">
          {{ t('global.not_found') }}
        </p>
      </div>
    </template>

    <template #footer>
      <div class="flex w-full items-center justify-between gap-2 text-xs font-semibold text-muted">
        <div class="flex items-center gap-1">
          <UKbd
            value="meta"
            size="sm"
          />
          <UKbd
            value="k"
            size="sm"
          />
        </div>
        <span class="truncate font-normal text-muted">
          {{ t('global.command_palette.help_hint') }}
        </span>
      </div>
    </template>
  </UModal>
</template>
