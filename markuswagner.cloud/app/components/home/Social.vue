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
    <a
      v-for="contact in links"
      :key="contact.type"
      :href="contact.href"
      :target="contact.type === 'email' || contact.type === 'phone' ? undefined : '_blank'"
      :rel="contact.type === 'email' || contact.type === 'phone' ? undefined : 'noopener noreferrer'"
      class="flex items-center justify-center"
      :aria-label="'Go to ' + contact.label"
    >
      <UIcon
        :name="iconByType[contact.type]"
        class="size-6 text-muted transition-all duration-300 hover:text-neutral-300"
        :alt="contact.label + ' logo'"
        :aria-label="contact.label + ' logo'"
      />
    </a>
  </div>
</template>
