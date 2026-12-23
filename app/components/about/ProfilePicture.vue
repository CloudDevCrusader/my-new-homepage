<script setup lang="ts">
const { profile } = useAppConfig()

const rawPictureSrc = computed(() => profile.picture?.trim() || '')
</script>

<template>
  <div
    v-if="rawPictureSrc"
    class="flex justify-center"
  >
    <SpotlightCard
      mode="after"
      from="var(--theme-spotlight)"
      :size="400"
      class="group w-64 rounded-2xl border border-default bg-elevated p-2 pb-4 shadow-sm transition-shadow duration-300 motion-reduce:transition-none hover:shadow-lg after:pointer-events-none"
    >
      <div class="relative overflow-hidden rounded-xl">
        <ZoomableImage
          :src="rawPictureSrc"
          alt=""
          :thumb-width="64"
          :quality="40"
          :zoomable="false"
          aria-hidden
          img-class="pointer-events-none hidden sm:block absolute inset-0 size-64 scale-110 rounded-xl object-cover object-top blur-xl grayscale saturate-200 transition-[filter] duration-300 motion-reduce:transition-none group-hover:blur-2xl group-hover:grayscale-0"
        />
        <ZoomableImage
          :src="rawPictureSrc"
          :alt="profile.name"
          :thumb-width="512"
          :quality="75"
          zoomable
          wrapper-class="relative overflow-hidden rounded-xl"
          img-class="relative size-64 rounded-xl object-cover object-top transition-[filter,transform] duration-300 motion-reduce:transition-none sm:grayscale sm:group-hover:grayscale-0 motion-safe:group-hover/zoom:scale-[1.03]"
        />
      </div>
    </SpotlightCard>
  </div>
</template>
