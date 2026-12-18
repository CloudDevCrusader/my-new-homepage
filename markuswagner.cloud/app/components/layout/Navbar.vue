<script lang="ts" setup>
defineProps({
  isText: {
    type: Boolean,
    default: false,
  },
})

const navigation = getNavigation('home') as Record<string, Navigation>

const route = useRoute()
const localePath = useLocalePath()
const { t } = useI18n()

function isActive(to: string) {
  const target = localePath(to)
  if (to === '/')
    return route.path === target
  return route.path === target || route.path.startsWith(`${target}/`)
}
</script>

<template>
  <div class="pointer-events-none mx-auto my-2 flex w-full items-center justify-center px-3">
    <header class="pointer-events-auto max-w-full rounded-full">
      <SpotlightButton
        as="div"
        rounded
        transparent
        :animate="false"
        class="border border-white/10"
      >
        <nav
          aria-label="Primary"
          class="z-10 flex h-[48px] max-w-full items-center justify-center gap-0.5 p-1 transition-all duration-300 ease-in-out sm:h-[44px] sm:gap-1.5"
        >
          <NuxtLink
            v-for="item in navigation"
            :id="item.key"
            :key="item.key"
            :aria-label="t(`navigation.${item.key}`)"
            :title="t(`navigation.${item.key}`)"
            :class="[
              isActive(item.to)
                ? 'border border-white/10 bg-zinc-900/70 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white/90',
            ]"
            :to="localePath(item.to)"
            class="flex items-center gap-1.5 rounded-full border border-transparent px-2 py-1.5 transition-all duration-200 ease-in-out hover:border-white/10 hover:bg-zinc-900/50 sm:px-3.5"
          >
            <UIcon
              :name="item.icon"
              class="size-5 shrink-0 sm:size-4"
              aria-hidden="true"
            />
            <span class="hidden text-xs font-medium md:inline">
              {{ t(`navigation.${item.key}`) }}
            </span>
          </NuxtLink>
        </nav>
      </SpotlightButton>
    </header>
  </div>
</template>
