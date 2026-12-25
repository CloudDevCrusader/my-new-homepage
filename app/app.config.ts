export default defineAppConfig({
  global: {
    available: true,
  },
  profile: {
    name: 'Markus Wagner',
    job: 'Software Engineer',
    email: 'jobsearch@markuswagner.cloud',
    picture: '/assets/profile_picture_mw.png',
  },
  socials: {
    linkedin: 'https://www.linkedin.com/in/markus-wagner-ab1348160/',
  },
  seo: {
    title: 'Markus Wagner | Software Engineer & Cloud Engineer',
    description: 'Markus Wagner is a software engineer and cloud engineer based in Germany. Portfolio of projects, experience, and writing on cloud infrastructure, full-stack development, and AI.',
    url: 'https://markuswagner.cloud',
  },
  ui: {
    colors: {
      primary: 'dracula',
      secondary: 'pink',
      success: 'green',
      info: 'cyan',
      warning: 'orange',
      error: 'red',
      neutral: 'slate',
    },
    toaster: {
      defaultVariants: {
        position: 'bottom-left',
      },
    },
    toast: {
      slots: {
        title: 'text-base font-semibold text-highlighted',
      },
    },
    tooltip: {
      slots: {
        content: 'font-semibold',
      },
    },
    modal: {
      slots: {
        overlay: 'z-[70]',
        content: 'z-[75]',
      },
    },
    card: {
      defaultVariants: {
        variant: 'subtle',
      },
    },
    badge: {
      defaultVariants: {
        color: 'neutral',
        variant: 'subtle',
      },
    },
    button: {
      slots: {
        base: 'cursor-pointer font-normal',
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
        base: 'my-2.5 leading-relaxed text-toned text-pretty',
      },
      h2: {
        slots: {
          base: 'mt-5 mb-2 text-lg font-semibold text-highlighted',
        },
      },
      h3: {
        slots: {
          base: 'mt-4 mb-1.5 text-base font-semibold text-highlighted',
        },
      },
      h4: {
        slots: {
          base: 'mt-3 mb-1 text-sm font-semibold text-highlighted',
        },
      },
      ul: {
        base: 'my-2 list-disc ps-5 space-y-1 text-toned',
      },
      ol: {
        base: 'my-2 list-decimal ps-5 space-y-1 text-toned',
      },
      li: {
        base: 'leading-relaxed [&>ul]:my-1 [&>ol]:my-1',
      },
      hr: {
        base: 'my-6 border-default',
      },
      strong: {
        base: 'font-semibold text-highlighted',
      },
      table: {
        slots: {
          base: 'my-4 w-full border-collapse text-sm',
        },
      },
      th: {
        base: 'border-b border-accented px-3 py-2 text-left font-semibold text-highlighted',
      },
      td: {
        base: 'border-b border-default px-3 py-2 text-toned',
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
