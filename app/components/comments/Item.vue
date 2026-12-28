<script setup lang="ts">
import type { CommentRecord } from '~~/schemas/comment'

const props = defineProps<{
  comment: CommentRecord
}>()

const { locale } = useI18n()

// XSS safety (T-12-14): displayName and body are rendered STRICTLY via Vue
// mustache interpolation below — never raw HTML injection or Markdown parsing.
const formattedDate = computed(() => {
  const date = new Date(props.comment.createdAt)
  if (Number.isNaN(date.getTime()))
    return props.comment.createdAt
  return new Intl.DateTimeFormat(locale.value === 'de' ? 'de-DE' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
})

// Avatars are only rendered for sanitized https:// URLs; anything else falls
// back to initials.
const avatarUrl = computed(() => {
  const picture = props.comment.picture
  return typeof picture === 'string' && picture.startsWith('https://') ? picture : null
})

const initials = computed(() => {
  const name = props.comment.displayName.trim()
  if (!name)
    return '?'
  const parts = name.split(/\s+/).slice(0, 2).map(part => part.charAt(0).toUpperCase())
  return parts.join('') || '?'
})
</script>

<template>
  <li
    class="flex flex-col gap-2 rounded-xl border border-default p-4"
    data-testid="comment-item"
  >
    <div class="flex items-center gap-3">
      <UAvatar
        :src="avatarUrl ?? undefined"
        :text="initials"
        :alt="comment.displayName"
        size="sm"
      />
      <div class="flex flex-wrap items-baseline gap-x-2">
        <span class="text-sm font-medium text-highlighted">{{ comment.displayName }}</span>
        <time
          :datetime="comment.createdAt"
          class="font-mono text-xs text-muted"
        >{{ formattedDate }}</time>
      </div>
    </div>
    <p class="whitespace-pre-wrap break-words text-sm leading-relaxed text-toned">
      {{ comment.body }}
    </p>
  </li>
</template>
