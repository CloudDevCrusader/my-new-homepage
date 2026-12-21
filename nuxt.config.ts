import { KNOWN_ROUTE_PATHS } from './server/assistant/corpus.generated'

const isGithubPages = process.env.NITRO_PRESET === 'github_pages' || process.env.NITRO_PRESET === 'github-pages'
const appBaseUrl = process.env.NUXT_APP_BASE_URL || '/'
const hasSubpathBase = appBaseUrl !== '/'
const siteUrl = process.env.NUXT_PUBLIC_SITE_URL || 'https://markuswagner.cloud'

export default defineNuxtConfig({

  modules: [
    '@vueuse/nuxt',
    '@nuxt/ui',
    '@nuxtjs/i18n',
    '@nuxtjs/seo',
    '@nuxt/content',
    '@nuxt/image',
    '@nuxt/scripts',
    '@vercel/analytics',
    '@vercel/speed-insights',
    '@nuxt/eslint',
    '@nuxtjs/mdc',
    '@nuxtjs/mcp-toolkit',
    'auto-skeleton-vue/nuxt',
    'nuxt-calendly',
    'nuxt-aos',
  ],

  devtools: {
    enabled: true,
  },
  app: {
    baseURL: appBaseUrl,
  },
  css: ['~/assets/style/main.css', '~/assets/style/scss/app.scss'],

  site: {
    name: 'Markus Wagner',
    url: siteUrl,
    defaultLocale: 'en',
    indexable: true,
  },

  colorMode: {
    preference: 'dark',
    fallback: 'dark',
  },

  mdc: {
    components: {
      prose: true,
    },
    headings: {
      anchorLinks: false,
    },
    highlight: {
      theme: {
        dark: 'github-dark',
        default: 'github-dark',
        light: 'github-light',
      },
      langs: ['ts', 'tsx', 'js', 'jsx', 'vue', 'json', 'bash', 'sh', 'yaml', 'yml', 'css', 'html', 'md', 'mdc', 'sql', 'dockerfile'],
    },
  },

  runtimeConfig: {
    // Override via NUXT_CONTACT_TO / NUXT_CONTACT_FROM
    contactTo: 'jobsearch@markuswagner.cloud',
    contactFrom: 'Markus Wagner <jobsearch@markuswagner.cloud>',
    // Server-only AI credentials (override via NUXT_PRIVATE_AI_API_KEY / NUXT_PRIVATE_AI_PROVIDER / NUXT_PRIVATE_AI_MODEL)
    aiApiKey: process.env.NUXT_PRIVATE_AI_API_KEY ?? '',
    aiProvider: process.env.NUXT_PRIVATE_AI_PROVIDER ?? 'google',
    aiModel: process.env.NUXT_PRIVATE_AI_MODEL ?? 'gemini-2.5-flash',
    public: {
      resend: !!process.env.NUXT_PRIVATE_RESEND_API_KEY,
      assistantEnabled: !!process.env.NUXT_PRIVATE_AI_API_KEY,
      // Client-side citation allowlist (mirrors KNOWN_ROUTE_PATHS; public routes only).
      assistantRoutes: [...new Set(Object.values(KNOWN_ROUTE_PATHS).flat())],
    },
  },

  experimental: {
    viewTransition: true,
  },

  compatibilityDate: '2025-01-05',

  nitro: {
    prerender: {
      autoSubfolderIndex: isGithubPages,
      crawlLinks: true,
      routes: [
        '/en',
        '/de',
        '/en/works',
        '/en/writing',
        '/en/cv',
        '/en/impressum',
        '/en/datenschutz',
        '/de/works',
        '/de/writing',
        '/de/cv',
        '/de/impressum',
        '/de/datenschutz',
      ],
    },
  },

  hooks: {
    'nitro:config': (config) => {
      if (process.env.NUXT_PRIVATE_RESEND_API_KEY) {
        config.handlers?.push({
          method: 'post',
          route: '/api/emails/send',
          handler: '~~/server/emails/send.ts',
        })
      }
      if (process.env.NUXT_PRIVATE_AI_API_KEY) {
        config.handlers?.push({
          method: 'post',
          route: '/api/assistant',
          handler: '~~/server/assistant/chat.ts',
        })
      }
    },
  },

  aos: {
    once: true,
    duration: 600,
    offset: 50,
    easing: 'ease-out-cubic',
  },

  i18n: {
    baseUrl: siteUrl,
    locales: [
      { code: 'en', name: 'English', language: 'en-US' },
      { code: 'de', name: 'Deutsch', language: 'de-DE' },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_redirected',
      redirectOn: 'root',
    },
    strategy: 'prefix',
    defaultLocale: 'en',
  },

  icon: {
    customCollections: [
      {
        prefix: 'custom',
        dir: './app/assets/icons',
      },
    ],
    clientBundle: {
      scan: true,
      includeCustomCollections: true,
    },
    provider: 'iconify',
  },

  ogImage: {
    zeroRuntime: true,
  },

  robots: hasSubpathBase ? { robotsTxt: false } : undefined,

})
