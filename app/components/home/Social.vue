<script setup lang="ts">
import type { Frontmatter } from '~~/schemas/content-frontmatter'

type ContactEntry = NonNullable<Frontmatter['contact']>[number]

const props = defineProps<{
  contacts?: ContactEntry[]
}>()

const iconByType: Record<ContactEntry['type'], string> = {
  email: 'heroicons-envelope',
  linkedin: 'custom:linkedin',
  phone: 'heroicons-phone',
}

// T-04-09: only render the allowlisted link scheme for each contact type.
function safeHref(contact: ContactEntry): string | undefined {
  if (contact.type === 'email' && contact.href.startsWith('mailto:'))
    return contact.href
  if (contact.type === 'phone' && contact.href.startsWith('tel:'))
    return contact.href
  if (contact.type === 'linkedin' && /^https?:\/\//.test(contact.href))
    return contact.href
  return undefined
}

const links = computed(() =>
  (props.contacts ?? []).flatMap((contact) => {
    const href = safeHref(contact)
    return href ? [{ ...contact, href }] : []
  }),
)
</script>

<template>
  <div
    v-if="links.length"
    class="my-7 flex items-center justify-center gap-6 sm:gap-10"
  >
    <UTooltip
      v-for="contact in links"
      :key="contact.type"
      :text="contact.label"
    >
      <UButton
        :to="contact.href"
        external
        :target="contact.type === 'email' || contact.type === 'phone' ? undefined : '_blank'"
        :rel="contact.type === 'email' || contact.type === 'phone' ? undefined : 'noopener noreferrer'"
        :icon="iconByType[contact.type]"
        color="neutral"
        variant="ghost"
        size="lg"
        square
        class="transition-[transform,color,background-color] duration-200 motion-safe:hover:-translate-y-0.5 hover:text-primary motion-safe:active:scale-95 motion-reduce:transition-none"
        :aria-label="$t('global.social_go_to', { label: contact.label })"
        @click="trackEvent('social_click', { type: contact.type })"
      />
    </UTooltip>
  </div>
</template>
