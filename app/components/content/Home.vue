<script setup lang="ts">
const flags = await useFeatureFlags()
</script>

<template>
  <section class="relative overflow-x-clip pt-12">
    <!-- grid -->
    <div class="pointer-events-none absolute inset-0 bg-center bg-grid-white/10 bg-grid-16 [mask-image:radial-gradient(white,transparent_85%)]" />

    <div class="relative mx-auto flex max-w-7xl flex-col justify-center gap-4 px-4 py-8 sm:px-6 lg:px-8 lg:py-16">
      <!-- spotlight -->
      <div
        class="absolute -top-8 left-1/2 size-72 -translate-x-1/2 rounded-full bg-[var(--theme-spotlight)] blur-[120px] lg:-top-8 lg:size-[32rem] lg:blur-[200px]"
      />

      <!-- profile picture -->
      <HomeProfilePicture />

      <div class="z-20 flex flex-col items-center justify-center">
        <!-- hero: intro + allowlisted contact (toggled by `new-hero` flag) -->
        <HomeIntro v-if="flags['new-hero']" />

        <div class="mt-12 flex w-full max-w-3xl flex-col gap-10 lg:mt-16">
          <!-- skills -->
          <HomeSkills />

          <Divider />

          <!-- experience teaser -->
          <HomeExperienceTeaser />

          <Divider />

          <!-- featured projects -->
          <HomeProjects />
        </div>
      </div>
    </div>
  </section>
</template>
