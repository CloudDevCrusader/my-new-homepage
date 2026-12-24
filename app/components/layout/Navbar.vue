<script setup lang="ts">
const navigation = getNavigation('home') as Record<string, Navigation>

const route = useRoute()
const localePath = useLocalePath()
const { t } = useI18n()
const { profile, global: globalConfig } = useAppConfig()

const rawPictureSrc = computed(() => profile.picture?.trim() || '')

const commandPaletteOpen = useState<boolean>('command-palette-open')

const initials = computed(() =>
  (profile.name || 'MW')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join(''),
)

const isScrolled = ref(false)

function onScroll() {
  isScrolled.value = window.scrollY > 20
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})

function isActive(to: string) {
  const target = localePath(to)
  if (to === '/')
    return route.path === target
  if (to === '/experience') {
    const worksTarget = localePath('/works')
    const writingTarget = localePath('/writing')
    return (
      route.path === target
      || route.path.startsWith(`${target}/`)
      || route.path === worksTarget
      || route.path.startsWith(`${worksTarget}/`)
      || route.path === writingTarget
      || route.path.startsWith(`${writingTarget}/`)
    )
  }
  return route.path === target || route.path.startsWith(`${target}/`)
}
</script>

<template>
  <div class="my-2 flex w-max max-w-full items-center justify-center px-2 pb-[env(safe-area-inset-bottom)] sm:px-3 sm:pb-0">
    <header
      class="nav-shell group/nav relative flex max-w-full items-center rounded-full border transition-[background-color,border-color,box-shadow] duration-300 motion-reduce:transition-none"
      :class="isScrolled
        ? 'border-accented/90 bg-default/90 shadow-xl shadow-black/25 backdrop-blur-xl'
        : 'border-default/80 bg-default/75 shadow-lg shadow-black/15 backdrop-blur-xl'"
    >
      <!-- Ambient glass & spotlight glow clipped cleanly inside the pill -->
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
      >
        <div class="absolute inset-0 rounded-full ring-1 ring-inset ring-white/10" />
        <div
          class="absolute bottom-0 left-1/2 h-1/2 w-4/5 origin-bottom -translate-x-1/2 rounded-full bg-[var(--theme-spotlight-glow)] opacity-45 blur-md transition-[opacity,transform] duration-500 motion-reduce:transition-none group-hover/nav:opacity-75"
        />
      </div>

      <nav
        aria-label="Primary"
        class="relative z-10 flex h-12 max-w-full items-center justify-center gap-0.5 px-1.5 py-1 transition-[height,padding,gap] duration-300 ease-out motion-reduce:transition-none sm:h-11 sm:gap-1 sm:px-2"
      >
        <!-- Always-visible profile avatar anchor -->
        <NuxtLink
          :to="localePath('/about')"
          aria-label="View profile"
          :title="profile.name"
          data-testid="navbar-avatar"
          class="nav-avatar group relative mr-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border-2 transition-[border-color,box-shadow] duration-300 motion-reduce:transition-none focus-inset-ring sm:mr-1 sm:size-8"
          :class="isActive('/about')
            ? 'nav-avatar-active border-primary/80'
            : 'border-default/90 hover:border-primary/70'"
        >
          <span class="flex size-full items-center justify-center overflow-hidden rounded-full">
            <ZoomableImage
              v-if="rawPictureSrc"
              :src="rawPictureSrc"
              :alt="profile.name"
              :thumb-width="192"
              :quality="75"
              :zoomable="false"
              img-class="size-full object-cover object-top"
            />
            <span
              v-else
              role="img"
              :aria-label="profile.name"
              class="flex size-full items-center justify-center bg-elevated font-newsreader text-xs italic tracking-tight text-highlighted"
            >
              {{ initials }}
            </span>
          </span>
          <span
            v-if="globalConfig?.available"
            aria-hidden="true"
            class="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-default bg-success"
          />
        </NuxtLink>

        <span
          aria-hidden="true"
          class="mx-0.5 h-5 w-px shrink-0 bg-default/80 sm:mx-1"
        />

        <NuxtLink
          v-for="item in navigation"
          :id="item.key"
          :key="item.key"
          :aria-label="t(`navigation.${item.key}`)"
          :title="t(`navigation.${item.key}`)"
          :aria-current="isActive(item.to) ? 'page' : undefined"
          :class="[
            isActive(item.to)
              ? 'nav-item-active z-10 text-highlighted motion-safe:scale-[1.07]'
              : 'border-transparent text-muted hover:border-default/80 hover:bg-elevated/70 hover:text-highlighted',
          ]"
          :to="localePath(item.to)"
          class="relative flex items-center gap-1.5 rounded-full border px-2 py-1.5 focus-inset-ring transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out motion-reduce:transition-none sm:px-3"
        >
          <UIcon
            :name="item.icon"
            class="size-4 shrink-0 transition-[color,filter] duration-200 motion-reduce:transition-none sm:size-4"
            :class="isActive(item.to) ? 'nav-icon-active text-primary' : undefined"
            aria-hidden="true"
          />
          <span class="hidden text-xs font-medium lg:inline">
            {{ t(`navigation.${item.key}`) }}
          </span>
          <span
            v-if="isActive(item.to)"
            aria-hidden="true"
            class="nav-active-indicator pointer-events-none absolute -bottom-[1px] left-1/2 h-[2px] w-3/5 -translate-x-1/2 rounded-full bg-primary"
          />
        </NuxtLink>
      </nav>

      <UButton
        data-testid="navbar-command-palette"
        type="button"
        color="neutral"
        variant="subtle"
        size="sm"
        square
        icon="lucide:search"
        :aria-label="t('global.command')"
        :title="t('global.command')"
        class="backdrop-blur-xl transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none"
        @click="commandPaletteOpen = true"
      />
    </header>
  </div>
</template>

<style scoped>
.nav-item-active {
  border-color: color-mix(in srgb, var(--ui-primary) 55%, transparent);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--ui-primary) 22%, var(--ui-bg-elevated)),
    color-mix(in srgb, var(--ui-primary) 10%, var(--ui-bg-elevated))
  );
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--ui-primary) 35%, transparent),
    0 0 16px -2px color-mix(in srgb, var(--ui-primary) 60%, transparent),
    0 0 28px -6px color-mix(in srgb, var(--ui-primary) 35%, transparent),
    inset 0 1px 0 0 color-mix(in srgb, white 22%, transparent);
}

.nav-icon-active {
  filter: drop-shadow(0 0 6px color-mix(in srgb, var(--ui-primary) 75%, transparent));
}

.nav-active-indicator {
  box-shadow: 0 0 8px 1px color-mix(in srgb, var(--ui-primary) 80%, transparent);
}

.nav-avatar:hover,
.nav-avatar-active {
  box-shadow:
    0 0 12px -1px color-mix(in srgb, var(--ui-primary) 50%, transparent),
    0 0 0 1px color-mix(in srgb, var(--ui-primary) 30%, transparent);
}
</style>
