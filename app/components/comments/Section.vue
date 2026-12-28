<script setup lang="ts">
const props = defineProps<{
  postSlug: string
}>()

const { t } = useI18n()
const container = ref<HTMLElement | null>(null)

const {
  comments,
  loading,
  submitting,
  streamStatus,
  errorCode,
  retryAfterSeconds,
  commentsEnabled,
  submit,
  attachVisibilityAndViewport,
} = useComments(() => props.postSlug)

// When comments are disabled the section must make ZERO API/auth/SSE calls,
// so useAuth() is only invoked in the enabled branch (auth state is static per
// build, making this conditional deterministic).
const auth = commentsEnabled.value ? useAuth() : null
const isAuthenticated = computed(() => auth?.isAuthenticated.value ?? false)

const streamLabel = computed(() => {
  if (streamStatus.value === 'live')
    return t('comments.stream.live')
  if (streamStatus.value === 'paused')
    return t('comments.stream.paused')
  if (streamStatus.value === 'reconnecting')
    return t('comments.stream.reconnecting')
  return null
})

attachVisibilityAndViewport(container)
</script>

<template>
  <section
    ref="container"
    class="flex flex-col gap-4"
    data-testid="comments-section"
  >
    <UAlert
      v-if="!commentsEnabled"
      data-testid="comments-unavailable"
      color="info"
      variant="subtle"
      icon="lucide:info"
      :title="t('comments.unavailable_title')"
      :description="t('comments.unavailable_description')"
      class="print:hidden"
    />

    <template v-else>
      <header class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="font-newsreader italic text-2xl text-highlighted">
          {{ t('comments.heading') }}
        </h2>
        <div class="flex flex-wrap items-center gap-2">
          <UBadge
            v-if="comments.length"
            :label="t('comments.count', { count: comments.length })"
            color="neutral"
            variant="subtle"
            size="sm"
            data-testid="comments-count"
          />
          <UBadge
            v-if="streamLabel"
            :label="streamLabel"
            :color="streamStatus === 'live' ? 'success' : 'neutral'"
            variant="subtle"
            size="xs"
            class="print:hidden"
            data-testid="comments-stream-status"
          />
        </div>
      </header>

      <!-- Phase 11 skeleton contract: only while an active client-side load()
           fetch is running, so SSR and no-js render zero stuck skeletons. -->
      <div
        v-if="loading"
        data-testid="section-skeleton-comments"
        aria-busy="true"
        class="flex flex-col gap-3 print:hidden"
      >
        <span
          role="status"
          aria-live="polite"
          class="sr-only"
        >{{ t('global.section_loading') }}</span>
        <div
          v-for="idx in 2"
          :key="idx"
          class="flex flex-col gap-2 rounded-xl border border-default p-4"
        >
          <USkeleton
            as="span"
            role="presentation"
            aria-hidden="true"
            class="block h-4 w-1/3 max-w-full animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
          />
          <USkeleton
            as="span"
            role="presentation"
            aria-hidden="true"
            class="block h-4 w-full animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
          />
          <USkeleton
            as="span"
            role="presentation"
            aria-hidden="true"
            class="block h-4 w-3/4 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
          />
        </div>
      </div>

      <CommentsAuthBar />

      <CommentsForm
        v-if="isAuthenticated"
        :post-slug="postSlug"
        :submitting="submitting"
        :error-code="errorCode"
        :retry-after-seconds="retryAfterSeconds"
        :submit="submit"
      />

      <UEmpty
        v-if="!loading && comments.length === 0"
        icon="lucide:message-circle"
        :description="t('comments.empty')"
        data-testid="comments-empty"
      />
      <ol
        v-else-if="comments.length"
        class="flex flex-col gap-4"
        data-testid="comments-list"
      >
        <CommentsItem
          v-for="comment in comments"
          :key="comment.id"
          :comment="comment"
        />
      </ol>
    </template>
  </section>
</template>
