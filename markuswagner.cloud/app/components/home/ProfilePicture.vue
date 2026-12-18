<script setup lang="ts">
const { profile } = useAppConfig()

const picture = computed(() => profile.picture?.trim() || '')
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
    <SpotlightButton rounded>
      <div
        class="font-newsreader relative flex items-center justify-center gap-2 transition-all duration-200"
      >
        <ProseImg
          v-if="picture"
          width="96"
          :src="picture"
          class="size-24 rounded-full border-2 border-neutral-800/30 object-cover"
          :alt="`${profile.name} Profile Picture`"
          :aria-label="`${profile.name} Profile Picture`"
        />
        <span
          v-else
          role="img"
          :aria-label="profile.name"
          class="flex size-24 items-center justify-center rounded-full border border-white/15 bg-zinc-900/90 font-newsreader text-3xl italic tracking-tight text-white/90 shadow-inner"
        >
          {{ initials }}
        </span>
      </div>
    </SpotlightButton>
  </div>
</template>
