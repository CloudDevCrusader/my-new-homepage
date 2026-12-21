---
phase: quick-261218-tvb
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - markuswagner.cloud/app/components/layout/AnimatedBackground.vue
  - markuswagner.cloud/app/app.vue
  - markuswagner.cloud/app/assets/style/main.css
  - markuswagner.cloud/tests/e2e/background.spec.ts
autonomous: true
requirements: [QUICK-261218-tvb]

estimate:
  tokens: 45000
  raw_tokens: 45000
  tasks: 2
  confidence: low

must_haves:
  truths:
    - "The page background visibly changes over time (slow aurora blobs drifting) on every page, without any JS animation loop"
    - "The background covers the full viewport at all scroll positions and on every viewport size (375x812 mobile, 1280x800 desktop, 3440x1440 ultrawide, 2560x1440 at deviceScaleFactor 2) with no horizontal overflow"
    - "Each of the 5 themes (dracula, emerald, nord, sunset, daylight) gets its own aurora palette; daylight stays light and readable"
    - "Under prefers-reduced-motion the background is static (animation-name none); in print it is not rendered"
    - "The background is decorative: aria-hidden, pointer-events none, never covers content or intercepts clicks"
  artifacts:
    - path: markuswagner.cloud/app/components/layout/AnimatedBackground.vue
      provides: "Fixed, decorative, CSS-animated aurora + dot-pattern background layer (auto-imported as LayoutAnimatedBackground)"
    - path: markuswagner.cloud/tests/e2e/background.spec.ts
      provides: "Playwright coverage: animation, viewport coverage after scroll, themes, reduced-motion, print, overflow"
  key_links:
    - from: markuswagner.cloud/app/app.vue
      to: markuswagner.cloud/app/components/layout/AnimatedBackground.vue
      via: "<LayoutAnimatedBackground /> replaces the absolute-positioned <DotPattern> line"
    - from: markuswagner.cloud/app/components/layout/AnimatedBackground.vue
      to: markuswagner.cloud/app/assets/style/main.css
      via: "--theme-aurora-1/2/3 + --theme-aurora-opacity custom properties set per html[data-theme]"
---

<objective>
Rework the site background so it is animated (slow, visibly shifting aurora blobs over the existing dot pattern) and renders correctly on every display: all viewport sizes, high-DPI, iOS Safari dynamic toolbars, all 5 themes, reduced-motion and print.

Current state (diagnosed): `markuswagner.cloud/app/app.vue` line ~51 renders `<DotPattern class="absolute inset-0 -z-10 size-full ...">`. Because `html, body, #__nuxt` are forced to `height: 100% !important` (main.css ~line 172), the absolutely positioned layer is only one viewport tall — it scrolls away and leaves the rest of long pages bare. It is also completely static.

Purpose: a living, theme-aware atmosphere that never breaks layout on any device.
Output: new `LayoutAnimatedBackground` component, per-theme aurora tokens in main.css, app.vue wiring, new Playwright spec.
</objective>

<execution_context>
@~/.gemini/antigravity/gsd-core/workflows/execute-plan.md
@~/.gemini/antigravity/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@markuswagner.cloud/app/app.vue
@markuswagner.cloud/app/components/DotPattern.vue
@markuswagner.cloud/app/assets/style/main.css
@markuswagner.cloud/app/utils/themes.ts
@markuswagner.cloud/tests/e2e/themes.spec.ts
@markuswagner.cloud/playwright.config.ts

Key facts for the executor:
- Themes: `ThemeId = 'dracula' | 'emerald' | 'nord' | 'sunset' | 'daylight'`, applied as `html[data-theme=...]`; daylight also sets `html.light`, others `html.dark`. Per-theme tokens live in main.css blocks `html[data-theme="dracula"]` (~L80), `emerald` (~L100), `nord` (~L112), `sunset` (~L132), `html.light, html[data-theme="daylight"]` (~L145). Existing token pattern: `--theme-dot-fill`, `--theme-spotlight`.
- themes.spec.ts asserts `getComputedStyle(document.body).backgroundColor` differs between nord and daylight — the body background color must stay a solid theme color; do NOT set a background-image/gradient on html/body.
- Playwright projects: `desktop` (1280x800) and `mobile` (375x812) run every spec; `reduced-motion` and `no-js` only match motion.spec.ts. E2E serves `.output/public`, so `pnpm generate` must run before playwright.
- Components under `app/components/layout/` auto-import with the `Layout` prefix (e.g. LayoutNavbar, LayoutFooter).
- Working tree has many pre-existing staged, unrelated changes. Commit ONLY this plan's files with an explicit pathspec (see Task 2). Never `git commit -a`, never commit the whole index.
</context>

<tasks>

<task type="tracer">
  <name>Task 1: Fixed, theme-aware animated aurora background wired end-to-end</name>
  <files>markuswagner.cloud/app/components/layout/AnimatedBackground.vue, markuswagner.cloud/app/app.vue, markuswagner.cloud/app/assets/style/main.css, markuswagner.cloud/tests/e2e/background.spec.ts</files>
  <action>
1. Create `markuswagner.cloud/app/components/layout/AnimatedBackground.vue` (no script logic needed; template + scoped or plain `<style>`). Root element: a `div` with `data-animated-background`, `aria-hidden="true"`, classes/styles giving `position: fixed; top: 0; left: 0; right: 0; height: 100vh; height: 100lvh` (lvh declared after vh as progressive fallback so the layer always covers the LARGE viewport on iOS Safari/Android when the toolbar collapses — no gap at the bottom), `z-index: -10`, `pointer-events: none`, `overflow: hidden`, `contain: strict`, and `print:hidden` (Tailwind) plus a `@media print { display: none !important }` rule as belt-and-braces. Do NOT use `background-attachment: fixed` anywhere (broken/janky on iOS) — fixed positioning of the layer replaces it.
2. Inside the root render three blob `div`s, each with `data-aurora-blob` and a distinct class (blob-1/2/3). Each blob: `position: absolute`, sized in `vmax` (e.g. 60vmax–75vmax square) so coverage scales identically on portrait phones, 16:9 and 21:9 ultrawide/4K; positioned at different corners with negative offsets (e.g. top -20vmax left -15vmax; bottom -25vmax right -20vmax; centre-ish); `border-radius: 50%`; `background: radial-gradient(circle at center, var(--theme-aurora-N) 0%, transparent 65%)` (soft edge via gradient falloff — no `filter: blur()`, which is expensive on large layers and high-DPI); `opacity: var(--theme-aurora-opacity)`; `will-change: transform`. Animate ONLY `transform` (translate3d + scale + small rotate) with CSS `@keyframes` named `aurora-drift-1/2/3`, durations 28s / 36s / 44s, `ease-in-out`, `infinite`, `alternate`, staggered negative `animation-delay` so it is mid-motion on first paint. Movement amplitude roughly 8–15vmax so the change is clearly visible but calm. No JS, no requestAnimationFrame.
3. Above the blobs (still inside the fixed root) render the existing `<DotPattern>` component with classes `absolute inset-0 size-full fill-[var(--theme-dot-fill)] [mask-image:radial-gradient(white,transparent_85%)]` — reusing DotPattern keeps the current texture; because it now lives inside the fixed layer it covers every scroll position.
4. Reduced motion: inside the component styles add `@media (prefers-reduced-motion: reduce) { [data-aurora-blob] { animation: none !important; } }` and also apply Tailwind `motion-reduce:animate-none` on each blob — blobs stay as a static gradient composition.
5. In `markuswagner.cloud/app/assets/style/main.css` add per-theme tokens next to each existing `--theme-dot-fill` declaration: `--theme-aurora-1`, `--theme-aurora-2`, `--theme-aurora-3` (rgb with alpha) and `--theme-aurora-opacity`. Palettes: dracula purple rgb(189 147 249) / pink rgb(255 121 198) / cyan rgb(139 233 253); emerald rgb(16 185 129) / teal rgb(45 212 191) / lime rgb(163 230 53); nord frost rgb(136 192 208) / rgb(129 161 193) / aurora purple rgb(180 142 173); sunset amber rgb(251 191 36) / orange rgb(251 146 60) / rose rgb(251 113 133); daylight (in the `html.light, html[data-theme="daylight"]` block) violet rgb(124 58 237) / sky rgb(56 189 248) / pink rgb(244 114 182). Use alphas ~0.35–0.5 for dark themes with `--theme-aurora-opacity: 0.55`, and lower intensity for daylight (alphas ~0.18–0.25, `--theme-aurora-opacity: 0.6`) so text contrast (motion.spec 4.5:1 muted-token checks) is unaffected. Also give the plain `html.dark` block a fallback set equal to dracula so the layer is never empty. Inside the existing `@media print` block nothing extra is required beyond the component rule. Add a short comment header ("Animated background tokens") above the token additions only once — no ad-hoc spacing/radius values (respect the design-scale comment near L563).
6. In `markuswagner.cloud/app/app.vue` replace the single `<DotPattern class="absolute inset-0 -z-10 ...">` line with `<LayoutAnimatedBackground />`, placed as the FIRST child inside `<UApp>` (before LayoutScrollToTop) so it paints beneath everything in DOM order too. Keep it outside `<ClientOnly>` so it is SSR/prerendered and works without JS.
7. Create `markuswagner.cloud/tests/e2e/background.spec.ts` with the tracer test "animated background covers the viewport after scrolling": goto `/en` (waitUntil networkidle), locate `[data-animated-background]`; assert `aria-hidden="true"`, computed `position` is `fixed`, `pointer-events` is `none`; scroll to page bottom (`window.scrollTo(0, document.body.scrollHeight)` on the scrolling element — note html/body are height:100%, so scroll whichever of `document.scrollingElement`/`#__nuxt`/`body` actually scrolls; scroll both window and `document.scrollingElement`), then assert the element's `getBoundingClientRect()` has top <= 0, left <= 0, width >= innerWidth, height >= innerHeight; assert the first `[data-aurora-blob]` has computed `animationName` not `none` and parsed `animationDuration` >= 20s.
  </action>
  <verify>
    <automated>pnpm --dir markuswagner.cloud lint && pnpm --dir markuswagner.cloud typecheck && pnpm --dir markuswagner.cloud generate && pnpm --dir markuswagner.cloud exec playwright test tests/e2e/background.spec.ts tests/e2e/themes.spec.ts</automated>
  </verify>
  <done>Lint and typecheck green; generate succeeds; background.spec tracer test passes on desktop and mobile projects; themes.spec still passes. `grep -c "LayoutAnimatedBackground" markuswagner.cloud/app/app.vue` [HEAD=0 EXPECT==1] and `grep -c "<DotPattern" markuswagner.cloud/app/app.vue` [HEAD=1 EXPECT==0].</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Every-display, every-theme, reduced-motion and print coverage; scoped commit</name>
  <files>markuswagner.cloud/tests/e2e/background.spec.ts, markuswagner.cloud/app/components/layout/AnimatedBackground.vue, markuswagner.cloud/app/assets/style/main.css</files>
  <behavior>
    - Viewports: for each of 375x812, 1280x800, 3440x1440 and 2560x1440 with deviceScaleFactor 2 (use `test.use`/a new browser context per size inside a describe loop), on `/en` the background rect covers the viewport (top<=0, left<=0, width>=innerWidth, height>=innerHeight) and `document.documentElement.scrollWidth <= window.innerWidth` (blobs never cause horizontal scroll).
    - Long page: on `/en/cv`, after scrolling to the bottom, the background rect still covers the viewport.
    - Themes: for each ThemeId (dracula, emerald, nord, sunset, daylight) — set via the theme picker (`theme-picker-trigger` / `theme-option-${id}` test ids, same helper shape as themes.spec.ts) — `getComputedStyle(document.documentElement).getPropertyValue('--theme-aurora-1').trim()` is non-empty, and the set of 5 values contains 5 distinct strings; first blob `backgroundImage` contains `radial-gradient`.
    - Reduced motion: after `page.emulateMedia({ reducedMotion: 'reduce' })` and reload, every `[data-aurora-blob]` has computed `animationName` === `none`; with `no-preference` it is not `none`.
    - Print: after `page.emulateMedia({ media: 'print' })`, `[data-animated-background]` computed `display` is `none`.
    - Non-blocking: `document.elementFromPoint(innerWidth/2, innerHeight/2)` is not inside `[data-animated-background]`.
  </behavior>
  <action>
Extend `markuswagner.cloud/tests/e2e/background.spec.ts` with the behaviours above (write them first, run, and fix the component/CSS from Task 1 until green — e.g. if ultrawide reveals uncovered corners increase blob vmax size/offsets; if scrollWidth overflows ensure the fixed root keeps `overflow: hidden` and no blob escapes via `contain: strict`). Skip theme-picker tests on the `no-js` project name for consistency with themes.spec.ts (that project does not match this spec, but guard anyway). Keep each test independent (fresh `page.goto`). Do not modify themes.spec.ts or motion.spec.ts.

Then run the full verify below. Finally commit ONLY this task's files with an explicit pathspec from the repo root — the index contains many unrelated staged changes that must NOT be included: run `git commit -m "feat(quick-261218-tvb): animated theme-aware background that covers every display" -- markuswagner.cloud/app/components/layout/AnimatedBackground.vue markuswagner.cloud/app/app.vue markuswagner.cloud/app/assets/style/main.css markuswagner.cloud/tests/e2e/background.spec.ts` (add the new files first with `git add <those paths>` only). Do not use `git commit -a`, `git add -A`, or `git add .`. If app.vue or main.css already had unrelated staged hunks before this task, check `git diff --cached -- <file>` beforehand; if foreign hunks exist in those two files, stop and report rather than committing them.
  </action>
  <verify>
    <automated>pnpm --dir markuswagner.cloud lint && pnpm --dir markuswagner.cloud typecheck && pnpm --dir markuswagner.cloud test && pnpm --dir markuswagner.cloud generate && pnpm --dir markuswagner.cloud exec playwright test tests/e2e/background.spec.ts tests/e2e/themes.spec.ts tests/e2e/motion.spec.ts</automated>
  </verify>
  <done>All background.spec behaviours pass on desktop + mobile projects; themes.spec and motion.spec (incl. reduced-motion, no-js, print and 4.5:1 contrast checks) still pass; Vitest green; one commit contains exactly the 4 listed files (`git show --stat HEAD` lists only them).</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| none new | Pure presentational CSS/Vue change; no user input, network, or data handling |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-261218tvb-01 | Denial of Service | AnimatedBackground.vue (GPU/CPU cost on low-end/high-DPI devices) | low | mitigate | transform-only keyframes, gradient falloff instead of filter: blur, contain: strict, no JS loop; static under prefers-reduced-motion |
| T-261218tvb-02 | Spoofing (UI redress) | Fixed full-viewport layer | low | mitigate | z-index -10 + pointer-events none + aria-hidden; e2e asserts elementFromPoint never hits the layer |
| T-261218tvb-SC | Tampering | npm/pip/cargo installs | high | mitigate | No package installs in this plan; any added dependency requires the legitimacy gate |
</threat_model>

<verification>
- `pnpm --dir markuswagner.cloud lint`, `typecheck`, `test` green
- `pnpm --dir markuswagner.cloud generate` then playwright background/themes/motion specs green
- Manual sanity (optional): `pnpm --dir markuswagner.cloud dev`, watch the blobs drift; toggle themes; DevTools rendering → emulate prefers-reduced-motion
</verification>

<success_criteria>
Background visibly animates, covers the full viewport at every scroll position and viewport size including ultrawide and high-DPI, adapts to all 5 themes, is static with reduced motion, absent in print, and the commit contains only the 4 task files.
</success_criteria>

<output>
Create `.planning/quick/261218-tvb-rework-background-to-change-animated-and/261218-tvb-SUMMARY.md` when done
</output>
