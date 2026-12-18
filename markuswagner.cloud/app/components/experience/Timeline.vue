<script setup lang="ts">
const props = defineProps<{
  // Used by the home teaser to show only the most recent roles.
  limit?: number
  // Renders scannable header-only role cards (used on home so it does not duplicate /experience verbatim).
  compact?: boolean
  // Set to false when the timeline is nested inside another reveal (the home
  // teaser) so the section-level policy never nests two reveals.
  reveal?: boolean
}>()

const { locale } = useI18n()

const { data: roles } = await useAsyncData(
  `experience-timeline-${locale.value}-${props.limit ?? 'all'}`,
  async () => {
    const rows = await queryImportedList('experience', locale.value)
    return typeof props.limit === 'number' ? rows.slice(0, props.limit) : rows
  },
)
</script>

<template>
  <template v-if="props.reveal === false">
    <ol
      v-if="roles?.length"
      class="relative ml-1.5 flex flex-col gap-6 border-l border-white/10 pl-6"
    >
      <li
        v-for="role in roles"
        :key="role.path"
        class="relative"
      >
        <span
          class="absolute -left-[1.875rem] top-6 size-3 -translate-y-1/2 rounded-full border border-white/20 bg-zinc-950 shadow-[0_0_12px_rgba(255,255,255,0.35)]"
          aria-hidden="true"
        />
        <ExperienceTimelineItem
          :role="role"
          :compact="compact"
        />
      </li>
    </ol>
    <p
      v-else
      class="text-sm text-neutral-400"
    >
      No experience entries available yet.
    </p>
  </template>
  <template v-else>
    <ol
      v-if="roles?.length"
      data-aos="fade-up"
      data-aos-id="timeline"
      class="relative ml-1.5 flex flex-col gap-6 border-l border-white/10 pl-6"
    >
      <li
        v-for="role in roles"
        :key="role.path"
        class="relative"
      >
        <span
          class="absolute -left-[1.875rem] top-6 size-3 -translate-y-1/2 rounded-full border border-white/20 bg-zinc-950 shadow-[0_0_12px_rgba(255,255,255,0.35)]"
          aria-hidden="true"
        />
        <ExperienceTimelineItem
          :role="role"
          :compact="compact"
        />
      </li>
    </ol>
    <p
      v-else
      class="text-sm text-neutral-400"
    >
      No experience entries available yet.
    </p>
  </template>
</template>
