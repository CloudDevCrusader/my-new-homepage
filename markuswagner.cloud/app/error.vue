<script setup lang="ts">
defineProps({
  error: {
    type: Object,
    required: true,
  },
})

const route = useRoute()

const homePath = computed(() => (route.path === '/de' || route.path.startsWith('/de/') ? '/de' : '/en'))

function handleError() {
  clearError({ redirect: homePath.value })
}

function goBack() {
  clearError()
  useRouter().back()
}
</script>

<template>
  <main class="grid min-h-screen place-items-center bg-black px-6 py-24 sm:py-32 lg:px-8">
    <div class="max-w-md text-center">
      <p class="text-sm font-semibold tracking-wider text-emerald-400">
        {{ error.statusCode }}
      </p>
      <h1 class="mt-4 font-newsreader text-4xl italic tracking-tight text-white sm:text-5xl">
        {{ error.message }}
      </h1>
      <p class="mt-6 text-sm leading-relaxed text-neutral-400">
        Sorry, we couldn’t find the page you’re looking for.
      </p>
      <div class="mt-10 flex flex-wrap items-center justify-center gap-4">
        <NuxtLink
          :to="homePath"
          class="cursor-pointer rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-black shadow-sm transition-colors hover:bg-neutral-200"
          @click.prevent="handleError"
        >
          Go back home
        </NuxtLink>
        <button
          type="button"
          class="cursor-pointer rounded-md border border-white/15 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-zinc-800"
          @click="goBack"
        >
          Go back
        </button>
      </div>
    </div>
  </main>
</template>
