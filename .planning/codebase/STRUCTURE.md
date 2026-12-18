# Codebase Structure

**Analysis Date:** 2026-12-06

## Directory Layout

```
my-new-homepage/
├── .planning/                    # GSD project planning (created by this mapper)
│   └── codebase/
│       ├── ARCHITECTURE.md
│       └── STRUCTURE.md
├── .github/                      # GitHub workflows and config
├── .vscode/                      # VS Code workspace settings
├── README.md                     # Root placeholder (17 bytes)
│
├── my-canvas/                    # Full-featured portfolio application
│   ├── app/
│   │   ├── app.vue               # Root component with layout wrapper
│   │   ├── app.config.ts         # App configuration (profile, socials, UI theme)
│   │   ├── error.vue             # Nuxt error page fallback
│   │   ├── pages/
│   │   │   ├── [...slug].vue     # Catch-all dynamic router for all content
│   │   │   └── articles/         # Article routes (prefix: /articles/)
│   │   ├── layouts/
│   │   │   └── default.vue       # Default layout wrapper
│   │   ├── components/
│   │   │   ├── layout/           # Layout-scoped components
│   │   │   │   ├── Navbar.vue
│   │   │   │   ├── Footer.vue
│   │   │   │   └── ScrollToTop.vue
│   │   │   ├── content/          # Feature-based sections
│   │   │   │   ├── Home.vue
│   │   │   │   ├── Works.vue
│   │   │   │   ├── Writing.vue
│   │   │   │   ├── About.vue
│   │   │   │   ├── Contact.vue
│   │   │   │   └── Experiences.vue
│   │   │   ├── home/             # Home page specific components
│   │   │   │   ├── ProfilePicture.vue
│   │   │   │   ├── CTA.vue
│   │   │   │   ├── Social.vue
│   │   │   │   ├── Projects.vue
│   │   │   │   └── Faq.vue
│   │   │   ├── about/            # About page specific components
│   │   │   │   ├── ProfilePicture.vue
│   │   │   │   ├── Intro.vue
│   │   │   │   └── Signature.vue
│   │   │   ├── project/          # Project display components
│   │   │   │   └── Card.vue
│   │   │   ├── settings/         # Settings panel components
│   │   │   │   ├── LanguageToggle.vue
│   │   │   │   ├── Tools.vue
│   │   │   │   └── Availability.vue
│   │   │   ├── ArticleCard.vue   # Shared card component
│   │   │   ├── NavList.vue       # Navigation list component
│   │   │   ├── DotPattern.vue    # Background pattern decorator
│   │   │   ├── Divider.vue       # Visual separator
│   │   │   └── SpotlightButton.vue # Interactive button with spotlight effect
│   │   ├── composables/
│   │   │   └── useClipboard.ts   # Clipboard copy utility
│   │   ├── utils/
│   │   │   ├── useNavigation.ts  # Navigation helpers
│   │   │   └── useString.ts      # String manipulation utilities
│   │   └── assets/
│   │       ├── style/            # CSS/Tailwind styles
│   │       │   └── main.css
│   │       └── icons/            # SVG/custom icons (27 subdirectories)
│   │
│   ├── server/
│   │   ├── tsconfig.json         # Server-specific TypeScript config
│   │   ├── api/
│   │   │   └── hello.ts          # Demo API endpoint
│   │   ├── emails/
│   │   │   └── send.ts           # Email handler (Resend integration)
│   │   └── routes/
│   │       └── sitemap.xml.ts    # XML sitemap generator
│   │
│   ├── content/
│   │   ├── stack.json            # Tech stack data (shared)
│   │   ├── en/
│   │   │   ├── 1.index.md        # Home content (prefix: /en)
│   │   │   ├── 2.works.md
│   │   │   ├── 3.writing.md
│   │   │   ├── 4.about.md
│   │   │   ├── 5.contact.md
│   │   │   ├── projects/         # Project JSON data
│   │   │   │   └── *.json        # Project definitions
│   │   │   ├── faq.json
│   │   │   └── articles/         # Blog articles
│   │   │       ├── launch-your-portfolio.md
│   │   │       ├── not-an-impostor.md
│   │   │       └── 5-amazing-raycast-nuxt-snippets.md
│   │   └── fr/
│   │       ├── 1.index.md        # French home (prefix: /fr)
│   │       ├── 2.works.md
│   │       ├── 3.writing.md
│   │       ├── 4.about.md
│   │       ├── 5.contact.md
│   │       ├── projects/
│   │       ├── faq.json
│   │       └── articles/
│   │
│   ├── i18n/
│   │   ├── i18n.config.ts        # i18n configuration (prefix strategy)
│   │   └── locales/
│   │       ├── en.json           # English translations
│   │       └── fr.json           # French translations
│   │
│   ├── content.config.ts         # @nuxt/content collection definitions
│   ├── nuxt.config.ts            # Main Nuxt config (modules, routes, dev tools)
│   ├── nuxt.schema.ts            # Nuxt schema definition
│   ├── package.json              # Dependencies (Nuxt, UI, i18n, Resend, etc.)
│   ├── pnpm-lock.yaml            # Lockfile
│   ├── pnpm-workspace.yaml       # pnpm workspace config
│   ├── tsconfig.json             # TypeScript config
│   ├── eslint.config.mjs         # ESLint configuration
│   ├── .editorconfig             # Editor settings
│   ├── .gitignore
│   ├── LICENSE
│   ├── README.md
│   ├── renovate.json             # Automated dependency updates
│   ├── Dockerfile                # Docker image definition
│   ├── docker-compose.*.yml      # Docker Compose for local/community
│   ├── .env.example              # Environment variable template
│   ├── .nuxt/                    # Build artifacts (generated)
│   ├── .data/                    # Local data/cache
│   ├── .config/                  # Configuration directory
│   ├── public/                   # Static assets (favicons, etc.)
│   └── node_modules/             # Dependencies (pnpm)
│
├── markuswagner.cloud/           # Simple Nuxt UI starter template
│   ├── app/
│   │   ├── app.vue               # Root component (UApp wrapper)
│   │   ├── app.config.ts         # Basic app configuration
│   │   ├── pages/
│   │   │   └── index.vue         # Landing page (single page)
│   │   ├── components/
│   │   │   ├── AppLogo.vue       # Logo component
│   │   │   └── TemplateMenu.vue  # Header menu
│   │   └── assets/
│   │       └── css/
│   │           └── main.css
│   │
│   ├── nuxt.config.ts            # Minimal Nuxt config (UI focused)
│   ├── package.json              # Dependencies (Nuxt, UI only)
│   ├── pnpm-lock.yaml
│   ├── pnpm-workspace.yaml
│   ├── tsconfig.json
│   ├── eslint.config.mjs
│   ├── .editorconfig
│   ├── .gitignore
│   ├── LICENSE
│   ├── README.md
│   ├── renovate.json
│   ├── .nuxt/                    # Build artifacts (generated)
│   ├── .vitehub/                 # ViteHub artifacts (generated)
│   ├── public/                   # Static assets
│   └── node_modules/             # Dependencies
│
└── notion-export/                # Reference portfolio material (archived)
    └── Markus Wagner's Portfolio/
        └── [Notion page directories and assets]
```

---

## Directory Purposes

### **Root Level**

**`.planning/`**
- Purpose: GSD project planning and analysis documents
- Contains: ARCHITECTURE.md, STRUCTURE.md, and future codebase maps

**`.github/`**
- Purpose: GitHub Actions workflows and configuration
- Contains: CI/CD pipeline definitions

**`.vscode/`**
- Purpose: VS Code workspace configuration
- Contains: Editor settings, extensions recommendations

**`notion-export/`**
- Purpose: Archived portfolio reference material from Notion export
- Status: Read-only; not part of active applications

---

### **my-canvas/ (Full Portfolio Application)**

#### **app/ — Frontend UI Layer**

**Purpose:** Vue 3 components, pages, and layouts for the portfolio

**Key subdirectories:**
- `pages/` — File-based routing (Nuxt convention)
  - `[...slug].vue` — Catch-all handler for all content routes
  - `articles/` — Article collection (optional prefix route)
- `../../markuswagner.cloud/components` — Vue components organized by feature domain
  - `layout/` — Reusable layout components (navbar, footer)
  - `content/` — Full-page section components (Home, Works, About, etc.)
  - `home/`, `about/`, `project/`, `settings/` — Feature-specific sub-components
- `composables/` — Reusable composition functions (Vue 3 composables)
- `utils/` — Non-reactive utility functions
- `assets/` — Static styles and icons

#### **server/ — Backend Layer**

**Purpose:** Nitro server handlers, API endpoints, and routes

**Key subdirectories:**
- `api/` — API endpoint handlers (H3 convention: `{route}.ts`)
  - Becomes `/api/{route}` endpoints
- `emails/` — Email-specific handlers
  - `send.ts` — Contact form email via Resend
- `routes/` — Server routes (XML, RSS, etc.)
  - `sitemap.xml.ts` — Generates `/sitemap.xml`

#### **content/ — Content Data Layer**

**Purpose:** Markdown-driven content source with Zod schema validation

**Key subdirectories:**
- `en/` and `fr/` — Language-prefixed content
  - `{order}.{name}.md` — Numbered page files (1.index.md, 2.works.md, etc.)
  - `articles/` — Blog post collection
  - `projects/` — Project JSON data
  - `faq.json`, `stack.json` — Configuration/data files
- Collections defined in `content.config.ts`

#### **i18n/ — Internationalization**

**Purpose:** Multi-language support (English, French)

**Strategy:** Prefix routing (`/en/...`, `/fr/...`)

#### **Configuration Files**

**Core:**
- `nuxt.config.ts` — Nuxt framework configuration
  - Modules: @nuxt/ui, @nuxtjs/i18n, @nuxt/content, Resend, etc.
  - Routes: Prerender `/` home
  - Dev tools: Enabled
  - Tailwind CSS v4

- `content.config.ts` — @nuxt/content schema definitions
  - Collections: content_en, content_fr, articles_en, articles_fr, projects_en, projects_fr, stack, faq_en, faq_fr
  - Zod validation for all collections

- `app/app.config.ts` — Runtime app configuration
  - Profile: name, email, phone, picture
  - Socials: GitHub, Twitter, LinkedIn, etc.
  - SEO metadata

**Tooling:**
- `tsconfig.json` — TypeScript configuration
- `eslint.config.mjs` — ESLint rules and plugins
- `.editorconfig` — Editor formatting consistency
- `renovate.json` — Automated dependency updates
- `.env.example` — Environment variable template

---

### **markuswagner.cloud/ (Starter Template)**

#### **app/ — Minimal Frontend**

**Purpose:** Simple landing page with Nuxt UI components

**Structure:**
- `pages/index.vue` — Single landing page (/)
- `../../markuswagner.cloud/components` — Minimal components (AppLogo, TemplateMenu)
- `app.vue` — Root component (UHeader, UMain, UFooter wrapper)
- `app.config.ts` — Basic SEO setup
- `assets/css/main.css` — Tailwind styling

#### **Configuration Files**

**Core:**
- `nuxt.config.ts` — Minimal Nuxt setup
  - Modules: @nuxt/ui only (no content, no i18n)
  - Routing: Default file-based

**Tooling:**
- Same as my-canvas (tsconfig.json, eslint.config.mjs, etc.)

---

## Naming Conventions

### **Files**

**Vue Components:**
- **PascalCase:** `Navbar.vue`, `ProjectCard.vue`, `LanguageToggle.vue`
- Location determines scope: `../../markuswagner.cloud/components` is global, `../../markuswagner.cloud/components` is feature-scoped

**Composables:**
- **camelCase with `use` prefix:** `useClipboard.ts`, `useNavigation.ts`
- Stored in `app/composables/`

**Utils:**
- **camelCase with `use` prefix (or no prefix):** `useString.ts`, `useNavigation.ts`
- Stored in `app/utils/`

**Server Endpoints:**
- **kebab-case or camelCase:** `send.ts` (in `server/emails/`), `hello.ts` (in `server/api/`)
- Becomes route: `server/emails/send.ts` → POST `/api/emails/send` (Nitro convention)

**Content Pages:**
- **Numbered with prefix:** `1.index.md`, `2.works.md`, `3.writing.md`, etc.
- Number controls menu order
- Becomes route: `content/en/1.index.md` → `/en/`

**Content Articles:**
- **kebab-case:** `launch-your-portfolio.md`, `not-an-impostor.md`
- Becomes route: `content/en/articles/launch-your-portfolio.md` → `/en/articles/launch-your-portfolio`

### **Directories**

**Component Folders:**
- **PascalCase (feature-based):** `../../markuswagner.cloud/components`, `../../markuswagner.cloud/components`, `../../markuswagner.cloud/components`
- **Purpose: Organize by scope and feature domain**

**Content Folders:**
- **lowercase or kebab-case:** `content/en/`, `content/en/articles/`
- **Language then section: en/articles/, fr/projects/**

**TypeScript/Server:**
- **lowercase or camelCase:** `server/api/`, `server/emails/`, `app/composables/`

---

## Key File Locations

### **Entry Points**

| Path | Purpose |
|------|---------|
| `my-canvas/app/app.vue` | Root Vue component (all pages render here) |
| `markuswagner.cloud/app/app.vue` | Simple root component (single page) |
| `my-canvas/nuxt.config.ts` | Nuxt framework bootstrap and module loading |
| `markuswagner.cloud/nuxt.config.ts` | Minimal Nuxt setup |

### **Page & Routing**

| Path | Route |
|------|-------|
| `my-canvas/app/pages/[...slug].vue` | `/en/*` and `/fr/*` (catch-all) |
| `markuswagner.cloud/app/pages/index.vue` | `/` (single page) |
| `my-canvas/server/routes/sitemap.xml.ts` | `/sitemap.xml` |

### **Configuration**

| Path | Purpose |
|------|---------|
| `my-canvas/app/app.config.ts` | Profile, socials, UI theming |
| `markuswagner.cloud/app/app.config.ts` | Basic SEO |
| `my-canvas/content.config.ts` | @nuxt/content collection schemas |
| `my-canvas/i18n/i18n.config.ts` | Locale strategy (prefix) |
| `my-canvas/i18n/locales/en.json` | English message catalog |

### **Core Logic**

| Path | Purpose |
|------|---------|
| `my-canvas/app/composables/useClipboard.ts` | Copy-to-clipboard utility |
| `my-canvas/app/utils/useNavigation.ts` | Navigation helpers |
| `my-canvas/app/utils/useString.ts` | String utilities |
| `my-canvas/server/emails/send.ts` | Resend email handler |
| `my-canvas/server/api/hello.ts` | Demo API endpoint |

### **Styling**

| Path | Purpose |
|------|---------|
| `my-canvas/app/assets/style/main.css` | Global Tailwind + custom styles |
| `markuswagner.cloud/app/assets/css/main.css` | Simple Tailwind |

---

## Where to Add New Code

### **New Page / Content Route (my-canvas)**

**Add to:** `content/en/{order}.{name}.md` (then `content/fr/{order}.{name}.md`)

**Example:** New "Services" page
```
content/en/3.5.services.md   # Will become /en/services route
content/fr/3.5.services.md   # Will become /fr/services route
```

**Then:**
- Add component if page needs custom layout: `app/components/content/Services.vue`
- Update navigation: Modify `useNavigation.ts` or add route metadata to markdown frontmatter

### **New Component (my-canvas)**

**Location depends on scope:**
- **Global, used in many pages:** `app/components/{ComponentName}.vue`
- **Feature-specific (e.g., home page only):** `app/components/home/{ComponentName}.vue`
- **Layout-scoped (navbar, footer):** `app/components/layout/{ComponentName}.vue`
- **Content section wrapper:** `app/components/content/{SectionName}.vue`

**Example:**
```
app/components/home/TestimonialCard.vue    # Home-specific
app/components/project/Review.vue          # Project-specific
app/components/layout/Sidebar.vue          # Shared layout
```

### **New Composable / Utility (my-canvas)**

**Composable (reactive/stateful):**
- **Location:** `app/composables/use{Name}.ts`
- **Example:** `app/composables/useFormValidation.ts`

**Utility (pure functions):**
- **Location:** `app/utils/{name}.ts` or `app/utils/use{Name}.ts`
- **Example:** `app/utils/formatDate.ts`, `app/utils/useNavigation.ts`

### **New Server Endpoint (my-canvas)**

**Type: API Endpoint**
- **Location:** `server/api/{name}.ts`
- **Route:** `/api/{name}` (auto-generated by Nitro)
- **Example:** `server/api/projects.ts` → GET `/api/projects`

**Type: Custom Route**
- **Location:** `server/routes/{path}.{ext}.ts`
- **Example:** `server/routes/robots.txt.ts` → GET `/robots.txt`

### **New Server Email Handler (my-canvas)**

**Location:** `server/emails/{event}.ts`

**Hook in nuxt.config.ts:**
```typescript
hooks: {
  'nitro:config': (config) => {
    config.handlers?.push({
      method: 'post',
      route: '/api/emails/newsletter',
      handler: '~~/server/emails/newsletter.ts',
    })
  },
}
```

### **New Page (markuswagner.cloud)**

**Location:** `app/pages/{name}.vue` (or `app/pages/{name}/index.vue`)

**Example:** New about page
```
app/pages/about.vue           # Route: /about
app/pages/projects/index.vue  # Route: /projects
```

### **New i18n Translation String (my-canvas)**

**Location:** `i18n/locales/{locale}.json`

**Add key-value pair:**
```json
{
  "nav.services": "Services",
  "nav.services_fr": "Services"
}
```

**Use in component:**
```vue
<script setup>
const { t } = useI18n()
</script>
<template>
  <span>{{ t('nav.services') }}</span>
</template>
```

---

## Special Directories

### **Generated Directories (Do Not Commit)**

| Directory | Generated By | Purpose | Committed? |
|-----------|-------------|---------|-----------|
| `.nuxt/` | Nuxt | Build cache and type definitions | No |
| `.vitehub/` | ViteHub | Dev server artifacts | No |
| `node_modules/` | pnpm | Installed dependencies | No |

### **Generated Directories (Shared Artifacts)**

| Directory | Contents | Committed? |
|-----------|----------|-----------|
| `.data/` | Local runtime data | No (but config may be) |
| `.config/` | Runtime configuration | May contain tracked config files |

### **Static Assets Directory**

| Path | Purpose |
|------|---------|
| `public/` | Favicon, logo, manifest, og-images (copied to build root) |

---

## Development vs. Production Structure

### **Development**

- Run `pnpm install` in `my-canvas/` and `markuswagner.cloud/`
- Dev server watches `app/`, `server/`, `content/`, `i18n/`
- Changes to `.vue`, `.ts`, `.md` files trigger HMR
- `.nuxt/` is rebuilt on every significant change

### **Production**

- Build output: `.output/` (Nitro precompiled server + SSR bundle)
- Static content: Prerendered HTML from `content/` collections
- Deployment:
  - `my-canvas`: Vercel, Netlify, or Docker (via Dockerfile)
  - `markuswagner.cloud`: Same deployment options

---

*Structure analysis: 2026-12-06*
