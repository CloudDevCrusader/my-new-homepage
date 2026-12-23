<script setup lang="ts">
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
const { profile } = useAppConfig()

const rawPictureSrc = computed(() => profile.picture?.trim() || '')

const initials = computed(() =>
  (profile.name || 'MW')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join(''),
)

// Avatar is hidden on root pages (/en, /de, /) and only appears once scrolled.
const isRoot = computed(() => ['/', '/en', '/de'].includes(route.path))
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

const showAvatar = computed(() => !isRoot.value && isScrolled.value)

function isActive(to: string) {
  const target = localePath(to)
  if (to === '/')
    return route.path === target
  return route.path === target || route.path.startsWith(`${target}/`)
}
</script>

<template>
  <div class="my-2 flex w-max max-w-[100vw] items-center justify-center px-3">
    <header
      class="max-w-full rounded-full transition-all duration-300"
      :class="isScrolled ? 'bg-default/80 backdrop-blur-md border border-default shadow-lg' : 'border-transparent'"
    >
      <SpotlightButton
        as="div"
        rounded
        transparent
        :animate="false"
        class="border border-default"
      >
        <nav
          aria-label="Primary"
          class="z-10 flex h-[48px] max-w-full items-center justify-center gap-0.5 p-1 transition-[height,padding,gap] duration-300 ease-in-out sm:h-[44px] sm:gap-1.5"
        >
          <NuxtLink
            v-for="item in navigation"
            :id="item.key"
            :key="item.key"
            :aria-label="t(`navigation.${item.key}`)"
            :title="t(`navigation.${item.key}`)"
            :aria-current="isActive(item.to) ? 'page' : undefined"
            :class="[
              isActive(item.to)
                ? 'border-default bg-elevated text-highlighted shadow-sm'
                : 'text-muted hover:text-highlighted',
            ]"
            :to="localePath(item.to)"
            class="flex items-center gap-1.5 rounded-full border border-transparent px-2 py-1.5 focus-inset-ring transition-[background-color,border-color,color] duration-200 ease-in-out hover:border-default hover:bg-elevated/60 sm:px-3.5"
          >
            <UIcon
              :name="item.icon"
              class="size-5 shrink-0 sm:size-4"
              aria-hidden="true"
            />
            <span class="hidden text-xs font-medium lg:inline">
              {{ t(`navigation.${item.key}`) }}
            </span>
          </NuxtLink>

          <!-- Avatar: circular, non-root pages only, appears on scroll, floats -->
          <div
            v-if="showAvatar"
            class="ml-2 flex shrink-0"
          >
            <NuxtLink
              :to="localePath('/about')"
              aria-label="View profile"
              class="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-default overflow-hidden transition-all duration-300 group hover:scale-110 hover:shadow-lg hover:shadow-primary/20 animate-float"
            >
              <ZoomableImage
                v-if="rawPictureSrc"
                :src="rawPictureSrc"
                :alt="`${profile.name} Profile Picture`"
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
            </NuxtLink>
          </div>
        </nav>
      </SpotlightButton>
    </header>
  </div>
</template>

<style scoped>
.animate-float {
  animation: float 4s ease-in-out infinite;
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
}
</style>
