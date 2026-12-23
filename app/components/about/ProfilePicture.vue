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
      from="rgba(255,255,255,0.1)"
      :size="400"
      class="group w-64 rounded-2xl border border-default bg-elevated p-2 pb-4 after:pointer-events-none"
    >
      <div class="relative">
        <ZoomableImage
          :src="rawPictureSrc"
          alt=""
          :thumb-width="64"
          :quality="40"
          :zoomable="false"
          aria-hidden
          img-class="pointer-events-none hidden sm:block absolute inset-0 size-64 scale-110 rounded-xl object-cover object-top blur-xl grayscale saturate-200 transition-all duration-300 group-hover:blur-[32px] group-hover:grayscale-0"
        />
        <ZoomableImage
          :src="rawPictureSrc"
          :alt="`${profile.name} Profile Picture`"
          :thumb-width="512"
          :quality="75"
          zoomable
          wrapper-class="relative rounded-xl"
          img-class="relative size-64 rounded-xl object-cover object-top transition-all duration-300 sm:grayscale sm:group-hover:grayscale-0"
        />
      </div>
    </SpotlightCard>
  </div>
</template>
