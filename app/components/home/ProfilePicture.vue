<script setup lang="ts">
const { profile } = useAppConfig()

const rawPictureSrc = computed(() => profile.picture?.trim() || '')

const initials = computed(() =>
  (profile.name || 'MW')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join(''),
)
</script>

<template>
  <div class="z-10 flex items-center justify-center">
    <SpotlightButton
      as="div"
      rounded
    >
      <div
        class="font-newsreader relative flex items-center justify-center gap-2 transition-all duration-200"
      >
        <ZoomableImage
          v-if="rawPictureSrc"
          :src="rawPictureSrc"
          :alt="`${profile.name} Profile Picture`"
          :thumb-width="192"
          :quality="75"
          loading="eager"
          fetchpriority="high"
          zoomable
          :show-zoom-icon="false"
          wrapper-class="rounded-full"
          img-class="size-24 rounded-full border-2 border-default object-cover object-top"
        />
        <span
          v-else
          role="img"
          :aria-label="profile.name"
          class="flex size-24 items-center justify-center rounded-full border border-default bg-elevated font-newsreader text-3xl italic tracking-tight text-highlighted shadow-inner"
        >
          {{ initials }}
        </span>
      </div>
    </SpotlightButton>
  </div>
</template>
