<script setup lang="ts">
import type { FormSubmitEvent } from '#ui/types'
import type { CommentErrorCode } from '~/composables/useComments'
import { COMMENT_BODY_MAX, createCommentSchema, type CommentRequest } from '~~/schemas/comment'

const props = defineProps<{
  postSlug: string
  submitting: boolean
  errorCode: CommentErrorCode | null
  retryAfterSeconds: number | null
  submit: (body: string, honeypot: string, startedAt: number) => Promise<boolean>
}>()

const { t } = useI18n()
const toast = useToast()

const state = reactive<CommentRequest>({
  postSlug: props.postSlug,
  body: '',
  honeypot: '',
  startedAt: Date.now(),
})

const schema = computed(() => createCommentSchema({
  body: t('comments.errors.validation_body'),
}))

watch(() => props.postSlug, (value) => {
  state.postSlug = value
})

onMounted(() => {
  // Minimum human fill time is measured from mount; reset after each success.
  state.startedAt = Date.now()
})

const errorMessage = computed(() => {
  const code = props.errorCode
  if (!code)
    return null
  switch (code) {
    case 'unauthorized':
      return t('comments.errors.unauthorized')
    case 'rate_limited':
      return t('comments.errors.rate_limited', { seconds: props.retryAfterSeconds?.toString() ?? '' })
    case 'moderation_profanity':
      return t('comments.errors.moderation_profanity')
    case 'moderation_links':
      return t('comments.errors.moderation_links')
    case 'moderation_scheme':
      return t('comments.errors.moderation_scheme')
    case 'too_fast':
      return t('comments.errors.too_fast')
    case 'service_unavailable':
      return t('comments.errors.service_unavailable')
    case 'network':
      return t('comments.errors.network')
    default:
      return t('comments.errors.generic')
  }
})

async function onSubmit(event: FormSubmitEvent<CommentRequest>) {
  const success = await props.submit(event.data.body, event.data.honeypot, event.data.startedAt)
  if (!success)
    return
  state.body = ''
  state.honeypot = ''
  state.startedAt = Date.now()
  toast.add({ title: t('comments.form.success'), color: 'success' })
}
</script>

<template>
  <div
    class="flex flex-col gap-4 print:hidden"
    data-testid="comments-form"
  >
    <UAlert
      v-if="errorMessage"
      role="alert"
      color="error"
      variant="subtle"
      icon="lucide:alert-circle"
      :description="errorMessage"
    />

    <UCard variant="subtle">
      <UForm
        :state
        :schema
        class="flex w-full flex-col gap-4"
        @submit="onSubmit"
      >
        <UFormField
          :label="t('comments.form.body_label')"
          name="body"
          required
        >
          <UTextarea
            v-model="state.body"
            autoresize
            class="w-full"
            :rows="4"
            :maxlength="COMMENT_BODY_MAX"
            :placeholder="t('comments.form.body_placeholder')"
          />
        </UFormField>

        <p
          class="text-right text-xs text-muted"
          data-testid="comments-char-count"
        >
          {{ t('comments.form.char_count', { count: state.body.length, max: COMMENT_BODY_MAX }) }}
        </p>

        <!-- Honeypot: invisible to humans, irresistible to naive bots. The
             server silently drops submissions that fill it (202). -->
        <input
          v-model="state.honeypot"
          name="website"
          type="text"
          tabindex="-1"
          autocomplete="off"
          aria-hidden="true"
          class="sr-only"
        >

        <div class="flex justify-center pt-1">
          <UButton
            type="submit"
            color="primary"
            block
            :loading="submitting"
            :disabled="submitting"
            :label="submitting ? t('comments.form.submitting') : t('comments.form.submit')"
            trailing-icon="lucide:send"
          />
        </div>
      </UForm>
    </UCard>
  </div>
</template>
