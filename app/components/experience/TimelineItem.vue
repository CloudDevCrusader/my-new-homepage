<script setup lang="ts">
const props = defineProps<{
  role: ImportedPage
  compact?: boolean
}>()

// Logos drawn in pure white on transparent backgrounds require a dark badge plate
// even in light themes (e.g. Catppuccin Latte); dark/white-backed logos sit on a clean
// white plate so every logo remains crisp across all dark and light themes.
const DARK_BADGE_LOGOS = new Set([
  '/notion/white-1024x258.png',
])

// D-07: only render logos served from the local /notion/ asset pipeline.
const logo = computed<string | undefined>(() => {
  const src = props.role.logo
  return typeof src === 'string' && src.startsWith('/notion/') ? src : undefined
})

const isDarkBadgeLogo = computed<boolean>(() =>
  typeof props.role.logo === 'string' && DARK_BADGE_LOGOS.has(props.role.logo),
)

// Open-ended roles (no `to`) render only their start date — no placeholder text.
const range = computed<string>(() => {
  const from = props.role.from ?? ''
  const to = props.role.to ?? ''
  if (from && to)
    return `${from} – ${to}`
  return from || to
})

const { t } = useI18n()

const slug = computed(() => props.role.path.split('/').filter(Boolean).pop() ?? '')

const kindLabel = computed<string>(() => {
  const kind = props.role.kind
  if (!kind)
    return ''
  if (kind === 'part-time')
    return t('global.part_time')
  if (kind === 'freelance')
    return t('global.freelance')
  return kind.charAt(0).toUpperCase() + kind.slice(1)
})
</script>

<template>
  <article
    :id="!compact && slug ? slug : undefined"
    class="scroll-mt-24"
  >
    <UCard
      variant="subtle"
      class="transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none hover:bg-elevated hover:shadow-md hover:shadow-primary/5"
    >
      <div class="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div
          v-if="logo"
          data-testid="experience-logo-badge"
          :data-badge-tone="isDarkBadgeLogo ? 'dark' : 'light'"
          :class="[
            'flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border p-2 sm:h-16',
            isDarkBadgeLogo
              ? 'border-white/15 bg-[#181825]'
              : 'border-black/10 bg-white dark:border-white/15',
          ]"
        >
          <ZoomableImage
            :src="logo"
            :alt="role.company ?? role.title"
            :thumb-width="192"
            :quality="80"
            loading="eager"
            :zoomable="false"
            img-class="max-h-full max-w-full object-contain"
          />
        </div>

        <div class="flex min-w-0 flex-1 flex-col gap-3">
          <header class="flex flex-col gap-1">
            <div class="flex flex-wrap items-center gap-2">
              <p
                v-if="range"
                class="font-mono text-xs uppercase tracking-wider text-muted"
              >
                {{ range }}
              </p>
              <UBadge
                v-if="kindLabel"
                :label="kindLabel"
                color="primary"
                variant="subtle"
                size="sm"
              />
            </div>
            <h3 class="font-newsreader text-2xl italic text-white-shadow text-highlighted">
              {{ role.position ?? role.title }}
            </h3>
            <p
              v-if="role.company"
              class="text-sm text-muted"
            >
              {{ role.company }}
            </p>
          </header>

          <div
            v-if="!compact"
            class="portfolio-prose portfolio-prose--compact"
          >
            <ContentRenderer :value="role" />
          </div>
        </div>
      </div>
    </UCard>
  </article>
</template>
