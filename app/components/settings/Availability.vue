<script setup lang="ts">
const appConfig = useAppConfig().global

const currentAvailability = computed(() => {
  return [
    {
      status: 'available',
      message: 'Available for hire',
      color: 'bg-success/80',
      bgColor: 'bg-success',
      textColor: 'text-success',
    },
    {
      status: 'unavailable',
      message: 'Not available for hire',
      color: 'bg-error/80',
      bgColor: 'bg-error',
      textColor: 'text-error',
    },
  ][appConfig.available ? 0 : 1]
})

defineProps({
  background: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <div
    class="flex items-center rounded-full transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none"
    :class="{ 'border border-default bg-elevated/80 px-5 py-2 shadow-sm backdrop-blur-3xl hover:border-accented': background }"
  >
    <span class="relative flex size-3">
      <span
        data-testid="availability-ping"
        class="absolute inline-flex size-full motion-safe:animate-ping motion-reduce:animate-none rounded-full opacity-75"
        :class="currentAvailability!.color"
        aria-hidden="true"
      />
      <span
        class="relative inline-flex size-3 scale-90 rounded-full"
        :class="currentAvailability!.bgColor"
        aria-hidden="true"
      />
    </span>
    <span
      class="ml-2 text-sm font-medium"
      :class="currentAvailability!.textColor"
    >
      {{ $t("global." + currentAvailability!.status) }}
    </span>
  </div>
</template>
