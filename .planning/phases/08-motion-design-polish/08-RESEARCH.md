# Phase 8: Motion & Design Polish - Research

**Researched:** 2026-12-18
**Domain:** Nuxt 4 / Vue 3 / Tailwind CSS v4 static bilingual portfolio - motion design, accessible states, and design-token unification
**Confidence:** HIGH for architecture and in-repo findings; MEDIUM for cross-browser fallbacks; no material LOW-confidence claims

**Provenance:** Claims are tagged `[VERIFIED: source]` (read this session or tool-confirmed), `[CITED: url]` (official documentation), or `[ASSUMED]` (training/estimation). In-repo discrete values are quoted verbatim beside the path and line range.

## Summary

The site is a static Nuxt 4.7 portfolio (`nuxt generate`) using Nuxt UI 4.13.1, Tailwind CSS 4.3.5, Vue 3.5.46, and VueUse 14.4.0. There is no app-level animation library. `experimental.viewTransition: true` is already enabled in `nuxt.config.ts`, and Nuxt's client View-Transitions plugin explicitly skips transitions when `prefers-reduced-motion: reduce` is set (unless a route opts into `"always"`). `[VERIFIED: markuswagner.cloud/nuxt.config.ts:58-60]`; `[VERIFIED: node_modules/nuxt/dist/app/plugins/view-transitions.client.js:33]`.

The app contains an unused `app/assets/style/animation.css` with a page-load `[data-animate]` keyframe and an unrelated 5s `signature` stroke animation, but no element uses `data-animate` or the `signature` class. `[VERIFIED: markuswagner.cloud/app/assets/style/animation.css:26-66]` (grep for `data-animate`/`signature` found only the stylesheet and built CSS). The real gaps are behavioral: there is no scroll-reveal mechanism, no global `:focus-visible` contract, and one explicit focus removal (`focus-visible:outline-none` on project links) with no replacement. `[VERIFIED: markuswagner.cloud/app/components/project/ImportedList.vue:35]`. Several interactive controls also rely on default or absent focus styling, and `ScrollToTop` uses `behavior: 'smooth'` unconditionally while remaining tab-focusable at `opacity-0`. `[VERIFIED: markuswagner.cloud/app/components/layout/ScrollToTop.vue:10-24]`.

Design-token issues are concrete: `--font-mona` is used in three components but is not defined anywhere, so those elements fall back to the body font; `--font-muted` is `#808080` on a `#282828` card (3.73:1), which fails WCAG AA for normal text and is used by footer copyright/small text; `--color-secondary`, `--color-card`, and `--color-card-hover` are self-referential aliases. `[VERIFIED: markuswagner.cloud/app/assets/style/main.css:11-13,27-31]`; `[VERIFIED: markuswagner.cloud/app/components/home/CTA.vue:17,32]` and `app/components/home/ProfilePicture.vue:19`. Infinite animations (`animate-ping` in the availability pill, `animate-spin` in the spotlight button) lack reduced-motion guards. `[VERIFIED: markuswagner.cloud/app/components/settings/Availability.vue:38]`; `[VERIFIED: markuswagner.cloud/app/components/SpotlightButton.vue:34]`.

**Primary recommendation:** do not add an animation library. Add a tiny progressive-enhancement `v-reveal` directive (IntersectionObserver, content visible by default, reduced motion skips), a global focus-visible token plus targeted component fixes, and a token/contrast/typography pass. Keep the existing View Transitions for route changes and do not add a second Vue `<Transition>`; every motion must be CSS-guarded, print/PDF-neutralized, and covered by Playwright reduced-motion, JavaScript-disabled, focus, and no-layout-shift tests. The main trade-off is a small amount of client JS (~1-2 KB) and directive complexity versus CSS-only scroll-driven animations, which reached Baseline in October 2026 but leave a meaningful share of older browsers without animation and offer less control/stagger.

## Recommendations

1. **R1 - Scroll reveal:** Add a universal `v-reveal` directive (native IntersectionObserver, SSR-safe) and CSS for `reveal--pending` / `reveal--in` using only `opacity` and `transform`. Apply it to below-the-fold sections and small card/timeline groups, not every prose paragraph. Keep the transition 300-400ms and any stagger under ~120ms total. Content must be visible in the SSR HTML and with JavaScript disabled.
2. **R2 - Route transitions:** Keep `experimental.viewTransition: true`. Do not add `app.pageTransition` or a second `<Transition>` around `NuxtPage`; Nuxt's plugin already skips reduced motion. If a custom route fade is required, disable View Transitions and use one mechanism with explicit reduced-motion CSS, not both.
3. **R3 - Focus and interactive states:** Add a global `:focus-visible` rule (2px solid focus ring, 2px offset, forced-colors `Highlight`) and adopt it in Navbar (`aria-current="page"`), Footer, Social, LanguageToggle, ScrollToTop, and ImportedList. Replace `focus-visible:outline-none` with an inset/outer ring. Fix ScrollToTop so it is `visibility:hidden`/not tab-focusable when hidden, uses reduced-motion-aware scrolling, and has a translated label.
4. **R4 - Motion guards:** Convert the availability ping and spotlight spinner to `motion-safe:`/`motion-reduce:` (or remove the animation under reduce). Remove/repurpose the unused `animation.css` scaffold. Add `@media print` and `@media (prefers-reduced-motion: reduce)` overrides for reveal, page transitions, smooth scroll, and infinite animations. Prefer targeted transitions over `transition-all`.
5. **R5 - Design tokens:** Replace the invalid `font-mona` usage with a deliberate `font-newsreader`/`font-geist`; raise `--font-muted` and `--font-placeholder` to ≥4.5:1 on the actual card background; remove or define the self-referential `--color-secondary`/`--color-card`/`--color-card-hover` aliases; unify radii, borders, spacing, and a simple type scale (Newsreader display/Geist body/mono meta). Commit to dark-only unless a light theme is explicitly required.
6. **R6 - i18n and keyboard behavior:** Translate all new/updated aria-label/title strings (ScrollToTop, Social "Go to …", language menu open/close). Pause or remove the language toggle's 3s auto-hide when focus is inside; add `aria-controls`, Escape-to-close, and a visible focus ring. Do not let auto-hide discard focus.
7. **R7 - Validation/CI:** Add `tests/e2e/motion.spec.ts`, Playwright `reduced-motion` and `no-js` projects, and a11y/CLS helpers. Assert computed opacity/transform, focus rings, obscured-focus boxes, EN/DE parity, print/PDF visibility, and layout stability. Add `pnpm generate` before e2e (or a `pretest:e2e` script) and consider an e2e CI job. Keep Vitest for pure helpers; there is no jsdom/@vue/test-utils.
8. **R8 - Dependencies:** Install nothing. Use existing VueUse/Nuxt UI/Tailwind and browser APIs. If an a11y scanner is desired, add it only after the package-legitimacy gate and a human-verify checkpoint; the existing Playwright harness can cover the critical assertions.

### Trade-offs

| Decision | Benefit | Cost / Risk | Choose |
|----------|---------|-------------|--------|
| IO directive vs CSS-only `animation-timeline: view()` | Works broadly; explicit stagger/trigger; easy Playwright control | ~1-2 KB client JS; directive/class contract; needs no-JS/reduced-motion guards | IO directive |
| CSS-only scroll-driven vs IO | Zero JS; Baseline since Oct 2026; less code | ~10% older browsers without animation; less stagger/control; newer feature | Not primary; viable fallback/enhancement |
| Keep View Transitions vs add Vue `<Transition>` | Built-in reduced-motion skip; native snapshots | Default full-page cross-fade may be too strong; less granular control | Keep View Transitions |
| Global focus ring vs per-component only | Consistency/safety net; catches missed elements | Clipping in `overflow-hidden` containers; need inset/outer exceptions | Global rule + component utilities |
| Dark-only vs light theme | Scope/speed; avoids breaking hardcoded dark text | No future light mode without a full token pass | Dark-only for Phase 8 |
| Playwright computed assertions vs axe scanner | No new dependency; targeted, fast, CI-friendly | Narrower coverage than a full axe audit | Playwright first; scanner only if needed |

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| ANIM-01 | Subtle, reduced-motion-aware scroll reveal for below-the-fold sections | Pattern 1 (`v-reveal` + IntersectionObserver + CSS transform/opacity); pitfalls on SSR-hidden content, `fill-mode: both`, print/PDF, and no-JS; validation tests in the Validation Architecture |
| ANIM-02 | Accessible interactive states (hover/focus/active) with visible focus rings across nav, buttons and cards | Pattern 3 (global focus-visible token + component adoption); WCAG 2.4.7/2.4.11 findings; ScrollToTop/LanguageToggle/Navbar/Footer/Social/ImportedList audit; focus and contrast tests |
| ANIM-03 | Design polish pass unifying typography, spacing, color and components across locales and page types | Pattern 4 (token-first pass); `font-mona`, contrast values, circular aliases, radii/borders/spacing/type-scale audit; dark-only vs light-theme decision; EN/DE parity tests |
| ANIM-04 | Loading mask for assistant responses and route transitions, design-system match, reduced-motion/accessibility handling | R2 (route mask is a non-transition overlay; `experimental.viewTransition` stays the only page transition) + R4 (motion-safe/reduced-motion/print guards); the aria-hidden decorative layer + polite live-region split is a plan decision recorded in 08-03 Task 3, not a research finding; no axe scanner adopted (R8), so accessibility is asserted with computed DOM/aria state |

## User Constraints (from the phase brief)

- ANIM-01: subtle, reduced-motion-aware scroll reveal for below-the-fold sections.
- ANIM-02: accessible hover/focus/active states with visible focus rings across nav, buttons and cards.
- ANIM-03: design polish unifying typography, spacing, color and components across locales and page types.
- Success criteria: reduced-motion users still get readable pages; no layout shift; `e2e`/lint/typecheck stay green.
- No animation library is installed; the site is static (`nuxt generate`) and bilingual EN/DE.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Scroll-reveal DOM behavior | Browser / Client (directive + IntersectionObserver) | CSS (presentation) | Must run after hydration and observe viewport; server-rendered HTML must remain visible |
| Reduced-motion policy | Browser / Client (CSS media queries) | Build (test emulation) | OS/browser preference is a client-time signal; CSS applies on first paint |
| Focus/hover/active states | Browser / Client (CSS + component markup) | Frontend component library (Nuxt UI) | State is painted by the browser; Nuxt UI supplies focus styles for its own components |
| Design tokens (type/color/spacing) | Build / Static (CSS `@theme` compiled to static CSS) | CDN / Static delivery | Tokens are build-time CSS custom properties, not runtime data |
| Route transitions | Browser / Client (View Transitions plugin / Vue `<Transition>`) | Nuxt router | Client-side navigation only; full page loads have no transition |
| Font loading | Build / CDN (self-hosted `@font-face` via `@nuxt/fonts`) | Browser (font-display swap) | Fonts are static assets; fallback metrics reduce CLS |
| Validation (a11y, motion, CLS) | CI / Build (Playwright, Vitest, tsc, ESLint) | Browser (manual/exploratory) | Automated checks run against the static output; manual checks cover assistive tech |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Nuxt | 4.7.0 (latest 4.7.1) `[VERIFIED: markuswagner.cloud/package.json:36]`; `[VERIFIED: npm registry]` | Vue meta-framework, static generation, View Transitions plugin, auto-imports | Project's existing framework; `experimental.viewTransition` is already enabled |
| Vue | 3.5.46 (transitive) | SFCs, directives, `<Transition>`, reactivity | Nuxt's runtime; directives/IO behavior belongs here |
| @nuxt/ui | 4.13.1 (range `^4.13.1`; latest 4.13.3) `[VERIFIED: markuswagner.cloud/package.json:30]`; `[VERIFIED: npm registry]` | Accessible UI components (buttons, cards, badges, inputs) and theme tokens | Already the design system; its components include focus-visible styles (e.g. `focus-visible:outline-3`) |
| Tailwind CSS | 4.3.5 (transitive via @nuxt/ui) | Utility styling, `motion-safe`/`motion-reduce` variants, CSS-first `@theme` | Tailwind v4 is the project's styling layer; no `tailwind.config.js` |
| @vueuse/core | 14.4.0 (exact) `[VERIFIED: markuswagner.cloud/package.json:33]` | `useIntersectionObserver`, `usePreferredReducedMotion`, etc. | Already installed and tree-shakeable; avoids hand-rolled observers |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @nuxt/fonts | 1.2.0 (auto-added by @nuxt/ui; not a direct dependency) `[VERIFIED: node_modules/@nuxt/ui/dist/module.mjs:121-129]` | Self-hosted font download/`@font-face` with metric-matched fallbacks | Already active; keep it rather than adding Google Fonts links |
| @nuxtjs/color-mode | 4.1.0 (auto-added by @nuxt/ui; not a direct dependency) `[VERIFIED: node_modules/@nuxt/ui/dist/module.mjs:130-137]` | `dark` class before paint / localStorage preference | Already active; site is dark-only in practice |
| View Transitions API | Browser built-in (Chrome/Edge 111+, Safari 18+, Firefox 144+) | Native route transition snapshots | Already enabled by Nuxt; use for route changes only |
| Vue `<Transition>` | Vue built-in | Page/layout CSS transitions | Only if the planner disables View Transitions and chooses Vue transitions instead |
| Playwright | 1.66.0 (dev) `[VERIFIED: markuswagner.cloud/package.json:43]` | E2E, reduced-motion/JS-disabled emulation, focus/contrast/CLS assertions | Existing test harness; add motion specs |
| Vitest | 5.1.2 (dev) `[VERIFIED: markuswagner.cloud/package.json:49]` | Pure helper/unit tests | Existing; environment is `node` (no jsdom), so DOM behavior belongs in Playwright |
| TypeScript / ESLint | 5.9.3 / 9.39.5 | Typecheck/lint gates | Existing CI commands |

**Installation:** No new packages. The phase should use the existing `@vueuse/core`, Nuxt UI, Tailwind, and browser APIs. If a planner later adds an accessibility scanner, gate it behind the package-legitimacy check; this research does not recommend one.

**Version verification:** `npm view nuxt version` returns `4.7.1`; `npm view @nuxt/ui version` returns `4.13.3`; `npm view @vueuse/core version` returns `15.1.0` `[VERIFIED: npm registry]`. The project pins Nuxt 4.7.0, @nuxt/ui 4.13.1, and @vueuse/core 14.4.0. Do not upgrade these as part of Phase 8: the phase is motion/design, and upgrades add unrelated regression risk.

## Package Legitimacy Audit

No external packages are installed or recommended for this phase, so the legitimacy gate does not apply and no `checkpoint:human-verify` install task is required.

| Package | Registry | Status | Disposition |
|---------|----------|--------|-------------|
| @vueuse/core | npm | Already present at 14.4.0 in `package.json` | Use existing import; no install |
| @nuxt/ui | npm | Already present at 4.13.1 | Use existing components/theme; no install |
| (none) | — | No new runtime/dev dependencies | No install; gate N/A |

If the planner decides to add an axe/scanner package, run `gsd_run query package-legitimacy check --ecosystem npm <pkg>` and `npm view <pkg> version` first; a `SUS` verdict requires a human-verify checkpoint before installation. This research deliberately avoids adding one because the existing Playwright harness can assert computed focus/contrast/visibility directly.

## Architecture Patterns

### System Architecture Diagram

```
Browser / static deploy (nuxt generate)
        |
        v
Static HTML + CSS + hashed JS (prerendered routes, EN/DE)
        |
        v
Nuxt hydration (app.vue / layouts/default.vue)
        |---------------------------+
        |                           |
        v                           v
Client plugins/directives      CSS layers
(v-reveal, focus tokens,       (@theme tokens, motion-safe,
 print overrides)               reduced-motion, focus-visible)
        |                           |
        v                           v
IntersectionObserver  ---->  .reveal--pending / .reveal--in
(only below-fold, non-reduced)       |
        |                           v
        +--------------------> paint (transform/opacity only)
                                             |
                                             v
                                  No layout properties animated
                                  (no width/top/padding/font-size)

Decision points:
- prefers-reduced-motion: reduce? -> skip reveal/animations; content visible
- JavaScript disabled? -> directive never runs; content visible (SSR)
- Element below fold? -> add pending; else reveal immediately
- Print/PDF? -> force opacity 1 / transform none / animation none
- Forced colors? -> focus outline uses system Highlight color
```

The server tier contributes prerendered, readable HTML and CSS; it does not depend on client JS for content. The browser owns all motion and state. The build owns tokens and static asset generation.

### Recommended Project Structure

```
app/
  directives/
    reveal.ts              # v-reveal implementation (SSR-safe; IO in mounted)
  plugins/
    reveal.ts              # register v-reveal globally (universal, not .client)
  assets/
    style/
      main.css                # existing tokens/layout/print; add focus/token fixes
      motion.css              # new: reveal states, reduced motion, print overrides
      animation.css           # existing dead scaffold; remove or repurpose
  components/
    layout/Navbar.vue         # aria-current + focus ring
    layout/Footer.vue         # focus ring, translated labels
    layout/ScrollToTop.vue    # reduced-motion scroll, hidden from tab order, a11y label
    settings/LanguageToggle.vue # focus ring, Escape/aria-controls, pause auto-hide, i18n
    project/ImportedList.vue  # replace outline-none with card ring
    home/Social.vue           # focus ring, translated accessible name
    settings/Availability.vue # motion-safe/motion-reduce ping
    SpotlightButton.vue       # motion-safe/motion-reduce spin; targeted transitions
tests/e2e/
  motion.spec.ts              # ANIM-01/02/03 behavior
  helpers/a11y.ts             # focus ring/contrast/CLS helpers
playwright.config.ts           # add reduced-motion and no-js projects
```

### Pattern 1: Progressive-Enhancement Scroll Reveal

**What:** A Vue directive that observes an element with IntersectionObserver and toggles two classes. Content is visible in the SSR/HTML and before the directive runs. On the client, below-the-fold elements get `reveal--pending` (hidden/translated) and then `reveal--in` (visible) when they approach the viewport. The CSS animation uses only `opacity` and `transform`, never layout properties. Reduced motion skips the observer and forces visible state. Print/PDF forces visible state.

**When to use:** Below-the-fold sections, card grids, timeline items, and gallery blocks where a subtle 12-16px rise/fade improves perceived quality. Do not reveal every prose paragraph or the hero; reveal a section or a small group, not every child, to avoid a busy cascade.

**Example:**

`app/directives/reveal.ts`
```ts
import type { Directive } from 'vue'

interface RevealOptions {
  delay?: number
  threshold?: number
}

const pending = 'reveal--pending'
const shown = 'reveal--in'
const observers = new WeakMap<HTMLElement, IntersectionObserver>()

export const vReveal: Directive<HTMLElement, RevealOptions | number> = {
  mounted(el, binding) {
    // Never hide content for users who ask for reduced motion.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return

    const options = typeof binding.value === 'number'
      ? { delay: binding.value }
      : (binding.value ?? {})
    const delay = Math.max(0, options.delay ?? 0)
    el.style.setProperty('--reveal-delay', `${delay}ms`)

    const show = () => {
      el.classList.remove(pending)
      el.classList.add(shown)
      observers.get(el)?.disconnect()
    }

    observers.set(el, new IntersectionObserver((entries) => {
      const entry = entries[0]
      if (!entry)
        return
      if (entry.isIntersecting) {
        show()
      }
      else if (!el.classList.contains(pending)) {
        // Add the hidden state only after the first callback proves the element
        // is below the fold, so above-the-fold content never flashes.
        el.classList.add(pending)
      }
    }, {
      threshold: options.threshold ?? 0.15,
      rootMargin: '0px 0px -10% 0px',
    })).observe(el)
  },
  unmounted(el) {
    observers.get(el)?.disconnect()
  },
}
```

`app/plugins/reveal.ts`
```ts
import { vReveal } from '../directives/reveal'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('reveal', vReveal)
})
```

`app/assets/style/motion.css` (or appended to `main.css`)
```css
@media (prefers-reduced-motion: no-preference) {
  .reveal--pending {
    opacity: 0;
    transform: translateY(12px);
  }

  .reveal--in {
    opacity: 1;
    transform: none;
    transition:
      opacity 400ms cubic-bezier(0.2, 0.7, 0.2, 1),
      transform 400ms cubic-bezier(0.2, 0.7, 0.2, 1);
    transition-delay: var(--reveal-delay, 0ms);
  }
}

@media (prefers-reduced-motion: reduce) {
  .reveal--pending,
  .reveal--in {
    opacity: 1;
    transform: none;
    transition: none;
  }
}

@media print {
  .reveal--pending,
  .reveal--in {
    opacity: 1 !important;
    transform: none !important;
    transition: none !important;
  }
}
```

Usage: `<section v-reveal>` or `<div v-reveal="{ delay: 40 }">`. For a card grid, put the directive on the grid/list container, not on every card; if staggering is desired, pass a small delay (max ~120ms total). Keep the total reveal under ~500ms.

**Trade-offs:** This adds a tiny client directive and a CSS class contract, but content is visible by default and the reduced-motion/no-JS paths are explicit. CSS-only `animation-timeline: view()` is now Baseline (Firefox 159, October 2026; Safari 26; Chrome/Edge 115) with ~90% global support `[CITED: caniuse.com/mdn-css_properties_animation-timeline_view]`, but older browsers get no animation (acceptable degradation) and per-element stagger/control is harder. The directive is more predictable and testable; choose it for this site.

### Pattern 2: Reduced-Motion-First Motion Policy

**What:** Motion is the exception, not the baseline. New animations are written under `prefers-reduced-motion: no-preference` (or `motion-safe:`); existing animations get explicit `motion-reduce:`/media-query overrides. Smooth scrolling, page transitions, infinite pulses/spins, and parallax-like movement all respect the preference. Color/background/focus feedback remains available because it is not vestibular motion.

**When to use:** Always. This is the baseline policy for every transition/keyframe in the phase.

**Example:**
```css
@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  .page-enter-active,
  .page-leave-active {
    transition: none;
  }

  .page-enter-from,
  .page-leave-to {
    opacity: 1;
    transform: none;
  }

  .signature,
  .animate-ping,
  .animate-spin {
    animation: none;
  }
}
```

Component-level preference (preferred for new utilities):
```html
<span class="absolute inline-flex size-full motion-safe:animate-ping rounded-full opacity-75" />
<div class="absolute size-[100cqw] motion-safe:animate-spin ... motion-reduce:animate-none" />
```

For JavaScript-initiated smooth scroll, use the media query at the point of action rather than CSS alone:
```ts
const prefersReducedMotion = usePreferredReducedMotion()

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion.value ? 'auto' : 'smooth',
  })
}
```

`usePreferredReducedMotion` is exported by @vueuse/core 14.4.0 `[VERIFIED: node_modules/@vueuse/core/dist/index.d.ts]`; it returns a boolean ref. `[CITED: MDN prefers-reduced-motion]` defines the OS-level signal; WCAG 2.3.3 (AAA) requires interaction animation to be dismissible unless essential, and 2.2.2 (A) requires a mechanism for auto-moving/blinking content that lasts more than five seconds. `[CITED: w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html]`; `[CITED: w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html]`.

**Trade-offs:** A broad `*{animation: none !important}` kill-switch is simple but can suppress essential/loading feedback and makes debugging harder. Prefer targeted overrides plus `motion-safe`/`motion-reduce` variants; reserve the broad block for legacy utilities (`.signature`, `.animate-ping`, `.animate-spin`) that have no component-level guard.

### Pattern 3: Global Focus-Visible Contract + Component Adoption

**What:** One global rule gives every interactive element a visible, high-contrast focus ring; component-level utilities handle clipped cases (cards inside `overflow-hidden` containers) and forced-colors mode. `outline-none` is never used without a replacement. Active/hover states are separate from focus: hover is pointer-only and reduced-motion-safe; focus is keyboard-only via `:focus-visible`; active is the pressed state.

**When to use:** Every nav link, card link, button, icon link, form control, and custom interactive component. Nuxt UI components already include focus-visible styles; custom wrappers (NuxtLink around UCard, SpotlightButton, icon links) need explicit treatment.

**Example:**
```css
:where(a, button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])):focus-visible {
  outline: 2px solid var(--focus-ring, #fff);
  outline-offset: 2px;
}

@media (forced-colors: active) {
  :where(a, button, [tabindex]):focus-visible {
    outline: 3px solid Highlight;
  }
}
```

Card usage (ring survives `overflow-hidden`):
```html
<NuxtLink class="group block h-full rounded-xl focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70">
  <UCard class="...">...</UCard>
</NuxtLink>
```

Navbar active state:
```html
:aria-current="isActive(item.to) ? 'page' : undefined"
```

**Trade-offs:** A global outline is consistent but can be clipped by `overflow-hidden`/`overflow-x-clip` ancestors; use `ring-inset` or move the ring to an outer wrapper. A per-component-only approach risks missed elements; the global rule is the safety net, component utilities are the polish. Keep the ring 2-3px with a 2px offset and verify 3:1 contrast against adjacent colors (WCAG 1.4.11 / 2.4.7). `[CITED: w3.org/WAI/WCAG22/Understanding/focus-visible.html]`; `[CITED: w3.org/WAI/WCAG22/Understanding/focus-not-obscured.html]`.

### Pattern 4: Token-First Design Pass

**What:** Define semantic tokens once in CSS `@theme` (fonts, muted text, placeholder, focus ring, surface/card aliases) and consume them from components. Fix the invalid/missing tokens and contrast failures, then align radii, borders, spacing, and type scale across home/content/detail pages. Do not scatter new hex values or arbitrary font classes.

**When to use:** As the ANIM-03 pass, after motion/behavior fixes are settled, so visual changes do not obscure accessibility regressions.

**Example:**
```css
@theme {
  --font-newsreader: "Newsreader", serif;
  --font-geist: "Geist", sans-serif;
  --color-muted: var(--font-muted);
  --color-placeholder: var(--font-placeholder);
  --focus-ring: #fff;
}

html.dark {
  --font-primary: #ededed;
  --font-muted: #a1a1aa; /* was #808080: 3.73:1 -> >4.5:1 on #282828 */
  --font-placeholder: #a1a1aa; /* was #707070: 2.98:1 */
}
```

Remove or define the self-referential aliases:
```css
/* Delete if unused; they resolve to themselves and are invalid at computed-value time. */
--color-secondary: var(--color-secondary);
--color-card: var(--color-card);
--color-card-hover: var(--color-card-hover);
```

**Trade-offs:** A token-first pass is upfront work but prevents repeated one-off fixes; it also makes EN/DE parity and dark/forced-colors checks easier. Over-centralizing every class can obscure local exceptions; keep tokens for color/type/focus, and allow component-specific layout/spacing. Commit to dark-only for this phase: there is no visible color-mode control, `colorMode.preference/fallback` are both `dark`, and many component classes use hardcoded dark colors (`text-white`, `bg-zinc-900`); a light theme would require a full token/variant pass, not a flag flip.

### Anti-Patterns to Avoid

- **Animating layout properties** (`width`, `height`, `top`, `left`, `padding`, `font-size`, `max-width`) for hover/reveal: causes layout shift and jank. Use `transform`/`opacity`; for one-off layout changes, accept an instant state change.
- **`opacity-0` in SSR/HTML** without a client enhancement/reduced-motion guard: leaves content invisible if JS fails, hydration is delayed, or the observer never fires. Content should be visible by default; hide only after client detection of below-fold position.
- **`animation-fill-mode: both` with a delay** for below-the-fold content without an observer: elements can remain at the initial opacity before the animation starts, and the existing `[data-animate]` scaffold has no observer. Avoid or fix with `backwards`/`both` only when a trigger guarantees the animation.
- **`focus-visible:outline-none` without a replacement**: removes the WCAG 2.4.7 focus indicator. The project has exactly one such case (`ImportedList.vue:35`); replace it with a ring/inset ring.
- **Hover-only feedback for the only affordance**: touch users never see it; use `@media (hover: hover)` for transforms and keep color/background/underline changes for all pointers. Add `group-focus-visible:` variants for keyboard parity.
- **Infinite animations without a reduced-motion guard**: `animate-ping`, `animate-spin`, and any looping decoration must be `motion-safe:`/`motion-reduce:` or media-query guarded; WCAG 2.2.2 (A) applies to auto-moving content over five seconds, and 2.3.3 (AAA) covers interaction motion.
- **`transition-all`**: animates every property, including layout/expensive ones, and makes reduced-motion overrides harder. Use targeted transition properties.
- **View Transitions plus Vue `<Transition>` together**: can double-animate or delay the route update; choose one. View Transitions already skips reduced motion, so it is the lower-risk default here.
- **Auto-hiding UI while focus is inside** (the language toggle's 3s timer): can drop focus. Pause on focus/focus-within or remove the auto-hide; if kept, never hide the element containing focus.
- **Assuming print/PDF sees the final state**: print/PDF can capture `opacity-0` reveal elements. Add print overrides and test `scripts/generate-cv-pdf.mjs` output.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Scroll visibility | A `scroll` listener with bounding calculations | `@vueuse/core` `useIntersectionObserver` or native IntersectionObserver | IO is delegated, throttle-free, and handles resize/zoom; scroll listeners cause jank |
| Reduced motion | A localStorage toggle or a custom matchMedia hook | CSS `prefers-reduced-motion` + VueUse `usePreferredReducedMotion` where JS action is needed | OS setting is the source of truth; CSS applies before paint |
| Focus rings | A custom focus-management/trap library | Tailwind `focus-visible:` utilities + Nuxt UI component styles | Non-modal navigation needs no trap; a global rule is simpler and consistent |
| Route transitions | A GSAP/Framer timeline for page fades | Nuxt View Transitions (already enabled) or Vue `<Transition>` | Native API handles snapshots/cleanup; reduced motion is built into Nuxt's plugin |
| Font loading | Manual Google Fonts `<link>`/preload hacks | `@nuxt/fonts` (already auto-added) with self-hosted woff2 and metric-matched fallbacks | Existing setup avoids third-party privacy/performance risk and CLS |
| Design tokens | A custom CSS-in-JS theme or scattered hex values | Tailwind v4 CSS-first `@theme` + semantic aliases | Build-time, static, debuggable, and consistent with the existing stack |
| Contrast checking | Eyeballing colors | Playwright computed-style contrast assertions or a scanner in CI | Numeric 4.5:1/3:1 checks catch regressions that visual review misses |

**Key insight:** This is a small static portfolio with roughly a dozen interactive regions. A general-purpose animation or a11y framework would add bundle/SSR/complexity for marginal benefit; native CSS, VueUse, and Nuxt's existing View Transitions plugin cover the requirements. The expensive part is not the animation code—it is the accessibility/test matrix (reduced motion, no JS, keyboard, print, EN/DE, mobile).

## Common Pitfalls

### Pitfall 1: Revealing content by hiding it in SSR
**What goes wrong:** Markup starts at `opacity: 0`/`transform` and a client directive reveals it. If JS is disabled, hydration fails, the observer is blocked, or reduced motion is set after paint, content stays invisible.
**Why it happens:** Developers treat animation as the default state rather than an enhancement.
**How to avoid:** Render content in its final visible state; add `.reveal--pending` only after a client callback proves the element is below the fold. Never put `opacity-0`/`invisible` on below-the-fold content in the template. Test with JavaScript disabled.
**Warning signs:** Blank sections in the JS-disabled build; content missing in print/PDF; screen readers/ crawlers seeing empty regions; e2e `toBeVisible` passing on `opacity: 0` (Playwright treats opacity 0 as visible, so add computed-style assertions).

### Pitfall 2: `animation-fill-mode: both` plus delay without a trigger
**What goes wrong:** The element holds the 0% keyframe (opacity 0, translated) during the delay; if the animation never starts or is delayed by a large stagger, content is invisible.
**Why it happens:** `both` fills backwards before the delay; the existing `[data-animate]` uses `animation: enter 0.6s both` with `--delay: 180ms` and no IntersectionObserver.
**How to avoid:** Use `both` only when the trigger has fired; otherwise use `forwards`/no fill and start from the visible state. For reveals, transition from a `.reveal--pending` state that is added by the observer, not by a CSS animation delay.
**Warning signs:** Invisible content at page load before the observer runs; delayed blank cards; screenshots taken during the delay.

### Pitfall 3: Animating layout properties
**What goes wrong:** Hovering/revealing changes width/height/padding/font-size, causing text to reflow, scrollbar jumps, and layout-shift scores.
**Why it happens:** `transition-all` and transform-like effects are often implemented with size/position properties.
**How to avoid:** Animate `transform`/`opacity` only; use `will-change` sparingly and remove it after the animation. For size changes (e.g. expanding accent bar), use absolutely positioned/overlay elements or instant state changes.
**Warning signs:** PerformanceObserver layout-shift entries; moving text/cursors; inconsistent row heights during hover.

### Pitfall 4: Focus rings clipped by overflow
**What goes wrong:** A ring/outline on a card is cut off by `overflow-hidden` on `SpotlightCard` or `overflow-x-clip` on a section, making focus invisible or partial.
**Why it happens:** Decorative spotlight implementations use `overflow-hidden` to contain gradients.
**How to avoid:** Use `focus-visible:ring-inset` on the card, put the ring on an outer wrapper, or add padding/`outline-offset` negative values. Verify with keyboard-only navigation on cards, nav, and buttons.
**Warning signs:** Focus indicator appears half-cut or only on one side; tabbing to a card shows no ring.

### Pitfall 5: Removing the focus indicator
**What goes wrong:** `focus-visible:outline-none` (or a global `outline: none`) leaves keyboard users without a visible focus position, failing WCAG 2.4.7 (AA).
**Why it happens:** Tailwind preflight/component resets or copy-paste from tutorials.
**How to avoid:** Replace every removal with a visible ring/outline and offset; test computed `outline-width/style/color` or `box-shadow`. The project's one known case is `ImportedList.vue:35`.
**Warning signs:** Tab order advances but no indicator; axe/manual keyboard review flags focus visible; low-contrast default outlines on dark backgrounds.

### Pitfall 6: Fixed navbar/browser chrome obscures focus
**What goes wrong:** A focused element near the top/bottom is partially or fully hidden behind the fixed navbar (bottom on mobile, top on `sm+`), failing WCAG 2.4.11 (AA).
**Why it happens:** The layout uses a fixed navbar and a floating scroll-top/language controls; browsers scroll focused elements into view without accounting for overlays.
**How to avoid:** Add `scroll-padding-block` on the scroll container and `scroll-margin-block` on focusable/section targets; test the last focusable element and elements just below the fixed navbar. Consider `scroll-padding-block: 5rem` (mobile bottom bar + desktop top bar).
**Warning signs:** Focused link sits under the navbar; `elementFromPoint` at the focus center returns the navbar; keyboard users must scroll manually.

### Pitfall 7: Infinite animations without reduced-motion handling
**What goes wrong:** The availability ping and spotlight spinner keep running for users who request reduced motion; WCAG 2.2.2 (A) may require pause/stop/hide, and the motion can cause vestibular discomfort.
**Why it happens:** Decorative CSS animations are added without `motion-safe`/`motion-reduce` variants.
**How to avoid:** Use `motion-safe:animate-ping`/`motion-safe:animate-spin` plus `motion-reduce:animate-none` (or a media query). If an animation cannot be stopped, remove it or make it essential/short. Ensure the static state still conveys the information (e.g. a solid status dot).
**Warning signs:** Animation runs while OS reduce motion is on; no pause control; screenshots under emulateMedia show motion.

### Pitfall 8: `transition-all` and expensive hover effects
**What goes wrong:** `transition-all` animates layout/filter/box-shadow properties, causing jank and unintended reflow; hover effects can stick on touch devices.
**Why it happens:** Convenience class; broad transitions include properties that do not need animating.
**How to avoid:** Transition targeted properties (`color`, `background-color`, `border-color`, `box-shadow`, `transform`, `opacity`). Wrap transforms in `@media (hover: hover)` and `motion-safe:`; keep color/underline changes universal.
**Warning signs:** Frame-rate drops on low-end devices; hover state persists after tap on mobile; layout shift on hover.

### Pitfall 9: Double route transitions / reduced-motion override
**What goes wrong:** `experimental.viewTransition: true` plus `app.pageTransition` or a `<Transition>` around `NuxtPage` can produce a double fade, a delayed navigation, or a transition that ignores the reduced-motion preference.
**Why it happens:** Two transition mechanisms both intercept the same navigation; Nuxt's View Transitions plugin skips reduced motion, but Vue transitions may not.
**How to avoid:** Choose one. Keep View Transitions and do not add `app.pageTransition`; if a custom Vue transition is required, disable `experimental.viewTransition` and add reduced-motion CSS. Test navigation with and without reduce motion.
**Warning signs:** Fade twice; navigation takes noticeably longer; reduced-motion users still see a page fade; Playwright route waits time out.

### Pitfall 10: Auto-hiding the language toggle while focus is inside
**What goes wrong:** The 3s timer collapses the flag selector/menu even when a keyboard user has tabbed into it, moving/discarding focus; the collapsed trigger's hardcoded English labels also fail localization.
**Why it happens:** The timer starts on mount and ignores focus state; labels are hardcoded English.
**How to avoid:** Pause/clear the timer on `focusin`/`focus` within the component (and hover, if desired), or remove the auto-hide entirely. Add a visible focus ring, `aria-controls`, and Escape-to-close; translate all aria/title strings.
**Warning signs:** Focus disappears after 3s; screen reader announces English labels on `/de`; tab order jumps unexpectedly.

### Pitfall 11: Print/PDF captures animated/hidden states
**What goes wrong:** The CV PDF or print view omits sections because they are `.reveal--pending`, or the print stylesheet does not neutralize transitions/animations.
**Why it happens:** Print/PDF is a separate rendering path; `scripts/generate-cv-pdf.mjs` uses Playwright `page.emulateMedia({ media: 'print' })` and `page.pdf`.
**How to avoid:** Add `@media print` rules forcing `.reveal--pending/.reveal--in` to `opacity:1; transform:none; transition:none; animation:none`, and `scroll-behavior:auto`. Test the generated PDFs (existing script requires `pnpm generate` first; check text/page count/size).
**Warning signs:** Missing CV sections, blank pages, stale animations, PDF page count changes.

### Pitfall 12: Invalid/typo classes and token drift
**What goes wrong:** `font-mona` is not a defined font, so initials/CTA text fall back inconsistently; self-referential color aliases produce invalid colors; muted text fails contrast.
**Why it happens:** Template leftovers and manually added utilities; no token lint/contrast gate.
**How to avoid:** Remove or define `font-mona` (use `font-newsreader` or `font-geist` deliberately); delete unused circular aliases or define them from real tokens; add computed-style/contrast tests and an ESLint/tailwind class check in CI.
**Warning signs:** Computed `font-family` lacks the intended family; `bg-card`/`text-secondary` renders transparent/invalid; axe/contrast test fails on footer/placeholder text.

## Code Examples

### 1. Scroll reveal directive and CSS

See Pattern 1 for the full directive, plugin, and CSS. Key contract:
- SSR/HTML: content visible.
- Client below fold: `reveal--pending` (opacity 0 / translateY 12px).
- Client intersecting: `reveal--in` (opacity 1 / transform none) with a 400ms transform/opacity transition and optional `--reveal-delay`.
- Reduced motion: directive returns early; CSS forces `opacity:1; transform:none`.
- Print: CSS forces visible/neutralized.

### 2. Reduced-motion and print policy

```css
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .page-enter-active, .page-leave-active { transition: none; }
  .page-enter-from, .page-leave-to { opacity: 1; transform: none; }
  .signature, .animate-ping, .animate-spin { animation: none; }
}

@media print {
  html { scroll-behavior: auto; }
  .reveal--pending, .reveal--in {
    opacity: 1 !important;
    transform: none !important;
    transition: none !important;
    animation: none !important;
  }
}
```

### 3. Focus ring and card usage

```css
:where(a, button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])):focus-visible {
  outline: 2px solid var(--focus-ring, #fff);
  outline-offset: 2px;
}

@media (forced-colors: active) {
  :where(a, button, [tabindex]):focus-visible {
    outline: 3px solid Highlight;
  }
}
```

```html
<NuxtLink
  class="group block h-full rounded-xl focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70"
  :aria-current="isActive ? 'page' : undefined"
>
  <UCard class="...">...</UCard>
</NuxtLink>
```

### 4. ScrollToTop: reduced motion, tab order, localized label

```vue
<script setup lang="ts">
const { t } = useI18n()
const isScrolling = ref(false)
const prefersReducedMotion = usePreferredReducedMotion()

onMounted(() => {
  window.addEventListener('scroll', () => {
    isScrolling.value = window.scrollY > 0
  })
})

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion.value ? 'auto' : 'smooth',
  })
}
</script>

<template>
  <div class="fixed bottom-36 right-3 z-50 sm:bottom-20">
    <SpotlightButton
      :aria-label="t('global.scroll_to_top')"
      class="flex size-10 items-center justify-center p-1 text-muted transition-colors duration-200"
      rounded
      :class="{
        'opacity-100': isScrolling,
        'invisible pointer-events-none': !isScrolling,
      }"
      @click="scrollToTop"
    >
      <UIcon name="heroicons-arrow-up" class="z-20 size-6" />
    </SpotlightButton>
  </div>
</template>
```

`invisible` (`visibility: hidden`) removes the button from the tab order when hidden; if a fade-out is desired, use `visibility` with a transition delay rather than leaving it focusable at `opacity-0`. Add the new translation key in both EN and DE message files.

### 5. Token/contrast fixes

```css
/* app/assets/style/main.css */
@theme {
  --font-newsreader: "Newsreader", serif;
  --font-geist: "Geist", sans-serif;
  --focus-ring: #fff;
}

html.dark {
  --font-primary: #ededed;
  --font-muted: #a1a1aa;      /* 5.75:1 on #282828 */
  --font-placeholder: #a1a1aa; /* 5.75:1 on #282828 */
}
```

Remove `font-mona` from `home/CTA.vue` and `home/ProfilePicture.vue`, choosing `font-newsreader` for the initials and either `font-newsreader`/`font-geist` for CTA text deliberately. Delete the self-referential aliases at `main.css:11-13` if unused, or define them from real tokens.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|---------------|
| GSAP/ScrollMagic/jQuery scroll animations | IntersectionObserver + CSS transforms, or CSS `animation-timeline: view()` | Scroll-driven animations Baseline Oct 2026 (Firefox 159; Safari 26; Chrome 115) | Less JS, but fallback/support and control trade-offs; IO remains the most uniform |
| `transition: all` | Targeted properties + `transform`/`opacity` | Long-standing performance guidance | Avoids layout shift/jank; easier reduced-motion overrides |
| `outline: none` / default focus only | `:focus-visible` rings with offset/forced-colors | WCAG 2.2 / 2.4.7; modern browser support | Visible keyboard focus; 2.4.11 overlay handling |
| Hover-only affordances | `@media (hover: hover)` + `focus-visible` parity | Touch/reduced-motion awareness | Touch/keyboard users get feedback |
| Google Fonts `<link>` | Self-hosted `@font-face` with `font-display: swap` and fallback metrics | Privacy/performance/CLS best practice | Already in place via `@nuxt/fonts`; verify preload/preload priority |
| GSAP page fades | View Transitions API / Vue `<Transition>` | View Transitions same-document Baseline Oct 2025 | Native snapshots/cleanup; Nuxt skips reduced motion |
| Manual scroll listeners | IntersectionObserver | Broad browser support | Delegated, efficient, resize/zoom aware |

**Deprecated/outdated:**
- `scroll-behavior: smooth` without a reduced-motion override.
- `animation-fill-mode: both` with long delays for content that has no scroll trigger.
- `background-clip: text` + `text-transparent` without a forced-colors/print fallback (gradient text can disappear in forced-colors or if the background is not painted).
- Treating `opacity: 0` as "hidden" for test/accessibility purposes: Playwright's visibility includes opacity 0; use computed styles/actionability checks.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | CSS scroll-driven animations have ~90.07% global support; Firefox 159 (Oct 2026), Safari 26, Chrome/Edge 115 | Pattern 1 / Alternatives | A CSS-only-only implementation leaves ~10% without animation; content remains visible, but planner should verify target browsers |
| A2 | Nuxt 4.7.0's View Transitions plugin skips reduced motion unless mode is `"always"` | Recommendations / Pitfall 9 | If Nuxt is upgraded, re-verify plugin source; behavior may change |
| A3 | @nuxt/ui 4.13.1 auto-adds @nuxt/fonts and @nuxtjs/color-mode unless disabled | Standard Stack | If the UI module options change, font/color behavior could change; verify after upgrade |
| A4 | No jsdom/happy-dom/@vue/test-utils/axe-core is installed; Vitest is node-environment | Validation Architecture | DOM/unit tests would need new dev dependencies; keep DOM behavior in Playwright |
| A5 | `.planning/codebase/STACK.md` is stale (mentions Quasar/my-canvas/old versions) | Standard Stack / Sources | Planner might follow obsolete stack notes; use `package.json`/lockfile |
| A6 | Light mode is not user-facing; the site is dark-only in practice | Recommendations / Pitfall 12 | If a hidden/OS-based light mode exists, hardcoded dark text/colors need a full theme pass |
| A7 | `font-mona` is undefined and falls back to the body font | ANIM-03 / Code Examples | If a plugin defines it, the fix may be redundant; verify computed font-family |
| A8 | `--font-muted` #808080 on #282828 is 3.73:1; `--font-placeholder` #707070 is 2.98:1 | ANIM-03 / Pitfall 12 | Actual backgrounds may differ (page vs card); verify computed styles in browser/axe |

**If this table is empty:** All claims in this research were verified or cited — no user confirmation needed. (It is not empty; see above.)

## Open Questions (RESOLVED)

1. **Dark-only or light theme?**
   - What we know: `colorMode.preference/fallback` are `dark`; there is no `ColorMode` component in the layout; many component classes use hardcoded dark colors.
   - What's unclear: whether a light mode is required by any external/brand requirement.
   - Recommendation: keep dark-only for Phase 8; if light is required, schedule a separate token/variant pass rather than bolting on `dark:` classes.

2. **Keep View Transitions or switch to Vue `<Transition>`?**
   - What we know: View Transitions is enabled; Nuxt's plugin skips reduced motion; no `app.pageTransition` is configured.
   - What's unclear: whether the default full-page cross-fade is visually desirable or too much.
   - Recommendation: keep View Transitions; do not add a second transition. If the default feels excessive, tune `view-transition-duration`/`view-transition-name` or disable per route rather than adding a parallel mechanism.

3. **How much should reveal?**
   - What we know: home has skills/experience/projects sections; content pages have sections/cards; detail pages have galleries.
   - What's unclear: whether the planner wants every section or only primary below-the-fold blocks.
   - Recommendation: reveal sections and small card groups, not every paragraph; keep hero/above-the-fold static to avoid flash.

4. **Is an automated a11y scanner in scope?**
   - What we know: no axe-core/jsdom installed; existing e2e covers render/overflow/landmarks/link safety but not focus visibility/contrast/reduced motion.
   - What's unclear: whether the planner wants a new dev dependency/CI cost.
   - Recommendation: use Playwright computed-style assertions first; add axe only if the planner wants a broad audit, and only after the package-legitimacy gate.

5. **Should the language toggle auto-hide be removed?**
   - What we know: the 3s timer can collapse the selector while focus is inside; labels are hardcoded English; the current e2e asserts the collapse behavior.
   - What's unclear: whether the launch-bar UX is more valuable than the focus-risk.
   - Recommendation: pause the timer on focus/hover and add Escape/aria-controls/translated labels; if the e2e must change, update it explicitly. Removing the timer is the simplest accessible fix.

### Decisions recorded by Phase 8 planning

1. **Dark-only (resolves Q1).** Phase 8 keeps the existing dark-only experience and adds no light theme. Rationale: no user-facing light mode, `colorMode.preference/fallback` are `dark`, and many component classes use hardcoded dark colours; a light theme would need a separate full token/variant pass.
2. **Keep View Transitions, add no second mechanism (resolves Q2).** `experimental.viewTransition` stays the only page transition. The route-loading mask is a non-transition overlay; no `app.pageTransition` and no Vue `<Transition>` around `NuxtPage` are added.
3. **Reveal scope is section-level, not prose (resolves Q3).** One `v-reveal` per section/container root on `home/ExperienceTeaser.vue`, `home/Projects.vue`, `about/Certifications.vue`, `experience/Timeline.vue` and `project/Detail.vue`. Hero/intro sections (`home/Intro.vue`, `about/Intro.vue`), `Skills.vue` (tracer), prose paragraphs, list items, cards and timeline items stay unobserved; no nested reveals; optional stagger is one small delay on a grid root only, max ~120ms total.
4. **No automated a11y scanner (resolves Q4).** Playwright computed-style assertions only; no new dependency (R8), so the package-legitimacy gate does not apply. PDF page count/extracted text stays manual for the same reason: `generate:cv` checks size and the `%PDF-` header only.
5. **Pause the language-toggle auto-hide; do not remove it (resolves Q5).** The 3s timer remains but is paused/cleared on focus-within and hover, with `aria-controls`, Escape-to-close and translated labels whose English values exactly match the strings `navigation-and-i18n.spec.ts` queries. Removing the timer was considered and rejected because it would change the launch-bar behaviour that existing e2e asserts.
6. **Estimate calibration (plan-level).** The phase estimate is uncalibrated (confidence low): there is no execution sample for this stack and phase size, so `tokens`/`raw_tokens` are a raw projection.

## Environment Availability

The phase is code/config-only, but it relies on the existing toolchain and Playwright browsers.

| Dependency | Required By | Available | Version | Fallback |
|------------|-------------|-----------|---------|----------|
| Node.js | Build/typecheck/tests | ✓ | 24.24.0 | — |
| pnpm | Install/scripts | ✓ | 12.15.0 | — |
| Nuxt build/generate | Static output/e2e | ✓ | 4.7.0 | — |
| Playwright | E2E/emulation | ✓ | 1.66.0 | — |
| Chromium (Playwright) | E2E projects | ✓ (existing 150-pass run) | Installed browser | WebKit/Firefox if added |
| Vitest | Unit/pure tests | ✓ | 5.1.2 | — |
| External services | — | None required | — | Static build only |

**Missing dependencies with no fallback:** none.
**Missing dependencies with fallback:** none.

Note: `pnpm test:e2e` serves `.output/public`; the current build workflow runs `generate`, `typecheck`, and `lint` but not e2e. The planner should add `pnpm generate` before e2e (or a `pretest:e2e` script) and consider an e2e CI job.

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Vitest | 5.1.2; config `vitest.config.ts`; include `tests/**/*.test.ts` and `tests/assistant/**/*.spec.ts`; environment `node`; quick/full: `pnpm test` |
| Playwright | 1.66.0; config `playwright.config.ts`; projects `desktop` (1280x800) and `mobile` (375x812); webServer `node scripts/serve-static.mjs` on `http://127.0.0.1:4173` serving `.output/public`; full: `pnpm test:e2e` |
| Typecheck | `tsc --noEmit` (project references `.nuxt/tsconfig.*`); baseline passes |
| Lint | `eslint .` (flat config + Nuxt rules); baseline passes |
| Build | `pnpm generate` (static); baseline build output exists; CI runs generate/typecheck/lint |

Current baseline observed on 2026-12-18: `pnpm lint` pass, `pnpm typecheck` pass, `pnpm test` 20 files/139 tests pass, `pnpm test:e2e` 150 passed/36 skipped/0 failed (mobile-only skips). There are no existing focus-visibility, contrast, reduced-motion, or no-JS assertions.

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ANIM-01 | Below-fold sections reveal; reduced motion keeps content visible/unanimated; no layout shift; no-JS content readable | e2e (Playwright) | `pnpm exec playwright test tests/e2e/motion.spec.ts --project=desktop` | ❌ Wave 0 (new file) |
| ANIM-01 | Reveal uses transform/opacity only; bounding boxes stable before/after; print/PDF forces visible | e2e + manual PDF | Same + `pnpm generate:cv` smoke | ❌ Wave 0 (helpers/assertions) |
| ANIM-02 | Visible `:focus-visible` ring on nav/buttons/cards; focus not obscured by fixed navbar; hover/active states; no `outline-none` without replacement | e2e + manual keyboard | `pnpm exec playwright test tests/e2e/motion.spec.ts --project=desktop` | ❌ Wave 0 (new assertions) |
| ANIM-02 | Reduced-motion users still get readable pages; infinite animations stopped | e2e reduced-motion project | `pnpm exec playwright test tests/e2e/motion.spec.ts --project=reduced-motion` | ❌ Wave 0 (new project) |
| ANIM-03 | Tokens/type/contrast unified; `font-mona` gone; `--font-muted`/`--font-placeholder` pass AA; EN/DE parity at desktop/mobile; no horizontal overflow | e2e + computed-style assertions | `pnpm exec playwright test tests/e2e/motion.spec.ts --project=desktop` and `--project=mobile` | ⚠️ Partial (existing 150 e2e cover render/overflow, not focus/contrast/parity metrics) |
| ANIM-03 | Print/PDF neutralizes reveal/animations; CV PDF still complete | e2e/PDF smoke + manual | `pnpm generate && pnpm generate:cv` + existing PDF size/header assertions | ❌/partial (existing PDF test checks size/header, not reveal state) |

### Sampling Rate

- **Per task commit:** `pnpm lint && pnpm typecheck && pnpm test` (fast feedback; lint/typecheck/test).
- **Per wave merge:** `pnpm generate && pnpm test:e2e` (static output + all projects).
- **Phase gate:** Full suite green before `/gsd:verify-work`, including `pnpm generate:cv` and a PDF smoke check; plus manual reduced-motion/keyboard/print checks.

### Wave 0 Gaps

- [ ] `tests/e2e/motion.spec.ts` — ANIM-01/02/03 behavior (reveal, reduced motion, focus ring/obscured, hover/active, CLS/rect stability, EN/DE parity, print).
- [ ] `playwright.config.ts` — add `reduced-motion` project (`use: { reducedMotion: 'reduce' }`) and a `no-js` project (`use: { javaScriptEnabled: false }`), or use per-test `test.use`.
- [ ] `tests/e2e/helpers/a11y.ts` — helpers: computed focus-ring detection, contrast calculation, layout-shift/rect stability, forced-visible assertions.
- [ ] `app/directives/reveal.ts`, `app/plugins/reveal.ts`, `app/assets/style/motion.css` — implementation prerequisite for ANIM-01.
- [ ] Translation keys for new a11y labels (`global.scroll_to_top`, language menu open/close, "Go to …") in EN/DE message files.
- [ ] CI/order: add `pnpm generate` before `pnpm test:e2e` (or `pretest:e2e`), and optionally an e2e job in `.github/workflows/build.yml`.
- [ ] Optional: `@axe-core/playwright` or similar scanner — only after the package-legitimacy gate; not required for the minimum phase.

**If no gaps:** Not applicable; the existing suite does not cover the new motion/focus/contrast/reduced-motion behaviors.

### Manual / Exploratory Checks (not fully automatable)

- OS/browser reduce-motion enabled (macOS/Windows/iOS/Android) across EN/DE desktop/mobile.
- Keyboard-only tab order: skip/nav/hero/cta/cards/footer/language/scroll-top; visible ring at every stop; no focus under fixed navbar.
- 200% zoom / 320px width: no horizontal overflow, no clipped rings, readable text.
- Forced colors / high contrast: focus outline and text remain visible; gradient text not invisible.
- Print/PDF: CV sections complete, no reveal-hidden content, no animations.
- Screen reader (VoiceOver/NVDA): language toggle state labels, focus order, animated status announced sensibly (static under reduce).
- View Transitions route changes with and without reduce motion; no double fade/delay.

## Security Domain

> The phase adds no authentication, session, cryptography, or server-side business logic. The static site and existing Phase 7 AI/contact endpoints remain the security surface. `security_enforcement` is enabled in `.planning/config.json`, so this section is included.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|------------------|
| V2 Authentication | No | No auth in this static phase; do not add client-side auth assumptions |
| V3 Session Management | No | No server sessions; color-mode preference is non-sensitive localStorage |
| V4 Access Control | No | Static prerendered routes; no server authorization changes |
| V5 Input Validation | Yes | Existing Zod schemas/allowlists for content, AI requests, and contact links; new directives must not interpolate untrusted attributes into HTML/script |
| V6 Cryptography | No | No new crypto; existing server-only runtimeConfig keys remain server-only |

### Known Threat Patterns for Nuxt 4 Static Portfolio

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| XSS via rendered Markdown/raw HTML | Tampering/Information Disclosure | Keep content trust boundary (curated/imported content); avoid `v-html`/`innerHTML` for user input; rely on Nuxt Content/MDC rendering; do not add a raw HTML passthrough for new fields |
| Open redirect via external project links | Tampering/Information Disclosure | Existing `safeHref`/http(s)/mailto/tel checks in Social/Detail; keep allowlists and `rel="noopener noreferrer"` for `target="_blank"` |
| PII leakage via new a11y labels/content | Information Disclosure | Do not put phone/email/private details into labels or motion attributes; reuse existing contact allowlist; phone remains off by default |
| Prompt injection / AI endpoint abuse | Tampering/Information Disclosure | Phase 7 guardrails/rate limiting/citation allowlist; motion changes must not add client-side fetch or bypass server validation |
| Supply-chain compromise via new packages | Tampering | `pnpm install --frozen-lockfile`; no new runtime deps in this phase; if a scanner is added, run the legitimacy gate and prefer maintained packages |
| Clickjacking/iframing | Spoofing | No new frames/embedded widgets; if security headers are added later, ensure CSP does not break inline fonts/styles/self-hosted assets |

**Standard controls:** keep private API keys in `runtimeConfig`/server handlers; avoid `eval`/dynamic script injection; prefer CSS/attribute-based behavior over string-built HTML; validate any new URL/link scheme at the boundary. The motion/design changes themselves introduce no new injection surface.

## Sources

### Primary (HIGH confidence)
- Nuxt Docs, "Transitions" (v4): page/layout transitions, single-root requirement, View Transitions API experimental, disable per route/global — https://nuxt.com/raw/docs/4.x/getting-started/transitions.md
- Nuxt UI v4.13.1 Button docs: theme includes `focus-visible:outline-3`, active/hover/visited states — https://ui.nuxt.com/docs/components/button
- Nuxt UI module source (`node_modules/@nuxt/ui/dist/module.mjs:121-137`): auto-adds `@nuxt/fonts` and `@nuxtjs/color-mode` unless disabled
- Nuxt View Transitions client plugin (`node_modules/nuxt/dist/app/plugins/view-transitions.client.js:33`): skips when `prefers-reduced-motion: reduce` unless mode is `"always"`
- Tailwind CSS Docs, "Animation": `motion-safe`/`motion-reduce` variants — https://tailwindcss.com/docs/animation
- MDN, `prefers-reduced-motion`; IntersectionObserver (`threshold`, `rootMargin`); View Transition API — https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion; https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver; https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API
- WAI WCAG 2.2 Understanding: 2.2.2 Pause, Stop, Hide (A); 2.3.3 Animation from Interactions (AAA); 2.4.7 Focus Visible (AA); 2.4.11 Focus Not Obscured (Minimum) (AA) — https://www.w3.org/WAI/WCAG22/Understanding/
- web-features/caniuse: scroll-driven animations support (Chrome/Edge 115, Safari 26, Firefox 159 Oct 2026; ~90.07% global) — https://web-platform-dx.github.io/web-features-explorer/features/scroll-driven-animations/ ; https://caniuse.com/mdn-css_properties_animation-timeline_view
- web.dev: same-document view transitions Baseline Newly Available (Oct 2025) — https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available

### Secondary (MEDIUM confidence)
- `.planning/phases/05.1-design-polish-e2e/05.1-SUMMARY.md`: prior design polish and 45-playwright/105-Vitest baseline context (superseded by current 150 e2e/139 Vitest).
- `.planning/codebase/STACK.md`/`STRUCTURE.md`/`TESTING.md`: useful orientation but stale (mentions Quasar/my-canvas/old versions); do not use for current stack decisions.
- Current repo observations: `package.json`, `nuxt.config.ts`, `playwright.config.ts`, `vitest.config.ts`, built `.output/public` assets, `node_modules` typings/source.

### Tertiary (LOW confidence)
- Training knowledge for general CSS/WCAG patterns; not relied on for critical version/support claims. Browser-support numbers come from the primary/cited sources above.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - versions read from `package.json`/lockfile and verified with `npm view`; Nuxt UI auto-module behavior read from module source.
- Architecture: HIGH - directive/CSS/state design derived from the actual app; Nuxt/Vue/Tailwind behavior documented.
- Pitfalls: MEDIUM-HIGH - in-repo defects are verified; browser support/fallback details are MEDIUM and should be rechecked on target browsers.
- Validation: HIGH - commands and baseline results were executed (`lint`, `typecheck`, 139 Vitest tests, 150 Playwright passes/36 skipped).
- Security: MEDIUM - phase adds no security-sensitive code; existing endpoint/content controls reviewed at a high level.

**Research date:** 2026-12-18
**Valid until:** 2027-01-17 for stable stack/architecture claims (30 days); 2026-12-25 for fast-moving scroll-driven/Baseline claims (7 days) because Firefox 159/Baseline status is recent.

**Recommended implementation order:** (1) motion directive/CSS + reduced-motion/print guards; (2) focus/a11y fixes and i18n labels; (3) token/contrast/typography/component polish; (4) tests/CI and manual matrix. Keep each step independently revertable and verify `pnpm lint && pnpm typecheck && pnpm test && pnpm generate && pnpm test:e2e` before the phase gate.