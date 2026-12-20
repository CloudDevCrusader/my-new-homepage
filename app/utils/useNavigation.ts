type Where = 'home' | 'app'

export type Navigation = {
  key: 'home' | 'experience' | 'works' | 'writing' | 'about' | 'cv' | 'contact'
  name: string
  to: string
  icon: string
}

export function getNavigation(where: Where): Record<string, Navigation> | [] {
  switch (where) {
    case 'home':
      return {
        home: {
          key: 'home',
          name: 'Home',
          to: '/',
          icon: 'lucide:home',
        },
        experience: {
          key: 'experience',
          name: 'Experience',
          to: '/experience',
          icon: 'lucide:history',
        },
        works: {
          key: 'works',
          name: 'Works',
          to: '/works',
          icon: 'lucide:briefcase',
        },
        writing: {
          key: 'writing',
          name: 'Writing',
          to: '/writing',
          icon: 'lucide:library',
        },
        about: {
          key: 'about',
          name: 'About',
          to: '/about',
          icon: 'lucide:user',
        },
        cv: {
          key: 'cv',
          name: 'CV',
          to: '/cv',
          icon: 'lucide:file-text',
        },
        contact: {
          key: 'contact',
          name: 'Contact',
          to: '/contact',
          icon: 'lucide:mail',
        },
      }
    default:
      return []
  }
}
