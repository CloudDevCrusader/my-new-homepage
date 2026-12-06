# Technology Stack

**Analysis Date:** 2026-12-06

## Languages

**Primary:**
- TypeScript 5.9.3–6.0.3 - Used across all Nuxt applications and server-side code
- Vue 3 (3.5.46) - Single-file components (.vue) for UI rendering

**Styling:**
- CSS/Tailwind CSS 4.3.5 - Utility-first styling for markuswagner.cloud

## Runtime

**Environment:**
- Node.js (version not pinned in repo; pnpm specified)

**Package Manager:**
- pnpm 12.23.0 (markuswagner.cloud, `markuswagner.cloud/package.json`)
- pnpm 11.29.0 (my-canvas, `my-canvas/package.json`)
- Lockfiles: pnpm-workspace.yaml present in both applications

## Frameworks

**Core:**
- Nuxt 4.7.1 (`markuswagner.cloud/`) - Full-stack Vue meta-framework
- Nuxt 4.7.0 (`my-canvas/`) - Full-stack Vue meta-framework

**UI & Components:**
- @nuxt/ui 4.13.1 - Component library
- Quasar 2.36.0 - Material Design framework
- nuxt-quasar-ui 3.1.2 - Quasar integration for Nuxt
- @quasar/extras 2.1.0 - Quasar icon/font resources

**Content & CMS:**
- @nuxt/content 3.17.0 - File-based content management
- nuxt-content-tags 0.2.0 - Content tagging system
- nuxt-studio 1.8.2 - Studio CMS integration

**Internationalization:**
- @nuxtjs/i18n 10.8.0 (markuswagner) / 10.6.0 (my-canvas) - Multi-language routing

**Utilities:**
- @nuxtjs/seo 3.4.0 (my-canvas) - SEO utilities
- nuxt-seo-utils 9.1.2 (markuswagner) - SEO meta tags
- @nuxt/image 2.2.1 (my-canvas) - Image optimization
- @nuxt/scripts 0.13.4 (my-canvas) - Third-party script loading
- sitemap 9.0.1 (my-canvas) - Sitemap generation
- ufo 1.6.4 (my-canvas) - URL parsing utilities
- zod 4.4.3 / 4.6.7 - Runtime schema validation

**Analytics & Monitoring:**
- @vercel/analytics 2.0.1 (markuswagner) - Vercel web analytics
- @vercel/speed-insights 2.1.1 (markuswagner) - Vercel performance metrics

**Icons:**
- @iconify-json/lucide 1.2.161 (markuswagner) - Lucide icon set
- @iconify-json/simple-icons 1.2.104 (markuswagner) - Simple Icons icon set

**Notifications:**
- izitoast 1.6.0 (markuswagner) - Toast notification library
- nuxt-toast 1.4.0 (markuswagner) - Nuxt toast wrapper
- vue-sonner 2.0.9 (my-canvas) - Sonner toast component

**Vue Utilities:**
- @vueuse/core 14.4.0 (my-canvas) - Composition API utilities
- @vueuse/nuxt 14.4.0 (my-canvas) - Nuxt integration for VueUse

**Testing/Dev:**
- @nuxt/devtools 3.4.4 (my-canvas) - Nuxt development browser tools
- @content-island/nuxt 0.2.2 (my-canvas) - Partial hydration support

**Server-Side:**
- h3 2.0.8 / 1.15.11 - HTTP utility library for server handlers
- nitro / 3.0.261103-rc (markuswagner) / (my-canvas) - Server engine for Nuxt
- better-sqlite3 12.11.1 (my-canvas) - SQLite client for Node.js
- resend 6.39.0 (my-canvas) - Email service provider SDK

**MCP Integration:**
- @nuxtjs/mcp-toolkit 0.24.5 (markuswagner) - Model Context Protocol toolkit

**Other:**
- vite-hub 0.9.0 (markuswagner) - Vite utilities
- @content-island/nuxt 0.2.2 (my-canvas) - Partial hydration

## Testing & Development

**Linting:**
- eslint 10.16.0 / 9.39.5 - JavaScript/TypeScript linting
- @nuxt/eslint 1.17.0 (markuswagner) / (my-canvas) - Nuxt-specific ESLint rules
- @nuxtjs/eslint-module 4.1.0 (markuswagner) - ESLint Nuxt module
- eslint-plugin-better-tailwindcss 4.11.0 (markuswagner) - Tailwind CSS lint plugin

**Type Checking:**
- typescript 6.0.3 / 5.9.3 - TypeScript compiler
- vue-tsc 3.3.14 (markuswagner) - Vue component type checker

**Documentation:**
- automd 0.4.3 (my-canvas) - Auto-generate markdown documentation

## Build System

**Build Configuration:**
- Vite 8.4.0 (markuswagner) / 8.3.8 (my-canvas) - Frontend build tool
- Rollup - Module bundler (via Vite)

**Configuration Files:**
- `markuswagner.cloud/nuxt.config.ts` - Nuxt configuration with modules, routing, ESLint rules
- `markuswagner.cloud/tsconfig.json` - TypeScript configuration
- `my-canvas/nuxt.config.ts` - Nuxt configuration with Nitro hooks for email API
- `my-canvas/tsconfig.json` - TypeScript configuration

## Package Management

**Workspace Setup:**
- Monorepo structure with two independent Nuxt applications
- Both use pnpm workspaces: `pnpm-workspace.yaml` present in each

## Development Scripts

**markuswagner.cloud** (`markuswagner.cloud/package.json`):
```bash
npm run build      # Build for production
npm run dev        # Start dev server
npm run preview    # Preview built app
npm run lint       # Run ESLint
npm run typecheck  # Type checking with nuxt typecheck
```

**my-canvas** (`my-canvas/package.json`):
```bash
npm run build      # Build for production
npm run dev        # Start dev server
npm run generate   # Static generation
npm run preview    # Preview built app
npm run start      # Run built server (node .output/server/index.mjs)
npm run typecheck  # Type checking with tsc
npm run lint       # Run ESLint
npm run lint:fix   # Fix ESLint issues
npm run automd     # Generate markdown docs
```

## Platform Requirements

**Development:**
- Node.js (LTS recommended; pnpm 12.23.0 or 11.29.0 required)
- Supported on macOS, Linux, Windows (via WSL)

**Production:**
- Vercel (inferred from @vercel/analytics and @vercel/speed-insights)
- Node.js runtime capable of running Nuxt 4 SSR

## Runtime Configuration

**Node Versions:**
- No explicit .nvmrc in root, but pnpm lockfiles enforce dependency versions
- markuswagner.cloud pinned to pnpm@12.23.0
- my-canvas pinned to pnpm@11.29.0

## Environment & Build Outputs

**Build Artifacts:**
- `.output/` - Built application and server (created by `npm run build`)
- `.nuxt/` - Nuxt generated types and configuration
- `dist/` - Frontend assets (if applicable)

**Development:**
- Dev server runs on http://localhost:3000 by default
- Hot Module Replacement (HMR) enabled via Vite

---

*Stack analysis: 2026-12-06*
