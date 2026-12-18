export default defineAppConfig({
  global: {
    available: true,
  },
  profile: {
    name: 'Markus Wagner',
    job: 'Software Engineer',
    email: 'jobsearch@markuswagner.cloud',
    picture: '',
  },
  socials: {
    linkedin: 'https://www.linkedin.com/in/markus-wagner-ab1348160/',
  },
  seo: {
    title: 'Markus Wagner | Portfolio',
    description: 'Portfolio of Markus Wagner, software engineer.',
    url: 'https://markuswagner.cloud',
  },
  ui: {
    colors: {
      primary: 'emerald',
      neutral: 'neutral',
    },
    notifications: {
      position: 'top-0 bottom-auto',
    },
    notification: {
      progress: {
        base: 'absolute bottom-0 end-0 start-0 h-0',
        background: 'bg-transparent dark:bg-transparent',
      },
    },
    button: {
      slots: {
        base: 'cursor-pointer',
      },
      defaultVariants: {
        color: 'neutral',
      },
    },
    input: {
      defaultVariants: {
        color: 'neutral',
      },
    },
    textarea: {
      defaultVariants: {
        color: 'neutral',
      },
    },
    icons: {
      loading: 'lucide:loader',
    },
    prose: {
      p: {
        base: 'my-2.5 leading-relaxed text-neutral-300 text-pretty',
      },
      h2: {
        slots: {
          base: 'mt-5 mb-2 text-lg font-semibold text-white/90',
        },
      },
      h3: {
        slots: {
          base: 'mt-4 mb-1.5 text-base font-semibold text-white/85',
        },
      },
      h4: {
        slots: {
          base: 'mt-3 mb-1 text-sm font-semibold text-white/85',
        },
      },
      ul: {
        base: 'my-2 list-disc ps-5 space-y-1 text-neutral-300',
      },
      ol: {
        base: 'my-2 list-decimal ps-5 space-y-1 text-neutral-300',
      },
      li: {
        base: 'leading-relaxed [&>ul]:my-1 [&>ol]:my-1',
      },
      hr: {
        base: 'my-6 border-white/10',
      },
      strong: {
        base: 'font-semibold text-white/95',
      },
      table: {
        slots: {
          base: 'my-4 w-full border-collapse text-sm',
        },
      },
      th: {
        base: 'border-b border-white/15 px-3 py-2 text-left font-semibold text-white/90',
      },
      td: {
        base: 'border-b border-white/10 px-3 py-2 text-neutral-300',
      },
    },
  },
  link: [
    {
      rel: 'icon',
      type: 'image/x-icon',
      href: '/favicon.ico',
    },
    {
      rel: 'apple-touch-icon',
      sizes: '180x180',
      href: '/apple-touch-icon.png',
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '32x32',
      href: '/favicon-32x32.png',
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '16x16',
      href: '/favicon-16x16.png',
    },
    {
      rel: 'manifest',
      href: '/site.webmanifest',
    },
  ],
})
