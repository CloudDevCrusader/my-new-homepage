<script setup lang="ts">
const { profile } = useAppConfig()
const withBase = useAssetPath()

const pictureSrc = computed(() => {
  const raw = profile.picture?.trim() || ''
  return raw ? withBase(raw) : ''
})
</script>

<template>
  <div
    v-if="pictureSrc"
    class="flex justify-center"
  >
    <SpotlightCard
      mode="after"
      from="rgba(255,255,255,0.1)"
      :size="400"
      class="group w-64 rounded-2xl border border-default bg-elevated p-2 pb-4"
    >
      <div class="relative">
        <img
          width="256"
          height="256"
          decoding="async"
          :src="pictureSrc"
          class="hidden sm:block absolute inset-0 size-64 scale-110 rounded-xl object-cover object-top blur-xl grayscale saturate-200 transition-all duration-300 group-hover:blur-[32px] group-hover:grayscale-0"
          alt=""
          aria-hidden="true"
        >
        <img
          width="256"
          height="256"
          decoding="async"
          :src="pictureSrc"
          class="relative size-64 rounded-xl object-cover object-top transition-all duration-300 sm:grayscale sm:group-hover:grayscale-0"
          :alt="`${profile.name} Profile Picture`"
        >
      </div>
    </SpotlightCard>
  </div>
</template>
