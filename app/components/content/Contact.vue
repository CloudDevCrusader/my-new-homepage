<script setup lang="ts">
import type { FormSubmitEvent } from '#ui/types'
import { createContactSchema, type ContactRequest } from '~~/schemas/contact'

const { profile } = useAppConfig()
const { t } = useI18n()
const { showPopupWidget } = useCalendly()
const { copy } = useClipboard()
const toast = useToast()

const isResendEnabled = useRuntimeConfig().public.resend

const state = ref({
  email: '',
  message: '',
  phone: '',
  fullname: '',
  subject: '',
})

const schema = computed(() => createContactSchema({
  email: t('contact.validation.email'),
  message: t('contact.validation.message'),
  subject: t('contact.validation.subject'),
  fullname: t('contact.validation.fullname'),
}))

const loading = ref(false)
const copied = ref(false)
let copyResetTimer: ReturnType<typeof setTimeout> | null = null

onBeforeUnmount(() => {
  if (copyResetTimer !== null) {
    clearTimeout(copyResetTimer)
    copyResetTimer = null
  }
})

async function onSubmit(event: FormSubmitEvent<ContactRequest>) {
  loading.value = true
  try {
    await $fetch('/api/emails/send', {
      method: 'POST',
      body: event.data,
    })
    state.value = {
      email: '',
      message: '',
      phone: '',
      fullname: '',
      subject: '',
    }
    toast.add({ title: t('contact.success'), color: 'success' })
    trackEvent('contact_submit', { status: 'success' })
  }
  catch {
    toast.add({ title: t('contact.error'), color: 'error' })
    trackEvent('contact_submit', { status: 'error' })
  }
  finally {
    loading.value = false
  }
}

async function copyEmail() {
  if (!profile.email)
    return
  try {
    await copy(profile.email)
    copied.value = true
    toast.add({ title: t('global.email_copied'), color: 'success' })
    if (copyResetTimer !== null)
      clearTimeout(copyResetTimer)
    copyResetTimer = setTimeout(() => {
      copied.value = false
      copyResetTimer = null
    }, 2000)
  }
  catch {
    toast.add({ title: t('global.errors.copy_failed'), color: 'error', icon: 'lucide:alert-circle' })
  }
}

function openCalendly() {
  trackEvent('calendly_open', { source: 'contact' })
  showPopupWidget('https://calendly.com/mwa93')
}
</script>

<template>
  <section class="portfolio-shell">
    <LayoutPageBreadcrumb :items="[{ label: t('navigation.contact') }]" />
    <header class="flex flex-col gap-2 text-center">
      <h1 class="font-newsreader text-4xl italic text-white-shadow text-highlighted">
        <slot
          name="title"
          unwrap="p"
        />
      </h1>
      <p class="text-base italic text-muted sm:text-lg">
        <slot
          name="subtitle"
          unwrap="p"
        />
      </p>
    </header>
    <USeparator />

    <div class="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <UAlert
        v-if="!isResendEnabled"
        color="info"
        variant="subtle"
        icon="lucide:info"
        :description="$t('contact.disabled')"
      />

      <UCard variant="subtle">
        <UForm
          :state
          :schema
          class="flex w-full flex-col gap-4"
          @submit="onSubmit"
        >
          <UFormField
            :label="$t('contact.fullname')"
            name="fullname"
            required
          >
            <UInput
              v-model="state.fullname"
              type="text"
              autocomplete="name"
              icon="lucide:user"
              class="w-full"
              :placeholder="$t('contact.placeholders.fullname')"
            />
          </UFormField>

          <UFormField
            :label="$t('contact.email')"
            name="email"
            required
          >
            <UInput
              v-model="state.email"
              type="email"
              autocomplete="email"
              icon="lucide:mail"
              class="w-full"
              :placeholder="$t('contact.placeholders.email')"
            />
          </UFormField>

          <UFormField
            :label="$t('contact.phone')"
            name="phone"
          >
            <UInput
              v-model="state.phone"
              type="tel"
              autocomplete="tel"
              icon="lucide:phone"
              class="w-full"
              :placeholder="$t('contact.placeholders.phone')"
            />
          </UFormField>

          <UFormField
            :label="$t('contact.subject')"
            name="subject"
            required
          >
            <UInput
              v-model="state.subject"
              icon="lucide:message-square"
              class="w-full"
              :placeholder="$t('contact.subject')"
            />
          </UFormField>

          <UFormField
            :label="$t('contact.message')"
            name="message"
            required
          >
            <UTextarea
              v-model="state.message"
              autoresize
              class="w-full"
              :rows="4"
              :placeholder="$t('contact.placeholders.message')"
            />
          </UFormField>

          <div class="flex justify-center pt-1">
            <UButton
              :loading
              :disabled="!isResendEnabled"
              color="primary"
              type="submit"
              trailing-icon="lucide:send"
              block
              class="group transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none"
              :ui="{ trailingIcon: 'transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none' }"
            >
              {{ $t("contact.submit") }}
            </UButton>
          </div>
        </UForm>
      </UCard>

      <USeparator />

      <UCard
        variant="subtle"
        data-aos="fade-up"
        data-aos-id="contact-direct"
      >
        <div class="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div class="flex flex-wrap items-center gap-2 text-muted">
            <UIcon
              name="heroicons-envelope"
              class="size-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <NuxtLink
              :to="`mailto:${profile.email}`"
              class="cursor-pointer text-sm font-medium text-toned transition-colors duration-200 hover:text-highlighted"
            >
              {{ profile.email }}
            </NuxtLink>
            <UTooltip
              :text="$t('global.email')"
              :kbds="['⌘', 'O']"
            >
              <UButton
                type="button"
                size="xs"
                color="neutral"
                variant="ghost"
                square
                :icon="copied ? 'lucide:check' : 'lucide:copy'"
                :aria-label="$t('global.email')"
                class="transition-colors duration-150"
                :class="copied ? 'text-success' : ''"
                @click="copyEmail"
              />
            </UTooltip>
          </div>
          <UButton
            color="primary"
            icon="lucide:calendar"
            class="group transition-[transform,box-shadow,background-color] duration-200 motion-safe:hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary/25 motion-reduce:transition-none"
            @click="openCalendly"
          >
            {{ $t('contact.schedule') }}
          </UButton>
        </div>
      </UCard>
    </div>
  </section>
</template>
