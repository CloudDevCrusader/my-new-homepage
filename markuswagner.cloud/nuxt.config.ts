import { KNOWN_ROUTE_PATHS } from './server/assistant/corpus.generated'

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
    'nuxt-studio',
    'auto-skeleton-vue/nuxt',
    'nuxt-calendly',
    'nuxt-aos',
  ],

  devtools: {
    enabled: true,
  },
  css: ['~/assets/style/main.css', '~/assets/style/scss/app.scss'],

  site: {
    name: 'Markus Wagner',
    url: 'https://markuswagner.cloud',
    defaultLocale: 'en',
    indexable: true,
  },

  colorMode: {
    preference: 'dark',
    fallback: 'dark',
  },

  mdc: {
    highlight: {
      theme: {
        dark: 'github-dark',
        default: 'github-dark',
        light: 'github-light',
      },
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
      autoSubfolderIndex: false,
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
    baseUrl: 'https://markuswagner.cloud',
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

  studio: {
    // Studio admin route (default: '/_studio')
    route: '/_studio',

    // Git repository configuration (owner and repo are required)
    repository: {
      provider: 'github', // 'github' or 'gitlab'
      owner: 'CloudDevCrusader', // your GitHub/GitLab username or organization
      repo: 'my-new-homepage', // your repository name
      branch: 'main', // the branch to commit to (default: main)
    },
  },

})
