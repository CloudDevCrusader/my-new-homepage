<script setup lang="ts">
import type { ThemeId } from '~/utils/themes'

const { t } = useI18n()
const { themes, activeTheme, setTheme } = usePortfolioTheme()

const open = ref(false)

function selectTheme(id: ThemeId, close?: () => void) {
  setTheme(id)
  open.value = false
  close?.()
}
</script>

<template>
  <div data-testid="theme-picker">
    <UPopover
      v-model:open="open"
      :content="{ align: 'start', sideOffset: 8 }"
    >
      <UButton
        data-testid="theme-picker-trigger"
        color="neutral"
        variant="subtle"
        size="sm"
        icon="lucide:palette"
        :aria-label="t('global.theme_open')"
        :title="t('global.theme_open')"
        class="group backdrop-blur-xl transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none"
        :ui="{ leadingIcon: 'transition-transform duration-200 motion-safe:group-hover:rotate-12 motion-reduce:transition-none' }"
      >
        <span class="hidden xl:inline">{{ t(`global.themes.${activeTheme.id}`) }}</span>
      </UButton>

      <template #content="{ close }">
        <div
          data-testid="theme-picker-panel"
          class="flex w-60 flex-col gap-1 p-2"
        >
          <p class="px-2 py-1 font-mono text-xs uppercase tracking-wider text-muted">
            {{ t('global.theme_label') }}
          </p>
          <UButton
            v-for="theme in themes"
            :key="theme.id"
            :data-testid="`theme-option-${theme.id}`"
            :aria-pressed="activeTheme.id === theme.id"
            :color="activeTheme.id === theme.id ? 'primary' : 'neutral'"
            :variant="activeTheme.id === theme.id ? 'subtle' : 'ghost'"
            size="sm"
            class="justify-between transition-colors duration-150 motion-reduce:transition-none"
            @click="selectTheme(theme.id, close)"
          >
            <span class="flex items-center gap-2">
              <span
                class="inline-flex size-3.5 shrink-0 rounded-full ring-1 ring-inset ring-default transition-transform duration-150 motion-reduce:transition-none"
                :class="activeTheme.id === theme.id ? 'scale-110' : ''"
                :style="{ background: `linear-gradient(135deg, ${theme.swatches[0]} 50%, ${theme.swatches[1]} 50%)` }"
                aria-hidden="true"
              />
              <span>{{ t(`global.themes.${theme.id}`) }}</span>
            </span>
            <span class="flex items-center gap-1">
              <UIcon
                :name="theme.colorMode === 'light' ? 'lucide:sun' : 'lucide:moon'"
                class="size-3.5 text-muted"
                aria-hidden="true"
              />
              <UIcon
                v-if="activeTheme.id === theme.id"
                name="lucide:check"
                class="size-3.5 text-primary"
                aria-hidden="true"
              />
            </span>
          </UButton>
        </div>
      </template>
    </UPopover>
  </div>
</template>
