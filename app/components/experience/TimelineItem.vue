<script setup lang="ts">
const props = defineProps<{
  role: ImportedPage
  compact?: boolean
}>()

const withBase = useAssetPath()

// D-07: only render logos served from the local /notion/ asset pipeline.
const logo = computed<string | undefined>(() => {
  const src = props.role.logo
  return typeof src === 'string' && src.startsWith('/notion/') ? withBase(src) : undefined
})

// Open-ended roles (no `to`) render only their start date — no placeholder text.
const range = computed<string>(() => {
  const from = props.role.from ?? ''
  const to = props.role.to ?? ''
  if (from && to)
    return `${from} – ${to}`
  return from || to
})

const kindLabel = computed<string>(() => {
  const kind = props.role.kind
  if (!kind)
    return ''
  return kind === 'part-time' ? 'Part-time' : kind.charAt(0).toUpperCase() + kind.slice(1)
})
</script>

<template>
  <article>
    <UCard variant="subtle">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div
          v-if="logo"
          class="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-default bg-muted p-2"
        >
          <img
            :src="logo"
            :alt="role.company ?? role.title"
            loading="lazy"
            class="max-h-full max-w-full object-contain"
          >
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
