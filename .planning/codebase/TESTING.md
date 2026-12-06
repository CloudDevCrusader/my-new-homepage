# Testing Patterns

**Analysis Date:** 2026-12-06

## Test Framework

**Runner:** Not detected

**Status:** ⚠️ **No testing framework is currently configured in either Nuxt app**

**Packages Present:**
- Neither `markuswagner.cloud/package.json` nor `my-canvas/package.json` include Jest, Vitest, or any test runner
- No `jest.config.*` or `vitest.config.*` files found
- No test files (`*.test.ts`, `*.spec.ts`, `*.test.vue`) found in codebase

**DevDependencies (markuswagner.cloud):**
- `@nuxt/eslint`: ^1.17.0
- `eslint`: ^10.16.0
- `typescript`: ^6.0.3
- `vue-tsc`: ^3.3.14

**DevDependencies (my-canvas):**
- `@nuxt/eslint-config`: 1.17.0
- `eslint`: 9.39.5
- No test frameworks

## Recommendation for Test Setup

**Suggested Test Framework:** Vitest

**Why Vitest:**
- Native ESM support (matches Nuxt 4's module system)
- Nuxt devtools integration
- Near-instant feedback in watch mode
- Zero config with Vite (project already uses Vite via Nuxt)

**Configuration Would Go In:**
- `vitest.config.ts` at app root (markuswagner.cloud and my-canvas)
- Or extend from Nuxt's Vite config if using Nuxt test utilities

## Test File Organization

**Current State:** No test files exist

**Recommended Location:**
- Co-located with source: `app/components/AppLogo.test.vue` next to `app/components/AppLogo.vue`
- Composables: `app/composables/useClipboard.test.ts` next to `app/composables/useClipboard.ts`
- Utilities: `app/utils/useNavigation.test.ts` next to `app/utils/useNavigation.ts`
- Server routes: `server/routes/api/emails/send.test.ts` next to implementation

**Naming Convention to Implement:**
- `*.test.ts` for TypeScript files
- `*.test.vue` for Vue components
- `*.spec.ts` as alternative (if team prefers)

**Recommended Directory Structure:**
```
markuswagner.cloud/
├── app/
│   ├── components/
│   │   ├── AppLogo.vue
│   │   ├── AppLogo.test.vue      # New: component test
│   │   ├── TemplateMenu.vue
│   │   └── TemplateMenu.test.vue # New: component test
│   ├── composables/              # If created
│   ├── utils/                     # If created
│   └── pages/
│       └── index.vue
├── vitest.config.ts              # New: test config
└── package.json
```

## Test Structure

**To Be Implemented** — No testing patterns currently exist

**Recommended Pattern (Vitest + Vue Test Utils):**

```typescript
// Example: app/utils/useNavigation.test.ts
import { describe, it, expect } from 'vitest'
import { getNavigation } from './useNavigation'

describe('useNavigation', () => {
  describe('getNavigation()', () => {
    it('returns navigation for home', () => {
      const nav = getNavigation('home')
      expect(nav).toHaveProperty('home')
      expect(nav).toHaveProperty('works')
      expect(nav.home.to).toBe('/')
    })

    it('returns empty array for unknown location', () => {
      const nav = getNavigation('app' as any)
      expect(nav).toEqual([])
    })
  })
})
```

**Recommended Setup Pattern:**

```typescript
// vitest.config.ts at app root
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    globals: true,
    coverage: {
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/']
    }
  },
  resolve: {
    alias: {
      '~': fileURLToPath(new URL('./app', import.meta.url))
    }
  }
})
```

## Mocking

**Current State:** No mocking framework configured

**To Be Implemented Recommendation:**

**Framework:** Vitest's built-in `vi` module

**Patterns to Implement:**

```typescript
// Example: Mocking DOM APIs
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { copyToClipboard } from './useClipboard'

describe('useClipboard', () => {
  let createElementSpy: any
  let appendChildSpy: any
  let removeChildSpy: any

  beforeEach(() => {
    createElementSpy = vi.spyOn(document, 'createElement')
    appendChildSpy = vi.spyOn(document.body, 'appendChild')
    removeChildSpy = vi.spyOn(document.body, 'removeChild')
    vi.spyOn(document, 'execCommand').mockReturnValue(true)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('copies text to clipboard', () => {
    copyToClipboard('test-value')
    expect(createElementSpy).toHaveBeenCalledWith('input')
    expect(appendChildSpy).toHaveBeenCalled()
    expect(removeChildSpy).toHaveBeenCalled()
  })
})
```

**What to Mock:**
- DOM APIs (`document.createElement`, `document.body.appendChild`, etc.)
- API calls (fetch, axios, or $fetch in Nuxt)
- External services (Resend email API, analytics, etc.)
- Composable state when testing isolated logic

**What NOT to Mock:**
- Vue's reactivity system (use real `ref`, `computed`, etc.)
- Nuxt routing (use `NuxtTestUtils` for route testing)
- Component lifecycle hooks (let them run; test behavior not implementation)
- Utility logic from same module (test integration)

## Fixtures and Factories

**Current State:** No test fixtures or factories exist

**To Be Implemented Recommendation:**

**Location:** `tests/fixtures/` or `tests/factories/`

**Test Data Pattern:**

```typescript
// tests/fixtures/navigation.ts
export const mockNavigation = {
  home: {
    name: 'Home',
    to: '/',
    icon: 'lucide:home',
  },
  works: {
    name: 'Works',
    to: '/works',
    icon: 'lucide:briefcase',
  },
}

// Usage in test
import { mockNavigation } from '~/../tests/fixtures/navigation'

it('renders navigation items', () => {
  const nav = getNavigation('home')
  expect(nav).toEqual(mockNavigation)
})
```

**Factory Pattern (if needed for dynamic test data):**

```typescript
// tests/factories/navigationFactory.ts
export function createNavigation(overrides = {}) {
  return {
    name: 'Test Item',
    to: '/test',
    icon: 'lucide:test',
    ...overrides,
  }
}

// Usage
it('creates custom navigation item', () => {
  const nav = createNavigation({ name: 'Custom' })
  expect(nav.name).toBe('Custom')
})
```

## Coverage

**Current Requirements:** None enforced (no test framework)

**To Be Implemented Recommendation:**

**Target:** 70%+ coverage for critical paths (utils, composables, server routes)

**Run Commands (to implement):**
```bash
npm run test                    # Run all tests
npm run test -- --watch       # Watch mode
npm run test:coverage         # Generate coverage report
npm run test:ui               # Vitest UI dashboard
```

**Add to package.json:**
```json
{
  "scripts": {
    "test": "vitest",
    "test:watch": "vitest --watch",
    "test:coverage": "vitest --coverage",
    "test:ui": "vitest --ui"
  }
}
```

**View Coverage:**
```bash
npm run test:coverage
# Then open coverage/index.html
```

## Test Types

**Unit Tests (to implement):**
- Scope: Individual functions, composables, and utilities
- Approach: Test function inputs/outputs in isolation
- Example: `useNavigation.test.ts` testing `getNavigation()` logic
- File location: Co-located with source (`app/utils/useNavigation.test.ts`)

**Integration Tests (to implement):**
- Scope: Component interactions with stores, composables, and APIs
- Approach: Mount components and test user interactions
- Example: `AppLogo.test.vue` testing logo rendering and navigation
- File location: Co-located with components (`app/components/AppLogo.test.vue`)

**E2E Tests (not currently used):**
- **Status:** Not configured
- **Recommendation:** Use Playwright or Cypress if needed for critical user flows
- Would go in separate `e2e/` directory
- Example: `e2e/homepage.spec.ts` for full homepage workflow

## Common Patterns (To Implement)

**Async Testing:**
```typescript
import { describe, it, expect } from 'vitest'

describe('async operations', () => {
  it('handles async data fetching', async () => {
    // For Nuxt API calls, would test like:
    const response = await $fetch('/api/emails/send')
    expect(response).toBeDefined()
  })
})
```

**Error Testing:**
```typescript
import { describe, it, expect } from 'vitest'

describe('error handling', () => {
  it('throws on invalid navigation type', () => {
    expect(() => {
      getNavigation('invalid' as any)
    }).not.toThrow() // Current code returns []

    // Or test that fallback works:
    const result = getNavigation('invalid' as any)
    expect(result).toEqual([])
  })
})
```

**Component Testing (Vue Test Utils):**
```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AppLogo from './AppLogo.vue'

describe('AppLogo.vue', () => {
  it('renders SVG', () => {
    const wrapper = mount(AppLogo)
    expect(wrapper.find('svg').exists()).toBe(true)
  })
})
```

## Linting During Tests

**Current Setup:**
- ESLint configured for both apps (see CONVENTIONS.md)
- No test-specific linting rules

**To Add:**
- Pre-commit hook: Run ESLint before tests
- CI/CD: Run lint before tests
- Commands:
  ```bash
  npm run lint                  # Run ESLint
  npm run lint:fix              # Auto-fix lint errors
  npm run lint && npm run test  # Both checks
  ```

## CI/CD Validation

**Current State:** No CI pipeline configured

**GitHub Workflows:** `.github/workflows/` directory is empty

**To Be Implemented:**

**`.github/workflows/test.yml`:**
```yaml
name: Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
        with:
          version: 11.29.0
      - uses: actions/setup-node@v3
        with:
          node-version: 20
          cache: 'pnpm'
      
      - run: pnpm install
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm test
      - run: pnpm test:coverage
      
      - uses: codecov/codecov-action@v3
        with:
          files: ./coverage/coverage-final.json
```

---

*Testing analysis: 2026-12-06*

## Summary

**Current State:** No testing framework, no test files, no CI validation.

**Priority Actions:**
1. Install Vitest and @vue/test-utils
2. Create `vitest.config.ts` in both apps
3. Write tests for critical utilities (`useNavigation.ts`, `copyToClipboard.ts`)
4. Add GitHub Actions workflow for lint + typecheck + test
5. Set coverage target of 70% for new code
