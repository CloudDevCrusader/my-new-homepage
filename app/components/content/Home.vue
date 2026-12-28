<script setup lang="ts">
const { profile } = useAppConfig()
const flags = await useFeatureFlags()
</script>

<template>
  <section class="relative overflow-x-clip pt-12">
    <div class="relative mx-auto flex max-w-7xl flex-col justify-center gap-4 px-4 py-8 sm:px-6 lg:px-8 lg:py-16">
      <!-- profile picture -->
      <HomeProfilePicture />

      <div class="z-20 flex flex-col items-center justify-center">
        <!-- hero: intro + allowlisted contact (toggled by `new-hero` flag) -->
        <HomeIntro v-if="flags['new-hero']" />
        <header
          v-else
          class="mt-6 text-center"
        >
          <h1 class="font-newsreader text-3xl italic text-highlighted sm:text-4xl">
            {{ profile.name }}
          </h1>
          <p class="mt-2 text-sm text-muted">
            {{ profile.job }}
          </p>
        </header>

        <div class="mt-12 flex w-full max-w-3xl flex-col gap-10 lg:mt-16">
          <!-- skills -->
          <HomeSkills />

          <USeparator />

          <!-- key clients -->
          <HomeKeyClients />

          <USeparator />

          <!-- experience teaser -->
          <HomeExperienceTeaser />

          <USeparator />

          <!-- featured projects -->
          <HomeProjects />

          <USeparator />

          <!-- latest posts -->
          <HomePosts />

          <USeparator />

          <!-- live sets -->
          <HomeLiveSets />
        </div>
      </div>
    </div>
  </section>
</template>
