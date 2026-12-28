<script setup lang="ts">
const { locale, t } = useI18n()
const localePath = useLocalePath()
const routeLoading = useState<boolean>('route-loading', () => false)
const hydrated = ref(false)

onMounted(() => {
  hydrated.value = true
})

const { data: posts, status } = await useAsyncData(`home-posts-${locale.value}`, async () => {
  const rows = await queryPosts(locale.value)
  return rows.slice(0, 3)
})

const showSkeleton = computed(() => status.value === 'pending' || (hydrated.value && routeLoading.value))

function slugOf(path: string) {
  return path.split('/').filter(Boolean).pop() as string
}
</script>

<template>
  <div class="w-full">
    <div
      v-if="showSkeleton"
      data-testid="section-skeleton-home-posts"
      aria-busy="true"
      class="flex w-full flex-col gap-6 print:hidden"
    >
      <span
        role="status"
        aria-live="polite"
        class="sr-only"
      >{{ t('global.section_loading') }}</span>
      <USkeleton
        as="span"
        role="presentation"
        aria-hidden="true"
        class="block h-8 w-56 max-w-full animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
      />
      <div class="flex w-full flex-col gap-2">
        <USkeleton
          v-for="idx in 3"
          :key="idx"
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-10 animate-pulse rounded-lg bg-accented motion-reduce:animate-none print:hidden"
          :class="idx === 3 ? 'w-3/4 max-w-xl' : 'w-full'"
        />
      </div>
    </div>

    <section
      v-show="!showSkeleton"
      data-aos="fade-up"
      data-aos-id="posts"
      class="flex w-full flex-col gap-6"
    >
      <div class="flex flex-col gap-2">
        <h2 class="font-newsreader italic text-white-shadow text-2xl">
          {{ t('posts.home_heading') }}
        </h2>
        <p class="text-sm text-muted">
          {{ t('posts.home_description') }}
        </p>
      </div>

      <ul
        v-if="posts?.length"
        class="flex w-full flex-col gap-2"
      >
        <li
          v-for="post in posts"
          :key="post.path"
          class="min-w-0"
        >
          <NuxtLinkLocale
            :to="`/posts/${slugOf(post.path)}`"
            class="group flex flex-col gap-2 rounded-lg border border-transparent px-4 py-2.5 transition-[background-color,border-color,color] duration-200 motion-reduce:transition-none hover:border-default hover:bg-elevated focus-inset-ring"
          >
            <span class="min-w-0 break-words font-medium text-highlighted transition-colors duration-200 motion-reduce:transition-none group-hover:text-primary">
              {{ post.title }}
            </span>
            <div class="flex flex-wrap items-center gap-2 text-sm text-muted">
              <time
                v-if="post.date"
                :datetime="post.date"
                class="font-mono text-xs uppercase tracking-wider"
              >
                {{ post.date }}
              </time>
              <span v-if="post.tags?.length">
                {{ post.tags.slice(0, 2).join(' · ') }}
              </span>
              <UIcon
                name="lucide:arrow-up-right"
                class="ml-auto size-4 shrink-0 text-primary opacity-0 transition-[opacity,transform] duration-200 motion-reduce:transition-none group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                aria-hidden="true"
              />
            </div>
          </NuxtLinkLocale>
        </li>
      </ul>
      <UEmpty
        v-else
        icon="lucide:folder-open"
        :title="t('posts.empty')"
        :description="t('global.entries_empty_body')"
      />

      <UButton
        :to="localePath('/posts')"
        variant="link"
        color="primary"
        trailing-icon="lucide:arrow-right"
        class="group w-fit px-0 font-newsreader text-base italic"
        :ui="{ trailingIcon: 'transition-transform duration-200 motion-safe:group-hover:translate-x-1 motion-reduce:transition-none' }"
        :label="t('posts.see_all')"
      />
    </section>
  </div>
</template>
