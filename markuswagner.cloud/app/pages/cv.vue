<script setup lang="ts">
import type { Frontmatter } from '~~/schemas/content-frontmatter'

type ContactEntry = NonNullable<Frontmatter['contact']>[number]
type MinimarkElement = [string, Record<string, unknown>, ...unknown[]]
type ContentDoc = ImportedPage & { body?: { type: string, value: unknown[] } }

const { locale, t } = useI18n()
const appConfig = useAppConfig()
const localePath = useLocalePath()

const pdfLocale = computed(() => (locale.value === 'de' ? 'de' : 'en'))
const pdfHref = computed(() => `/cv/markus-wagner-cv-${pdfLocale.value}.pdf`)

const { data: cvData } = await useAsyncData(`cv-page-${locale.value}`, async () => {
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
  return kind === 'part-time' ? 'Part-time' : kind.charAt(0).toUpperCase() + kind.slice(1)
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
  if (import.meta.client)
    window.print()
}

const proseClasses = 'text-sm leading-relaxed text-neutral-300 [&_a]:break-words [&_a]:text-white/85 [&_a]:underline [&_aside]:my-3 [&_aside]:rounded-lg [&_aside]:border [&_aside]:border-white/10 [&_aside]:bg-white/5 [&_aside]:px-3.5 [&_aside]:py-2 [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-white/90 [&_h3]:mt-3 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-white/90 [&_hr]:my-4 [&_hr]:border-white/10 [&_img]:my-2 [&_img]:inline-block [&_img]:max-h-28 [&_img]:w-auto [&_img]:max-w-full [&_img]:rounded-lg [&_img]:border [&_img]:border-white/10 [&_img]:object-contain [&_li]:ml-4 [&_li]:list-disc [&_p]:mt-1.5 [&_strong]:text-white/95 [&_ul]:mt-1.5'
</script>

<template>
  <div class="mx-auto mt-4 flex max-w-4xl flex-col gap-6 p-7 sm:mt-20 print:m-0 print:max-w-none print:p-0">
    <!-- Screen-only CV toolbar (hidden in print/PDF) -->
    <div
      data-print-hide
      class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-900/60 px-4 py-3 backdrop-blur-sm print:hidden"
    >
      <p class="text-xs text-neutral-400">
        {{ hasFallback ? t('cv.fallback_notice') : t('cv.subtitle') }}
      </p>
      <div class="flex flex-wrap items-center gap-2">
        <a
          :href="pdfHref"
          download
          class="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-950 transition-colors hover:bg-neutral-200"
        >
          <UIcon
            name="lucide:download"
            class="size-4"
            aria-hidden="true"
          />
          <span>{{ t('cv.download_pdf') }}</span>
        </a>
        <button
          type="button"
          class="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:border-white/30 hover:bg-white/15"
          @click="printCv"
        >
          <UIcon
            name="lucide:printer"
            class="size-4"
            aria-hidden="true"
          />
          <span>{{ t('cv.print_button') }}</span>
        </button>
      </div>
    </div>

    <!-- Printable CV sheet -->
    <article class="cv-sheet flex flex-col gap-8 print:gap-5">
      <!-- Header -->
      <header class="cv-section flex flex-col gap-3 border-b border-white/10 pb-6 print:pb-4">
        <div class="flex flex-col gap-1">
          <p class="cv-muted font-mono text-xs uppercase tracking-widest text-neutral-400">
            {{ t('cv.subtitle') }}
          </p>
          <h1 class="font-newsreader text-4xl italic text-white-shadow text-white print:text-3xl">
            {{ appConfig.profile.name }}
          </h1>
          <p class="cv-muted text-base text-neutral-300">
            {{ appConfig.profile.job }}
          </p>
        </div>

        <ul
          v-if="contactLinks.length"
          class="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm text-neutral-300"
        >
          <li
            v-for="contact in contactLinks"
            :key="contact.type"
          >
            <a
              :href="contact.href"
              :target="contact.type === 'email' || contact.type === 'phone' ? undefined : '_blank'"
              :rel="contact.type === 'email' || contact.type === 'phone' ? undefined : 'noopener noreferrer'"
              class="inline-flex items-center gap-1.5 text-neutral-200 underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              <UIcon
                :name="iconByType[contact.type]"
                class="size-4 shrink-0 text-neutral-400"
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
        class="cv-section flex flex-col gap-3"
      >
        <h2 class="font-newsreader text-2xl italic text-white-shadow text-white/95">
          {{ t('cv.sections.summary') }}
        </h2>
        <div :class="proseClasses">
          <ContentRenderer :value="profileDoc" />
        </div>
      </section>

      <!-- Work Experience -->
      <section
        v-if="experienceRoles.length"
        class="cv-section flex flex-col gap-4"
      >
        <h2 class="font-newsreader text-2xl italic text-white-shadow text-white/95">
          {{ t('cv.sections.experience') }}
        </h2>
        <ol class="flex flex-col gap-4 print:gap-3">
          <li
            v-for="role in experienceRoles"
            :key="role.path"
            class="cv-item flex flex-col gap-2.5 rounded-xl border border-white/10 bg-zinc-900/60 p-5 shadow-2xl shadow-zinc-950/40 backdrop-blur-sm print:p-3.5"
          >
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <div class="flex flex-col gap-0.5">
                <h3 class="text-lg font-semibold text-white/95">
                  {{ role.position ?? role.title }}
                </h3>
                <p
                  v-if="role.company"
                  class="cv-muted text-sm text-neutral-400"
                >
                  {{ role.company }}
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <span
                  v-if="formatRange(role)"
                  class="cv-muted font-mono text-xs uppercase tracking-wider text-neutral-400"
                >
                  {{ formatRange(role) }}
                </span>
                <span
                  v-if="formatKind(role.kind)"
                  class="cv-badge rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[0.65rem] uppercase tracking-wider text-neutral-300"
                >
                  {{ formatKind(role.kind) }}
                </span>
              </div>
            </div>
            <div :class="proseClasses">
              <ContentRenderer :value="role" />
            </div>
          </li>
        </ol>
      </section>

      <!-- Selected Company Projects -->
      <section
        v-if="selectedProjects.length"
        class="cv-section flex flex-col gap-4"
      >
        <h2 class="font-newsreader text-2xl italic text-white-shadow text-white/95">
          {{ t('cv.sections.projects') }}
        </h2>
        <ul class="grid gap-3.5 sm:grid-cols-2 print:grid-cols-2 print:gap-2.5">
          <li
            v-for="project in selectedProjects"
            :key="project.path"
            class="cv-item flex flex-col gap-2 rounded-xl border border-white/10 bg-zinc-900/60 p-4 shadow-xl shadow-zinc-950/30 backdrop-blur-sm print:p-3"
          >
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <h3 class="text-sm font-semibold text-white/95">
                <NuxtLink
                  :to="localePath(`/works/${slugOf(project)}`)"
                  class="underline-offset-4 hover:underline"
                >
                  {{ project.title }}
                </NuxtLink>
              </h3>
              <span
                v-if="projectMeta(project)"
                class="cv-muted font-mono text-[0.7rem] text-neutral-400"
              >
                {{ projectMeta(project) }}
              </span>
            </div>
            <p
              v-if="project.description"
              class="text-xs leading-relaxed text-neutral-300"
            >
              {{ project.description }}
            </p>
            <div
              v-if="projectChips(project).length"
              class="mt-auto flex flex-wrap gap-1.5 pt-1"
            >
              <span
                v-for="chip in projectChips(project)"
                :key="chip"
                class="cv-badge rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[0.68rem] text-neutral-300"
              >
                {{ chip }}
              </span>
            </div>
          </li>
        </ul>
      </section>

      <!-- Skills -->
      <section
        v-if="filteredSkillsDocs.length"
        class="cv-section flex flex-col gap-3"
      >
        <h2 class="font-newsreader text-2xl italic text-white-shadow text-white/95">
          {{ t('cv.sections.skills') }}
        </h2>
        <div
          v-for="doc in filteredSkillsDocs"
          :key="doc.path"
          :class="proseClasses"
        >
          <ContentRenderer :value="doc" />
        </div>
      </section>

      <!-- Education -->
      <section
        v-if="educationDocs.length"
        class="cv-section flex flex-col gap-3"
      >
        <h2 class="font-newsreader text-2xl italic text-white-shadow text-white/95">
          {{ t('cv.sections.education') }}
        </h2>
        <div
          v-for="doc in educationDocs"
          :key="doc.path"
          class="cv-item rounded-xl border border-white/10 bg-zinc-900/60 p-5 print:p-3.5"
          :class="proseClasses"
        >
          <ContentRenderer :value="doc" />
        </div>
      </section>

      <!-- Certifications -->
      <section
        v-if="certificationDocs.length"
        class="cv-section flex flex-col gap-3"
      >
        <h2 class="font-newsreader text-2xl italic text-white-shadow text-white/95">
          {{ t('cv.sections.certifications') }}
        </h2>
        <div
          v-for="doc in certificationDocs"
          :key="doc.path"
          class="cv-item rounded-xl border border-white/10 bg-zinc-900/60 p-5 [&>div]:flex [&>div]:flex-wrap [&>div]:items-center [&>div]:gap-4 [&_hr]:hidden [&_p]:mt-0 print:p-3.5"
          :class="proseClasses"
        >
          <ContentRenderer :value="doc" />
        </div>
      </section>
    </article>
  </div>
</template>
