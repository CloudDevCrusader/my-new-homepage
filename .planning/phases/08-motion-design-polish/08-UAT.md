---
status: testing
phase: 08-motion-design-polish
source: 08-01-SUMMARY.md, 08-02-SUMMARY.md, 08-03-SUMMARY.md
started: 2026-12-22T12:48:00+01:00
updated: 2026-12-22T12:48:00+01:00
---

## Current Test
<!-- OVERWRITE each test - shows where we are -->

number: 1
name: Print / PDF Visual Override
expected: |
  Open Print Preview (or print to PDF) on `/en`, `/en/about`, and `/en/cv`. Every section—including below-the-fold scroll-reveal sections (Skills, Experience Teaser, Projects, Certifications)—renders at full opacity with no invisible blocks, no transform offset, and no loading/route mask overlays.
awaiting: user response

## Tests

### 1. Print / PDF Visual Override
expected: Open Print Preview (or print to PDF) on `/en`, `/en/about`, and `/en/cv`. Every section—including below-the-fold scroll-reveal sections (Skills, Experience Teaser, Projects, Certifications)—renders at full opacity with no invisible blocks, no transform offset, and no loading/route mask overlays.
result: [pending]

### 2. LanguageToggle Focus-Paused Auto-Hide & Escape Keyboard Behavior
expected: On `/en`, tab to or hover over the language switcher in the top-right corner. The 3-second auto-collapse pauses while focused or hovered. Once collapsed behind the chevron button, open the menu with Enter/Space, verify visible focus rings on the trigger and menu links, press Escape, and confirm the menu closes and focus returns directly to the trigger button.
result: [pending]

### 3. Manual Accessibility & Reduced-Motion Visual Matrix
expected: Tab through interactive controls on `/en` and `/en/works` using only the keyboard (navbar links, project cards, CTA buttons, social links, language switch, footer links, and scroll-to-top once scrolled). Confirm 2px focus rings are clearly legible against the active theme colors, nothing is hidden behind the fixed navbar when focused, and enabling `prefers-reduced-motion: reduce` (or Windows/OS forced-colors) keeps everything crisp and non-animated.
result: [pending]

### 4. Experience Page Timeline List & Reveal Behavior
expected: Visit `/en/experience` and `/de/experience`. Confirm the full experience timeline list renders (rather than an empty-state fallback) and scrolls/reveals cleanly without layout shift, while the Home page Experience Teaser still shows 3 compact items without nested reveals.
result: [pending]

### 5. SSR-safe v-reveal directive: optional numeric/object delay and threshold binding, reduced-motion early return, --reveal-delay custom property, one observer per element in a WeakMap, disconnected on unmounted, pending class only after a below-fold callback
expected: SSR-safe v-reveal directive: optional numeric/object delay and threshold binding, reduced-motion early return, --reveal-delay custom property, one observer per element in a WeakMap, disconnected on unmounted, pending class only after a below-fold callback
result: pass
source: automated
coverage_id: 08-01:D1

### 6. Universal Nuxt plugin registering v-reveal plus motion.css pending/in states, reduced-motion block and print override, imported from main.css
expected: Universal Nuxt plugin registering v-reveal plus motion.css pending/in states, reduced-motion block and print override, imported from main.css
result: pass
source: automated
coverage_id: 08-01:D2

### 7. SSR/no-JS visibility: no pending class and opacity 1/transform none with JavaScript disabled, and no hidden below-the-fold content in initial HTML
expected: SSR/no-JS visibility: no pending class and opacity 1/transform none with JavaScript disabled, and no hidden below-the-fold content in initial HTML
result: pass
source: automated
coverage_id: 08-01:D3

### 8. Single tracer usage in home/Skills.vue, animation.css deletion, its import removed from main.css, and zero data-animate/signature/list consumers
expected: Single tracer usage in home/Skills.vue, animation.css deletion, its import removed from main.css, and zero data-animate/signature/list consumers
result: pass
source: automated
coverage_id: 08-01:D4

### 9. Global focus-visible contract in main.css: :where() 2px solid ring with 2px offset from --focus-ring, forced-colors 3px Highlight block, scroll-padding-block 6rem, and the .focus-inset-ring utility for clipped ancestors
expected: Global focus-visible contract in main.css: :where() 2px solid ring with 2px offset from --focus-ring, forced-colors 3px Highlight block, scroll-padding-block 6rem, and the .focus-inset-ring utility for clipped ancestors
result: pass
source: automated
coverage_id: 08-02:D1

### 10. ImportedList replaces the removed focus-visible:outline-none with a focus-inset-ring card link and a translated global.project_link accessible name
expected: ImportedList replaces the removed focus-visible:outline-none with a focus-inset-ring card link and a translated global.project_link accessible name
result: pass
source: automated
coverage_id: 08-02:D2

### 11. ScrollToTop leaves the tab order when hidden (tabindex -1, opacity 0, pointer-events none) and chooses instant vs smooth at the click handler from the reduced-motion preference
expected: ScrollToTop leaves the tab order when hidden (tabindex -1, opacity 0, pointer-events none) and chooses instant vs smooth at the click handler from the reduced-motion preference
result: pass
source: automated
coverage_id: 08-02:D3

### 12. LanguageToggle auto-collapse still fires after 3s, uses the translated Open/Close language menu labels and keeps aria-expanded correct
expected: LanguageToggle auto-collapse still fires after 3s, uses the translated Open/Close language menu labels and keeps aria-expanded correct
result: pass
source: automated
coverage_id: 08-02:D4

### 13. Navbar exposes aria-current="page" on the active item and replaces transition-all with targeted transitions, with inset rings on the links inside the overflow-hidden SpotlightButton
expected: Navbar exposes aria-current="page" on the active item and replaces transition-all with targeted transitions, with inset rings on the links inside the overflow-hidden SpotlightButton
result: pass
source: automated
coverage_id: 08-02:D6

### 14. Availability ping and SpotlightButton spinner use motion-safe:animate-* plus motion-reduce:animate-none, and the SpotlightButton hover uses opacity/transform instead of height
expected: Availability ping and SpotlightButton spinner use motion-safe:animate-* plus motion-reduce:animate-none, and the SpotlightButton hover uses opacity/transform instead of height
result: pass
source: automated
coverage_id: 08-02:D7

### 15. en/de global.json carry the seven new accessibility keys with matching key sets and the exact English strings the e2e queries
expected: en/de global.json carry the seven new accessibility keys with matching key sets and the exact English strings the e2e queries
result: pass
source: automated
coverage_id: 08-02:D8

### 16. motion.spec.ts gains five behavioral specs: focus rings on nav/card/button/footer, obscured focus vs the fixed navbar, hover/active colour without layout shift, motion guards, and the scroll-to-top spy under both preferences
expected: motion.spec.ts gains five behavioral specs: focus rings on nav/card/button/footer, obscured focus vs the fixed navbar, hover/active colour without layout shift, motion guards, and the scroll-to-top spy under both preferences
result: pass
source: automated
coverage_id: 08-02:D9

### 17. main.css token pass: self-referential --color-secondary/--color-card/--color-card-hover aliases replaced with real surfaces; --font-muted #a0a0a0 and --font-placeholder #9e9e9e with light-theme and print variants
expected: main.css token pass: self-referential --color-secondary/--color-card/--color-card-hover aliases replaced with real surfaces; --font-muted #a0a0a0 and --font-placeholder #9e9e9e with light-theme and print variants
result: pass
source: automated
coverage_id: 08-03:D1

### 18. Reduced-motion View Transition neutralization and design-scale comments in main.css
expected: Reduced-motion View Transition neutralization and design-scale comments in main.css
result: pass
source: automated
coverage_id: 08-03:D2

### 19. ProfilePicture/CTA use the font-newsreader display face instead of the undefined font-mona utility
expected: ProfilePicture/CTA use the font-newsreader display face instead of the undefined font-mona utility
result: pass
source: automated
coverage_id: 08-03:D3

### 20. Social.vue uses the translated global.social_go_to name, marks the icon aria-hidden and narrows the transition to color
expected: Social.vue uses the translated global.social_go_to name, marks the icon aria-hidden and narrows the transition to color
result: pass
source: automated
coverage_id: 08-03:D4

### 21. AssistantDrawer streaming mask: decorative aria-hidden/pointer-events-none layer plus a polite live region outside it, static under reduced motion, no new i18n keys
expected: AssistantDrawer streaming mask: decorative aria-hidden/pointer-events-none layer plus a polite live region outside it, static under reduced motion, no new i18n keys
result: pass
source: automated
coverage_id: 08-03:D5

### 22. New client-only route-loading plugin (page:start/page:finish/app:error) and app.vue's non-blocking print-hidden mask with the same split, inside NuxtLayout
expected: New client-only route-loading plugin (page:start/page:finish/app:error) and app.vue's non-blocking print-hidden mask with the same split, inside NuxtLayout
result: pass
source: automated
coverage_id: 08-03:D6

### 23. ExperienceTeaser root gets one v-reveal (data-reveal=experience-teaser) and passes :reveal=false to the timeline so no reveal nests
expected: ExperienceTeaser root gets one v-reveal (data-reveal=experience-teaser) and passes :reveal=false to the timeline so no reveal nests
result: pass
source: automated
coverage_id: 08-03:D7

### 24. Projects root gets one v-reveal (data-reveal=projects)
expected: Projects root gets one v-reveal (data-reveal=projects)
result: pass
source: automated
coverage_id: 08-03:D8

### 25. Certifications root gets one v-reveal (data-reveal=certifications)
expected: Certifications root gets one v-reveal (data-reveal=certifications)
result: pass
source: automated
coverage_id: 08-03:D9

### 26. Detail content wrapper gets one v-reveal (data-reveal=detail) around images + prose without prose/card reveals
expected: Detail content wrapper gets one v-reveal (data-reveal=detail) around images + prose without prose/card reveals
result: pass
source: automated
coverage_id: 08-03:D11

### 27. motion.spec.ts gains the five-section application test (below-the-fold precondition, opacity 0 before scroll, opacity 1 after, unchanged document-space box), the hero/intro no-scroll negative assertion, and a reduced-motion visibility branch
expected: motion.spec.ts gains the five-section application test (below-the-fold precondition, opacity 0 before scroll, opacity 1 after, unchanged document-space box), the hero/intro no-scroll negative assertion, and a reduced-motion visibility branch
result: pass
source: automated
coverage_id: 08-03:D12

## Summary

total: 27
passed: 23
issues: 0
pending: 4
skipped: 0
blocked: 0

## Gaps

[none yet]
