---
status: testing
phase: 10-design-refresh-content
source: [10-VERIFICATION.md]
started: 2026-12-25T23:26:30Z
updated: 2026-12-25T23:26:30Z
---

## Current Test

number: 1
name: Theme Variants Visual & WCAG AA Contrast Check (DSGN-04)
expected: |
  Switch through `neo`, `light`, and `dark` in `ThemePicker.vue` across desktop and mobile. Confirm appearance, focus rings, and text contrast (especially `text-dimmed` on `neo`/`dark`, and note the `AnimatedBackground.vue` cascade bug where `html.light` overrides `html[data-theme="light"]` aurora).
awaiting: user response

## Tests

### 1. Theme Variants Visual & WCAG AA Contrast Check (DSGN-04)
expected: Switch through `neo`, `light`, and `dark` in `ThemePicker.vue` across desktop and mobile. Confirm appearance, focus rings, and text contrast (especially `text-dimmed` on `neo`/`dark`, and note the `AnimatedBackground.vue` cascade bug on `light` aurora).
result: [pending]

### 2. 768px `/de` Chrome↔Navbar Spacing
expected: Inspect `/de` at 768px with `discovery-tour` enabled and disabled to confirm visual balance and zero overlap now that search + command palette triggers collapse below `lg`.
result: [pending]

### 3. Mobile Toast→Dialog Start Transition (375×812)
expected: With `discovery-tour` enabled and fresh `localStorage`, tap Start on the mobile invite toast and confirm no residual toast frame or overlap appears behind the tour dialog on `/en` and `/de`.
result: [pending]

### 4. Command Palette & Typography / CV Print Review
expected: Open Cmd/Ctrl+K to inspect the redesigned grouped palette across themes (note H-02 duplicate Cmd/Ctrl+K shortcut with `UContentSearch`); spot-check computed typography (`UToast` title 16px/600, `UTooltip` 12px/600, `UButton` 400 weight); inspect `/en/cv` and `/de/cv` on screen and in print preview.
result: [pending]

### 5. UI-SPEC Backstop States
expected: Acknowledge or verify the 13 `verification: backstop` edge-state items carried from `10-UI-SPEC.md`.
result: [pending]

## Summary

total: 5
passed: 0
issues: 0
pending: 5
skipped: 0
blocked: 0

## Gaps
