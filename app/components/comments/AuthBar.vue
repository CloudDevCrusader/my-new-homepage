<script setup lang="ts">
const { t } = useI18n()
const { authEnabled, user, isAuthenticated, loginUrl, logout } = useAuth()

const signInUrl = computed(() => loginUrl())

const avatarUrl = computed(() => {
  const picture = user.value?.picture
  return typeof picture === 'string' && picture.startsWith('https://') ? picture : null
})

const initials = computed(() => {
  const name = user.value?.name?.trim() ?? ''
  if (!name)
    return '?'
  const parts = name.split(/\s+/).slice(0, 2).map(part => part.charAt(0).toUpperCase())
  return parts.join('') || '?'
})
</script>

<template>
  <div
    v-if="authEnabled"
    class="flex flex-wrap items-center justify-between gap-3 print:hidden"
    data-testid="comments-auth-bar"
  >
    <div
      v-if="!isAuthenticated"
      class="flex flex-wrap items-center gap-3"
    >
      <p class="text-sm text-toned">
        {{ t('comments.auth.prompt') }}
      </p>
      <UButton
        v-if="signInUrl"
        :to="signInUrl"
        :label="t('comments.auth.sign_in')"
        icon="lucide:log-in"
        external
        color="primary"
        variant="subtle"
        size="sm"
      />
    </div>
    <div
      v-else
      class="flex flex-wrap items-center gap-3"
    >
      <UAvatar
        :src="avatarUrl ?? undefined"
        :text="initials"
        :alt="user?.name ?? ''"
        size="sm"
      />
      <span class="text-sm text-toned">
        {{ t('comments.auth.signed_in_as', { name: user?.name ?? '' }) }}
      </span>
      <UButton
        :label="t('comments.auth.sign_out')"
        icon="lucide:log-out"
        color="neutral"
        variant="ghost"
        size="sm"
        @click="logout()"
      />
    </div>
  </div>
</template>
