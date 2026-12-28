<script setup lang="ts">
const props = withDefaults(defineProps<{
  // Used by the home teaser to show only the most recent roles.
  limit?: number
  // Renders scannable header-only role cards (used on home so it does not duplicate /experience verbatim).
  compact?: boolean
  // Set to false when the timeline is nested inside another reveal (the home
  // teaser) so the section-level policy never nests two reveals.
  reveal?: boolean
}>(), {
  reveal: true,
})

const { locale, t } = useI18n()
const routeLoading = useState<boolean>('route-loading', () => false)
const hydrated = ref(false)

onMounted(() => {
  hydrated.value = true
})

const { data: roles, status } = await useAsyncData(
  `experience-timeline-${locale.value}-${props.limit ?? 'all'}`,
  async () => {
    const rows = await queryImportedList('experience', locale.value)
    return typeof props.limit === 'number' ? rows.slice(0, props.limit) : rows
  },
)

const showSkeleton = computed(() => status.value === 'pending' || (hydrated.value && routeLoading.value))
</script>

<template>
  <div class="w-full">
    <div
      v-if="showSkeleton"
      data-testid="section-skeleton-timeline"
      aria-busy="true"
      class="print:hidden"
    >
      <span
        role="status"
        aria-live="polite"
        class="sr-only"
      >{{ t('global.section_loading') }}</span>
      <ul class="relative ml-1.5 flex flex-col gap-6 border-l border-default pl-6">
        <li
          v-for="idx in 3"
          :key="idx"
          class="relative"
        >
          <USkeleton
            as="span"
            role="presentation"
            aria-hidden="true"
            class="block absolute -left-[1.875rem] top-6 size-3 -translate-y-1/2 animate-pulse rounded-full bg-accented motion-reduce:animate-none print:hidden"
          />
          <USkeleton
            as="span"
            role="presentation"
            aria-hidden="true"
            class="block w-full animate-pulse rounded-xl bg-accented motion-reduce:animate-none print:hidden"
            :class="props.compact ? 'h-16' : 'h-32'"
          />
        </li>
      </ul>
    </div>

    <ol
      v-if="roles?.length"
      v-show="!showSkeleton"
      class="relative ml-1.5 flex flex-col gap-6 border-l border-default pl-6"
    >
      <li
        v-for="(role, index) in roles"
        :key="role.path"
        :data-aos="props.reveal ? 'fade-up' : undefined"
        :data-aos-id="props.reveal ? `timeline-item-${index}` : undefined"
        class="group/item relative"
      >
        <span
          class="absolute -left-[1.875rem] top-6 size-3 -translate-y-1/2 rounded-full border border-primary/60 bg-default shadow-[0_0_12px_var(--ui-primary)] transition-[transform,background-color] duration-200 motion-reduce:transition-none motion-safe:group-hover/item:scale-125 group-hover/item:bg-primary"
          aria-hidden="true"
        />
        <ExperienceTimelineItem
          :role="role"
          :compact="compact"
        />
      </li>
    </ol>
    <UEmpty
      v-else-if="!showSkeleton"
      icon="lucide:briefcase"
      :title="t('global.experience_empty')"
      :description="t('global.entries_empty_body')"
    />
  </div>
</template>
