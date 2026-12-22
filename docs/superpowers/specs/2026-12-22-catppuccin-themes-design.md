# Catppuccin Themes Design

## Intent & Scope

Keep **Dracula** as the default theme and replace the four non-default themes (`emerald`, `nord`, `sunset`, `daylight`) with the four official Catppuccin flavors:

| Theme ID | Display Label (`en` / `de`) | Mode | Primary Accent (Nuxt UI) | Swatches |
| --- | --- | --- | --- | --- |
| `dracula` *(default)* | Dracula | Dark | `dracula` (`#bd93f9`) | `#bd93f9`, `#ff79c6` |
| `catppuccin-mocha` | Catppuccin Mocha | Dark | `ctp-mocha` (Mauve `#cba6f7`) | `#cba6f7`, `#f5c2e7` |
| `catppuccin-macchiato` | Catppuccin Macchiato | Dark | `ctp-macchiato` (Blue `#8aadf4`) | `#8aadf4`, `#8bd5ca` |
| `catppuccin-frappe` | Catppuccin Frappé | Dark | `ctp-frappe` (Peach `#ef9f76`) | `#ef9f76`, `#eebebe` |
| `catppuccin-latte` | Catppuccin Latte | Light | `ctp-latte` (Mauve `#8839ef`) | `#8839ef`, `#7287fd` |

## Goals, Non-Goals & Constraints

- **Goals:** Authentic Catppuccin surface palettes (`Base`/`Mantle`/`Crust`/`Surface0–2`/`Text`/`Subtext`), distinct official Catppuccin primary accents per flavor, unique aurora background palettes per flavor, WCAG AA (≥ 4.5:1) muted/placeholder contrast on every flavor, and graceful `localStorage` migration (`daylight` → `catppuccin-latte`, other removed IDs → `dracula`).
- **Non-goals:** Changing the Dracula default theme, adding a runtime accent sub-picker, or adding new npm dependencies.
- **Constraints:** Preserve print styles (`@media print`), reduced-motion rules, Nuxt UI v4 `50–950` shade scale convention (`400` used in dark mode, `500` in light mode), and full E2E coverage across desktop and mobile.

## Approaches Considered

1. **Distinct official Catppuccin accent per flavor (Selected):** Define 4 compact `@theme static` color scales (`ctp-mocha`, `ctp-macchiato`, `ctp-frappe`, `ctp-latte`) in `app/assets/style/main.css` paired with each flavor's official Catppuccin surfaces and unique aurora blobs. Keeps zero extra dependencies while making every flavor visually distinct on both controls and page atmosphere.
2. **Unified Mauve accent across all 4 flavors:** Fewer custom CSS scales, but dark flavors' primary buttons look nearly identical to each other and to Dracula (`#bd93f9`).
3. **`@catppuccin/tailwindcss` plugin:** Adds an external dependency while still requiring manual mapping to Nuxt UI's `--ui-*` tokens, `50–950` shade scales, and `--theme-aurora-*` variables.

## Changes Planned

- **`app/utils/themes.ts`**: Update `ThemeId` and `PORTFOLIO_THEMES` to Dracula + the 4 Catppuccin flavors; add legacy ID normalization (`daylight` → `catppuccin-latte`, unknown → `dracula`).
- **`app/plugins/theme.client.ts`**: Use the legacy-aware resolver when reading `localStorage` on mount (and persist migrated ID if remapped).
- **`app/assets/style/main.css`**: Replace `--color-nord-*` with `--color-ctp-{mocha,macchiato,frappe,latte}-*` scales in `@theme static`; replace `emerald`/`nord`/`sunset`/`daylight` theme blocks with the 4 Catppuccin `html[data-theme="..."]` surface/text/spotlight blocks (with `html.light, html[data-theme="catppuccin-latte"]`).
- **`app/components/layout/AnimatedBackground.vue`**: Replace `emerald`/`nord`/`sunset`/`daylight` aurora blocks with unique Catppuccin aurora palettes for Mocha, Macchiato, Frappé, and Latte.
- **`app/components/settings/ThemePicker.vue`**: Widen popover panel from `w-52` to `w-60` so `"Catppuccin Macchiato"` fits cleanly on a single line.
- **`i18n/locales/{en,de}/global.json`**: Replace theme labels with the 4 Catppuccin flavors (proper names shared across `en`/`de`).
- **`tests/e2e/themes.spec.ts` & `tests/e2e/background.spec.ts`**: Update theme lists and assertions for Dracula + all 4 Catppuccin flavors (plus legacy `daylight` migration check).
