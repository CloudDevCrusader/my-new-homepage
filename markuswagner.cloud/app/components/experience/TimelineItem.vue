<script setup lang="ts">
const props = defineProps<{
  role: ImportedPage
  compact?: boolean
}>()

// D-07: only render logos served from the local /notion/ asset pipeline.
const logo = computed<string | undefined>(() => {
  const src = props.role.logo
  return typeof src === 'string' && src.startsWith('/notion/') ? src : undefined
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
    <PrimeCard class="portfolio-card portfolio-card--timeline">
      <template #content>
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div
            v-if="logo"
            class="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-white/5 p-2"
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
                  class="font-mono text-xs uppercase tracking-wider text-neutral-400"
                >
                  {{ range }}
                </p>
                <PrimeTag
                  v-if="kindLabel"
                  :value="kindLabel"
                  severity="secondary"
                  rounded
                  class="portfolio-tag portfolio-tag--meta"
                />
              </div>
              <h3 class="font-newsreader text-2xl italic text-white-shadow text-white/90">
                {{ role.position ?? role.title }}
              </h3>
              <p
                v-if="role.company"
                class="text-sm text-neutral-400"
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
      </template>
    </PrimeCard>
  </article>
</template>
