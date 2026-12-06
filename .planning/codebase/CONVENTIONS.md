# Coding Conventions

**Analysis Date:** 2026-12-06

## Naming Patterns

**Files:**
- Vue Single File Components: `PascalCase.vue` (e.g., `AppLogo.vue`, `LanguageToggle.vue`)
- TypeScript/JavaScript utilities: `camelCase.ts` (e.g., `useClipboard.ts`, `useNavigation.ts`, `useString.ts`)
- Composables: `useXxx.ts` pattern (e.g., `useClipboard.ts`)
- Pages: `kebab-case` or `PascalCase.vue` depending on structure
- Server files: `camelCase` or descriptive names (e.g., `send.ts` in `server/emails/`)

**Functions:**
- Utility functions: `camelCase` (e.g., `copyToClipboard()`, `getNavigation()`)
- Vue composables: `useXxx` prefix (e.g., `useClipboard`, `useNavigation`)
- Type guard/helper functions: `camelCase` with descriptive names
- Async functions: `camelCase`, no special prefix

**Variables:**
- Local variables: `camelCase` (e.g., `title`, `description`, `input`, `where`)
- Constants: `camelCase` or `UPPER_SNAKE_CASE` for module-level constants
- Props in Vue: `camelCase` (e.g., `modelValue`, `icon`, `color`, `variant`)
- State variables: `camelCase` with reactive composition (e.g., `const title = 'Nuxt Starter Template'`)

**Types:**
- Interface/Type names: `PascalCase` (e.g., `Navigation`, `Where`)
- Union types: `PascalCase` (e.g., `Where = 'home' | 'app'`)
- Generic types: `PascalCase` (e.g., `Record<string, Navigation>`)

## Code Style

**Formatting:**
- Tool: **Prettier** (inferred from Nuxt UI integration and best practices)
- Indentation: 2 spaces
- No semicolons at end of statements (Nuxt default)
- Single quotes for strings where applicable

**Linting:**
- **ESLint Flat Config** (new unified config format)
- markuswagner.cloud: `@nuxt/eslint` module integration with stylistic rules
  - `eslint.config.mjs`: Extends `.nuxt/eslint.config.mjs`
  - Config location: `markuswagner.cloud/eslint.config.mjs`
  - Stylistic overrides in `nuxt.config.ts`: `commaDangle: 'never'`, `braceStyle: '1tbs'`

- my-canvas: `@nuxt/eslint-config` with flat config
  - `eslint.config.mjs`: Uses `createConfigForNuxt()` with `stylistic: true`
  - Config location: `my-canvas/eslint.config.mjs`
  - Disables: `'vue/multi-word-component-names': 'off'`

**UI Specific ESLint Rules (markuswagner.cloud):**
- Tailwind CSS linting via `eslint-plugin-better-tailwindcss`
- `@nuxt/ui` eslint rules configured in `nuxt.config.ts`:
  - `'no-unknown-classes': 'error'`
  - `'no-conflicting-classes': 'error'`
  - `'no-palette-colors': 'error'`

## Import Organization

**Order:**
1. Vue/Nuxt framework imports (`import { ... } from 'vue'`, `import { ... } from 'nuxt'`)
2. External libraries and third-party packages
3. Local project imports (relative paths)
4. Type-only imports (use `import type { ... }` syntax)

**Path Aliases:**
- Vue 3 `~` alias for app root (standard Nuxt pattern)
- Example: `import AppLogo from '~/app/components/AppLogo.vue'`
- Example: `import { useNavigation } from '~/app/utils/useNavigation'`

**Example Import Pattern (from codebase):**
```typescript
// No explicit imports shown but pattern follows:
// 1. Vue/Nuxt imports first
// 2. Local imports second
export function getNavigation(where: Where): Record<string, Navigation> | [] { ... }
```

## Error Handling

**Patterns:**
- Synchronous operations: Return empty objects/arrays as fallback (e.g., `return []` for empty navigation)
- Nullable returns: Explicit union types (e.g., `Record<string, Navigation> | []`)
- No try/catch visible in sampled code — indicates error handling likely at parent component/page level
- Type safety preferred over runtime error handling (TypeScript strict mode inferred)

**Recommended Approach:**
- Use TypeScript type narrowing for error cases
- Prefer explicit return types over implicit null/undefined
- Handle errors at API boundary (server routes) rather than in components

## Logging

**Framework:** `console` (browser console for client-side) + server-side logging inferred

**Patterns:**
- Not explicitly configured in sampled files
- Recommend using Nuxt's built-in logger or structured logging library for production
- Server-side: Check `server/emails/send.ts` and similar server routes for logging patterns

## Comments

**When to Comment:**
- Avoid obvious comments (code should be self-documenting)
- Document WHY, not WHAT (explain the reasoning behind business logic)
- JSDoc comments on exported functions and types

**JSDoc/TSDoc:**
- Vue components: Minimal use observed
- Utility functions: Basic pattern expected (see `useNavigation.ts` with type annotations as documentation)
- Server handlers: Likely documented at route level

**Example (from codebase):**
```typescript
// No explicit JSDoc seen, but inferred style:
// Use TypeScript type annotations for self-documentation
export function getNavigation(where: Where): Record<string, Navigation> | []
```

## Function Design

**Size:**
- Small, focused functions preferred
- Example: `copyToClipboard()` is single-purpose (3 lines)
- Example: `getNavigation()` switch statement organizes routes clearly

**Parameters:**
- Typed parameters (TypeScript strict mode)
- Use discriminated unions for conditional logic (e.g., `where: Where` type for routing)
- Avoid rest parameters unless necessary

**Return Values:**
- Explicit return types required
- Prefer specific types over `any`
- Use union types for multiple possible return shapes (e.g., `Record<string, Navigation> | []`)

## Module Design

**Exports:**
- Named exports preferred (e.g., `export function copyToClipboard()`, `export function getNavigation()`)
- Functions exported at module level with no barrel files observed in samples
- Single responsibility principle: One utility function per file or related functions grouped logically

**Barrel Files:**
- Not detected in sampled exploration
- If needed, follow Nuxt convention: `index.ts` exports all from directory
- Example potential structure: `app/utils/index.ts` could export all utilities

## Vue Component Design

**Script Setup:**
- `<script setup>` preferred (modern Nuxt pattern)
- Reactive variables declared at top of script
- Composables called at component level
- No explicit component instances; composition API style

**Template:**
- PascalCase component names (e.g., `<AppLogo />`, `<NuxtLink />`)
- Event handlers: `@click`, `@change` etc.
- Attribute binding: `:to`, `:href` with camelCase props
- Class binding: `:class` for dynamic classes (Tailwind CSS)

**Styling:**
- Tailwind CSS v4.3.5+ (markuswagner.cloud) / v4 (my-canvas)
- No scoped styles observed; Tailwind preferred
- CSS file: `~/assets/css/main.css` (markuswagner.cloud) or `~/assets/style/main.css` (my-canvas)
- Color mode toggle component: `<UColorModeButton />` (Nuxt UI)

## Accessibility (A11y)

**Patterns Observed:**
- ARIA labels on icon buttons: `aria-label="GitHub"`
- Focus visible styling: `class="focus-visible:outline-3 outline-primary/25 rounded-md"`
- Semantic HTML: `<UHeader>`, `<UMain>`, `<UFooter>` (Nuxt UI components)
- Icon usage with descriptive labels or aria-label

---

*Convention analysis: 2026-12-06*
