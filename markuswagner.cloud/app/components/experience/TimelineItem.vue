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
  <article class="flex flex-col gap-4 rounded-xl border border-white/10 bg-zinc-900/60 p-5 shadow-2xl shadow-zinc-950/40 backdrop-blur-sm sm:flex-row sm:items-start">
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

    <div class="flex min-w-0 flex-col gap-3">
      <header class="flex flex-col gap-1">
        <div class="flex flex-wrap items-center gap-2">
          <p
            v-if="range"
            class="font-mono text-xs uppercase tracking-wider text-neutral-400"
          >
            {{ range }}
          </p>
          <span
            v-if="kindLabel"
            class="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[0.65rem] uppercase tracking-wider text-neutral-300"
          >
            {{ kindLabel }}
          </span>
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
        class="text-sm leading-relaxed text-neutral-300 [&_a]:break-words [&_a]:text-white/80 [&_a]:underline [&_h2]:mt-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-white/85 [&_h3]:mt-3 [&_h3]:font-semibold [&_h3]:text-white/85 [&_img]:my-3 [&_img]:max-h-80 [&_img]:w-auto [&_img]:max-w-full [&_img]:rounded-lg [&_img]:border [&_img]:border-white/10 [&_img]:object-contain [&_li]:ml-4 [&_li]:list-disc [&_p]:mt-1 [&_strong]:text-white/90 [&_ul]:mt-1"
      >
        <ContentRenderer :value="role" />
      </div>
    </div>
  </article>
</template>
