<script setup lang="ts">
import type { Frontmatter } from '~~/schemas/content-frontmatter'

type ContactEntry = NonNullable<Frontmatter['contact']>[number]
type MinimarkElement = [string, Record<string, unknown>, ...unknown[]]
type ContentDoc = ImportedPage & { body?: { type: string, value: unknown[] } }

const { locale, t } = useI18n()
const appConfig = useAppConfig()
const localePath = useLocalePath()
const withBase = useAssetPath()
const routeLoading = useState<boolean>('route-loading', () => false)
const hydrated = ref(false)

onMounted(() => {
  hydrated.value = true
})

const pdfLocale = computed(() => (locale.value === 'de' ? 'de' : 'en'))
const pdfHref = computed(() => withBase(`/cv/markus-wagner-cv-${pdfLocale.value}.pdf`))

const { data: cvData, status } = await useAsyncData(`cv-page-${locale.value}`, async () => {
  const [profile, experience, projects, skills, education, certifications] = await Promise.all([
    queryImportedListWithSource('profile', locale.value),
    queryImportedListWithSource('experience', locale.value),
    queryImportedProjectsWithSource(locale.value, 'company'),
    queryImportedListWithSource('skills', locale.value),
    queryImportedListWithSource('education', locale.value),
    queryImportedListWithSource('certifications', locale.value),
  ])
  return { profile, experience, projects, skills, education, certifications }
})

const showSkeleton = computed(() => status.value === 'pending' || (hydrated.value && routeLoading.value))

const hasFallback = computed(() => {
  const d = cvData.value
  if (!d)
    return false
  return d.profile.hasFallback
    || d.experience.hasFallback
    || d.projects.hasFallback
    || d.skills.hasFallback
    || d.education.hasFallback
    || d.certifications.hasFallback
})

useSeoMeta({
  title: () => t('cv.meta_title'),
  description: () => t('cv.meta_description'),
  robots: () => (hasFallback.value ? 'noindex, follow' : 'index, follow'),
})

const profileDoc = computed<ContentDoc | null>(() => {
  return (cvData.value?.profile.rows[0] as ContentDoc | undefined) ?? null
})

const experienceRoles = computed<ImportedPage[]>(() => cvData.value?.experience.rows ?? [])
const selectedProjects = computed<ImportedPage[]>(() => cvData.value?.projects.rows ?? [])
const educationDocs = computed<ImportedPage[]>(() => cvData.value?.education.rows ?? [])
const certificationDocs = computed<ImportedPage[]>(() => cvData.value?.certifications.rows ?? [])

const iconByType: Record<ContactEntry['type'], string> = {
  email: 'lucide:mail',
  linkedin: 'custom:linkedin',
  phone: 'lucide:phone',
}

// T-06-01: enforce per-type scheme allowlist mirroring HomeSocial.vue.
function safeHref(contact: ContactEntry): string | undefined {
  if (contact.type === 'email' && contact.href.startsWith('mailto:'))
    return contact.href
  if (contact.type === 'phone' && contact.href.startsWith('tel:'))
    return contact.href
  if (contact.type === 'linkedin' && /^https?:\/\//.test(contact.href))
    return contact.href
  return undefined
}

// Render email value for print readability; always use label for URL contacts so raw https:// URLs never print.
function contactDisplayText(contact: ContactEntry): string {
  if (contact.type === 'email' && !/^https?:\/\//i.test(contact.value))
    return contact.value
  if (contact.type === 'linkedin' || /^https?:\/\//i.test(contact.value))
    return contact.label
  return contact.value || contact.label
}

const contactLinks = computed(() =>
  (profileDoc.value?.contact ?? []).flatMap((contact) => {
    const href = safeHref(contact)
    if (!href)
      return []
    return [{
      ...contact,
      href,
      display: contactDisplayText(contact),
    }]
  }),
)

function containsDocsGoogleLink(node: unknown): boolean {
  if (typeof node === 'string')
    return node.includes('docs.google.com')
  if (!Array.isArray(node))
    return false
  const props = node[1]
  if (props && typeof props === 'object' && !Array.isArray(props)) {
    const href = (props as Record<string, unknown>).href
    if (typeof href === 'string' && href.includes('docs.google.com'))
      return true
  }
  return node.slice(2).some(containsDocsGoogleLink)
}

function isMinimarkTag(node: unknown, tag: string): node is MinimarkElement {
  return Array.isArray(node) && node[0] === tag
}

// Strip redundant external Google Drive resume links (skills.md) and any orphaned leading <hr>.
function filterSkillsDoc(doc: ContentDoc): ContentDoc {
  const body = doc.body
  if (!body || !Array.isArray(body.value))
    return doc
  let removedResumeLink = false
  let sawVisibleContent = false
  const filtered: unknown[] = []
  for (const node of body.value) {
    if (isMinimarkTag(node, 'p') && containsDocsGoogleLink(node)) {
      removedResumeLink = true
      continue
    }
    if (removedResumeLink && !sawVisibleContent && isMinimarkTag(node, 'hr'))
      continue
    const isComment = (typeof node === 'string' && node.trim() === '')
      || (Array.isArray(node) && node[0] === 'comment')
    if (!isComment)
      sawVisibleContent = true
    filtered.push(node)
  }
  return {
    ...doc,
    body: {
      ...body,
      value: filtered,
    },
  }
}

const filteredSkillsDocs = computed<ContentDoc[]>(() =>
  (cvData.value?.skills.rows ?? []).map(doc => filterSkillsDoc(doc as ContentDoc)),
)

function formatRange(role: ImportedPage): string {
  const from = role.from ?? ''
  const to = role.to ?? ''
  if (from && to)
    return `${from} – ${to}`
  return from || to
}

function formatKind(kind?: string): string {
  if (!kind)
    return ''
  if (kind === 'part-time')
    return t('global.part_time')
  if (kind === 'freelance')
    return t('global.freelance')
  return kind.charAt(0).toUpperCase() + kind.slice(1)
}

function slugOf(page: { path: string }): string {
  return page.path.split('/').filter(Boolean).pop() ?? ''
}

function projectMeta(project: ImportedPage): string {
  const parts = [project.date, project.milestone].filter(
    (part, index, list): part is string => Boolean(part) && list.indexOf(part) === index,
  )
  return parts.join(' · ')
}

function projectChips(project: ImportedPage): string[] {
  const combined = [...(project.technologies ?? []), ...(project.tags ?? [])]
  return [...new Set(combined)]
}

function printCv() {
  trackEvent('cv_print', { locale: locale.value })
  if (import.meta.client)
    window.print()
}

function onDownloadCv() {
  trackEvent('cv_download', { locale: pdfLocale.value })
}
</script>

<template>
  <div class="portfolio-shell print:m-0 print:max-w-none print:p-0">
    <div
      v-if="showSkeleton"
      data-testid="section-skeleton-cv"
      aria-busy="true"
      class="flex flex-col gap-8 print:hidden"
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
        class="block h-10 w-full animate-pulse rounded-xl bg-accented motion-reduce:animate-none print:hidden"
      />
      <USkeleton
        as="span"
        role="presentation"
        aria-hidden="true"
        class="block h-24 w-full animate-pulse rounded-xl bg-accented motion-reduce:animate-none print:hidden"
      />
      <USkeleton
        v-for="idx in 3"
        :key="idx"
        as="span"
        role="presentation"
        aria-hidden="true"
        class="block h-40 w-full animate-pulse rounded-xl bg-accented motion-reduce:animate-none print:hidden"
      />
    </div>

    <div
      v-show="!showSkeleton"
      class="flex flex-col gap-6 print:gap-5"
    >
      <LayoutPageBreadcrumb
        :items="[{ label: t('navigation.cv') }]"
        :hide-on-print="true"
      />
      <!-- Screen-only CV toolbar (hidden in print/PDF) -->
      <UCard
        variant="subtle"
        data-print-hide
        class="print:hidden"
        :ui="{ body: 'flex flex-wrap items-center justify-between gap-4 px-4 py-2 sm:px-4 sm:py-2' }"
      >
        <p class="text-xs text-muted">
          {{ hasFallback ? t('cv.fallback_notice') : t('cv.subtitle') }}
        </p>
        <div class="flex flex-wrap items-center gap-2">
          <UButton
            :to="pdfHref"
            external
            download
            color="primary"
            variant="solid"
            size="xs"
            icon="lucide:download"
            class="group transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none hover:shadow-sm"
            :ui="{ leadingIcon: 'transition-transform duration-200 motion-safe:group-hover:translate-y-0.5 motion-reduce:transition-none' }"
            :label="t('cv.download_pdf')"
            @click="onDownloadCv"
          />
          <UButton
            type="button"
            color="neutral"
            variant="subtle"
            size="xs"
            icon="lucide:printer"
            :label="t('cv.print_button')"
            @click="printCv"
          />
        </div>
      </UCard>

      <!-- Printable CV sheet -->
      <article class="cv-sheet flex flex-col gap-8 print:gap-5">
        <!-- Header -->
        <header class="cv-section flex flex-col gap-4 border-b border-default pb-6 print:pb-4">
          <div class="flex flex-col gap-1">
            <p class="cv-muted font-mono text-xs uppercase tracking-widest text-muted">
              {{ t('cv.subtitle') }}
            </p>
            <h1 class="font-newsreader text-4xl italic text-white-shadow text-highlighted print:text-3xl">
              {{ appConfig.profile.name }}
            </h1>
            <p class="cv-muted text-base text-toned">
              {{ appConfig.profile.job }}
            </p>
          </div>

          <ul
            v-if="contactLinks.length"
            class="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm text-toned"
          >
            <li
              v-for="contact in contactLinks"
              :key="contact.type"
            >
              <a
                :href="contact.href"
                :target="contact.type === 'email' || contact.type === 'phone' ? undefined : '_blank'"
                :rel="contact.type === 'email' || contact.type === 'phone' ? undefined : 'noopener noreferrer'"
                class="inline-flex items-center gap-1.5 text-default underline-offset-4 transition-colors hover:text-highlighted hover:underline"
              >
                <UIcon
                  :name="iconByType[contact.type]"
                  class="size-4 shrink-0 text-muted"
                  aria-hidden="true"
                />
                <span>{{ contact.display }}</span>
              </a>
            </li>
          </ul>
        </header>

        <!-- Profile summary -->
        <section
          v-if="profileDoc"
          class="cv-section flex flex-col gap-4"
        >
          <h2 class="font-newsreader text-2xl italic text-white-shadow text-highlighted">
            {{ t('cv.sections.summary') }}
          </h2>
          <div class="portfolio-prose portfolio-prose--cv">
            <ContentRenderer :value="profileDoc" />
          </div>
        </section>

        <!-- Work Experience -->
        <section
          v-if="experienceRoles.length"
          class="cv-section flex flex-col gap-4"
        >
          <h2 class="font-newsreader text-2xl italic text-white-shadow text-highlighted">
            {{ t('cv.sections.experience') }}
          </h2>
          <ol class="flex flex-col gap-4 print:gap-2">
            <li
              v-for="role in experienceRoles"
              :key="role.path"
            >
              <UCard
                variant="subtle"
                class="cv-item transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none hover:bg-elevated hover:shadow-sm print:transition-none"
                :ui="{ body: 'flex flex-col gap-2.5 p-5 sm:p-5 print:p-3.5' }"
              >
                <div class="flex flex-wrap items-baseline justify-between gap-2">
                  <div class="flex flex-col gap-0.5">
                    <h3 class="text-lg font-semibold text-highlighted">
                      {{ role.position ?? role.title }}
                    </h3>
                    <p
                      v-if="role.company"
                      class="cv-muted text-sm text-muted"
                    >
                      {{ role.company }}
                    </p>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <span
                      v-if="formatRange(role)"
                      class="cv-muted font-mono text-xs uppercase tracking-wider text-muted"
                    >
                      {{ formatRange(role) }}
                    </span>
                    <UBadge
                      v-if="formatKind(role.kind)"
                      color="primary"
                      variant="subtle"
                      size="xs"
                      class="cv-badge uppercase tracking-wider"
                      :label="formatKind(role.kind)"
                    />
                  </div>
                </div>
                <div class="portfolio-prose portfolio-prose--cv">
                  <ContentRenderer :value="role" />
                </div>
              </UCard>
            </li>
          </ol>
        </section>

        <!-- Selected Company Projects -->
        <section
          v-if="selectedProjects.length"
          class="cv-section flex flex-col gap-4"
        >
          <h2 class="font-newsreader text-2xl italic text-white-shadow text-highlighted">
            {{ t('cv.sections.projects') }}
          </h2>
          <ul class="grid gap-4 sm:grid-cols-2 print:grid-cols-2 print:gap-2.5">
            <li
              v-for="project in selectedProjects"
              :key="project.path"
            >
              <UCard
                variant="subtle"
                class="cv-item group h-full transition-[transform,background-color,box-shadow] duration-200 motion-reduce:transition-none motion-safe:hover:-translate-y-0.5 hover:bg-elevated hover:shadow-md print:transform-none print:transition-none"
                :ui="{ body: 'flex h-full flex-col gap-2 p-4 sm:p-4 print:p-3' }"
              >
                <div class="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 class="text-sm font-semibold text-highlighted">
                    <NuxtLink
                      :to="localePath(`/works/${slugOf(project)}`)"
                      class="underline-offset-4 transition-colors duration-200 group-hover:text-primary hover:underline"
                    >
                      {{ project.title }}
                    </NuxtLink>
                  </h3>
                  <span
                    v-if="projectMeta(project)"
                    class="cv-muted font-mono text-xs text-muted"
                  >
                    {{ projectMeta(project) }}
                  </span>
                </div>
                <p
                  v-if="project.description"
                  class="text-xs leading-relaxed text-toned"
                >
                  {{ project.description }}
                </p>
                <div
                  v-if="projectChips(project).length"
                  class="mt-auto flex flex-wrap gap-1.5 pt-1"
                >
                  <UBadge
                    v-for="chip in projectChips(project)"
                    :key="chip"
                    color="neutral"
                    variant="subtle"
                    size="xs"
                    class="cv-badge"
                    :label="chip"
                  />
                </div>
              </UCard>
            </li>
          </ul>
        </section>

        <!-- Skills -->
        <section
          v-if="filteredSkillsDocs.length"
          id="skills"
          class="cv-section flex scroll-mt-24 flex-col gap-4"
        >
          <h2 class="font-newsreader text-2xl italic text-white-shadow text-highlighted">
            {{ t('cv.sections.skills') }}
          </h2>
          <div
            v-for="doc in filteredSkillsDocs"
            :key="doc.path"
            class="portfolio-prose portfolio-prose--cv"
          >
            <ContentRenderer :value="doc" />
          </div>
        </section>

        <!-- Education -->
        <section
          v-if="educationDocs.length"
          id="education"
          class="cv-section flex scroll-mt-24 flex-col gap-4"
        >
          <h2 class="font-newsreader text-2xl italic text-white-shadow text-highlighted">
            {{ t('cv.sections.education') }}
          </h2>
          <UCard
            v-for="doc in educationDocs"
            :key="doc.path"
            variant="subtle"
            class="cv-item"
            :ui="{ body: 'portfolio-prose portfolio-prose--cv p-5 sm:p-5 print:p-3.5' }"
          >
            <ContentRenderer :value="doc" />
          </UCard>
        </section>

        <!-- Certifications -->
        <section
          v-if="certificationDocs.length"
          id="certifications"
          class="cv-section flex scroll-mt-24 flex-col gap-4"
        >
          <h2 class="font-newsreader text-2xl italic text-white-shadow text-highlighted">
            {{ t('cv.sections.certifications') }}
          </h2>
          <UCard
            v-for="doc in certificationDocs"
            :key="doc.path"
            variant="subtle"
            class="cv-item"
            :ui="{ body: 'portfolio-prose portfolio-prose--cv p-5 sm:p-5 [&>div]:flex [&>div]:flex-wrap [&>div]:items-center [&>div]:gap-4 [&_hr]:hidden [&_p]:my-0 print:p-3.5' }"
          >
            <ContentRenderer :value="doc" />
          </UCard>
        </section>
      </article>
    </div>
  </div>
</template>
