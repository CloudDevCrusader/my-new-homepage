# pnpm Monorepo & Visual README Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unify the root Nuxt site (`markuswagner-cloud`) and `infrastructure/` (Pulumi TypeScript) into a plain pnpm workspace with a single root `pnpm-lock.yaml`, remove Turborepo, update hooks and CI, and refresh `README.md` with monorepo/Pulumi docs, images, logos, and a demo GIF.

**Architecture:** Both packages remain in place (`packages: ['.', 'infrastructure']`) under a single root `pnpm-workspace.yaml` and `pnpm-lock.yaml`, preserving Vercel and GitHub Pages root builds. Root `package.json`, `.githooks/*`, and `.github/workflows/deploy.yml` invoke `infrastructure` via `pnpm --filter infrastructure` so CI installs only Pulumi dependencies in the `pulumi` job without triggering root `postinstall` (`nuxt prepare`).

**Tech Stack:** pnpm 11 workspaces, Nuxt 4.7, Pulumi TypeScript (`@pulumi/pulumi`, `@pulumiverse/vercel`), GitHub Actions, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-23-pnpm-monorepo-design.md`

## Global Constraints

- Root package (`.`) MUST remain the Nuxt application (`markuswagner-cloud`) so Vercel (`infrastructure/vercel.ts` `installCommand`) and GitHub Pages (`pages.yml`) continue working with zero path changes.
- `infrastructure/Pulumi.yaml` MUST retain `runtime.options.packagemanager: pnpm`.
- Root `pnpm-workspace.yaml` MUST keep `shamefullyHoist: true`, `ignoreWorkspaceRootCheck: true`, `minimumReleaseAge: 2880`, and explicit pnpm 11 `allowBuilds` entries (including `protobufjs: false`).
- `turbo` MUST be completely removed from `package.json`, `.turbo` directory, `.gitignore`, `eslint.config.mjs`, and `scripts/check-leftovers.sh`.
- All existing root npm scripts (`dev`, `build`, `generate`, `lint`, `typecheck`, `test`, `test:e2e`, etc.) MUST keep their existing behavior for the Nuxt site.

## Review Focus

- **Root `postinstall` (`nuxt prepare`) during scoped `pulumi` CI installs:** Running `pnpm install --frozen-lockfile --filter infrastructure...` must install `infrastructure` dependencies cleanly from root `pnpm-lock.yaml` without failing or executing root `nuxt prepare`.
- **Conflicting `esbuild` build-script policy:** Merging `infrastructure/pnpm-workspace.yaml` (`esbuild: true`) into root (`esbuild: false`) must not break `pnpm --filter infrastructure test:unit` (Vitest) or `pnpm test`.
- **Pulumi dependency resolution in workspace layout:** `infrastructure` must resolve `@pulumi/pulumi`, `@pulumiverse/vercel`, and `vitest` via workspace `node_modules` without `infrastructure/pnpm-lock.yaml` or `infrastructure/pnpm-workspace.yaml`.
- **Recursive script safety:** Adding `typecheck:all` (`pnpm -r typecheck`) must not collide with or infinitely recurse into root `typecheck` (`tsc --noEmit`).
- **Broken or missing README assets:** Every local image/GIF path added to `README.md` must exist on disk, stay lightweight, and pass `scripts/check-leftovers.sh`.

---

### Task 1: Unify pnpm Workspace & Remove Turborepo

**Files:**
- Modify: `pnpm-workspace.yaml`
- Modify: `package.json`
- Modify: `.gitignore`
- Modify: `eslint.config.mjs`
- Modify: `scripts/check-leftovers.sh`
- Delete: `infrastructure/pnpm-workspace.yaml`
- Delete: `infrastructure/pnpm-lock.yaml`
- Remove directory: `.turbo` (untracked/local cache if present) and stale `infrastructure/node_modules` before workspace reinstall
- Regenerate: `pnpm-lock.yaml`

**Interfaces:**
- Consumes: Existing `package.json`, `infrastructure/package.json`, `pnpm-workspace.yaml`
- Produces: Unified pnpm workspace (`packages: ['.', 'infrastructure']`), single root `pnpm-lock.yaml`, root scripts `infra:typecheck`, `infra:test`, `infra:test:all`, `typecheck:all`

- [ ] **Step 1: Update root `pnpm-workspace.yaml`**

Add `packages:` (`'.'` and `'infrastructure'`) at the top of `pnpm-workspace.yaml` and add `protobufjs: false` under `allowBuilds`. Keep `shamefullyHoist: true`, `ignoreWorkspaceRootCheck: true`, `overrides`, `esbuild: false` (to be verified in Step 6), `minimumReleaseAge: 2880`, and `minimumReleaseAgeExclude`.

- [ ] **Step 2: Remove nested workspace files in `infrastructure/` and `.turbo/`**

Delete `infrastructure/pnpm-workspace.yaml`, `infrastructure/pnpm-lock.yaml`, `infrastructure/node_modules`, and `.turbo`.

- [ ] **Step 3: Update root `package.json` scripts and remove `turbo`**

Remove `"turbo": "^2.11.16"` from `devDependencies`. Add workspace scripts without changing any existing script:
- `"infra:typecheck": "pnpm --filter infrastructure typecheck"`
- `"infra:test": "pnpm --filter infrastructure test:unit"`
- `"infra:test:all": "pnpm --filter infrastructure test:all"`
- `"typecheck:all": "pnpm -r typecheck"`

- [ ] **Step 4: Remove `.turbo` references from `.gitignore`, `eslint.config.mjs`, and `scripts/check-leftovers.sh`**

Remove the `# Turborepo` / `.turbo` block from `.gitignore`, `'.turbo/**'` from `eslint.config.mjs`, and `--exclude-dir=.turbo` from `scripts/check-leftovers.sh`.

- [ ] **Step 5: Regenerate unified root `pnpm-lock.yaml` and install workspace dependencies**

Run: `pnpm install` (with Node 24)
Expected: Exit `0`, single root `pnpm-lock.yaml` updated with both `.` and `infrastructure` importers, `infrastructure/node_modules` populated with workspace symlinks, no `infrastructure/pnpm-lock.yaml` created, and no pnpm `allowBuilds` errors. (If `esbuild: false` breaks `infrastructure` Vitest in Step 6, flip `esbuild: true` in `pnpm-workspace.yaml` and re-run `pnpm install`.)

- [ ] **Step 6: Verify workspace commands, `esbuild` policy, and both packages**

Run:
```bash
pnpm --filter infrastructure typecheck
pnpm --filter infrastructure test:unit
pnpm typecheck:all
pnpm lint
pnpm test
```
Expected: All commands exit `0`; `infrastructure` unit tests pass, root Vitest suite (23 files, 165 tests) passes, `eslint .` passes with 0 errors, and `typecheck:all` executes both root and `infrastructure` `tsc --noEmit` without recursion.

- [ ] **Step 7: Verify scoped frozen-lockfile install behavior for `infrastructure`**

Run: `pnpm install --frozen-lockfile --filter infrastructure...`
Expected: Exit `0` using root `pnpm-lock.yaml` without failing or requiring root `nuxt prepare`.

- [ ] **Step 8: Commit Task 1**

Stage `pnpm-workspace.yaml`, `package.json`, `pnpm-lock.yaml`, `.gitignore`, `eslint.config.mjs`, `scripts/check-leftovers.sh`, and deletions of `infrastructure/pnpm-workspace.yaml` and `infrastructure/pnpm-lock.yaml`, then commit (`chore: unify root and infrastructure into pnpm workspace and remove turbo`).

---

### Task 2: Update Git Hooks & GitHub Actions CI (`deploy.yml`)

**Files:**
- Modify: `.githooks/pre-commit`
- Modify: `.githooks/pre-push`
- Modify: `.github/workflows/deploy.yml`

**Interfaces:**
- Consumes: Workspace scripts and filtered pnpm commands from Task 1 (`pnpm --filter infrastructure ...`, root `pnpm-lock.yaml`)
- Produces: Workspace-aware `.githooks/pre-commit`, `.githooks/pre-push`, and `.github/workflows/deploy.yml`

- [ ] **Step 1: Update `.githooks/pre-commit` and `.githooks/pre-push`**

Replace `pnpm --dir infrastructure ...` with `pnpm --filter infrastructure ...` (and remove the `[ -f "infrastructure/package.json" ]` conditional guard now that `infrastructure` is a workspace member):
- `.githooks/pre-commit`: run `pnpm lint`, `pnpm typecheck:all`, and `pnpm infra:test`.
- `.githooks/pre-push`: run `pnpm infra:test`, `pnpm test`, `pnpm generate`, and `pnpm test:e2e`.

- [ ] **Step 2: Update `.github/workflows/deploy.yml` `pulumi` job**

Update the `pulumi` job to use the unified root lockfile and workspace filter:
- Change `cache-dependency-path` from `infrastructure/pnpm-lock.yaml` to `pnpm-lock.yaml`.
- Change install step from `pnpm --dir infrastructure install --frozen-lockfile` to `pnpm install --frozen-lockfile --filter infrastructure...`.
- Change typecheck step from `pnpm --dir infrastructure exec tsc --noEmit` to `pnpm --filter infrastructure typecheck`, and add `pnpm --filter infrastructure test:unit`.
- Keep `pulumi/actions@v6` with `work-dir: infrastructure` intact, and keep `verify-and-deploy` and `.github/workflows/pages.yml` unchanged.

- [ ] **Step 3: Verify hooks syntax, CI YAML validity, and pre-commit execution**

Run:
```bash
sh -n .githooks/pre-commit && sh -n .githooks/pre-push
python3 -c "import yaml; yaml.safe_load(open('.github/workflows/deploy.yml')); print('deploy.yml valid')"
sh .githooks/pre-commit
```
Expected: Both shell scripts pass syntax check, `deploy.yml` parses cleanly, and `sh .githooks/pre-commit` exits `0`.

- [ ] **Step 4: Commit Task 2**

Stage `.githooks/pre-commit`, `.githooks/pre-push`, and `.github/workflows/deploy.yml`, then commit (`ci: use pnpm workspace filters and unified lockfile in hooks and deploy workflow`).

---

### Task 3: Refresh `README.md` with Monorepo Info, Images, Logos & Demo GIF

**Files:**
- Create: `docs/assets/portfolio-demo.gif` (generated from the built site `.output/public` via Playwright + Pillow/ffmpeg if available; or lightweight animated/visual asset)
- Modify: `README.md`

**Interfaces:**
- Consumes: Final workspace layout, root + `infrastructure` scripts, updated `.githooks/*` and `.github/workflows/deploy.yml` from Tasks 1–2, plus existing `public/og.png` and `public/android-chrome-192x192.png`
- Produces: Visually rich, up-to-date `README.md` documenting the pnpm monorepo, Pulumi IaC, Vite/Rolldown optimization, hooks, and deployments

- [ ] **Step 1: Generate a lightweight demo GIF of the live built site**

Build `.output/public` (if not already built), serve it locally on a temporary port via `scripts/serve-static.mjs` (or Node static server), capture a short multi-frame walkthrough (e.g. `/en` hero, theme switcher, `/de` locale switch, AI Assistant drawer) using Playwright + Python Pillow into `docs/assets/portfolio-demo.gif` (target size ≤ 1.5 MB). If Chromium isn't installed locally in the environment, capture/use an optimized static/SVG visual and report it explicitly.

- [ ] **Step 2: Update `README.md` with monorepo/Pulumi documentation + visuals**

Refresh `README.md` to include:
- Centered hero header with `public/android-chrome-192x192.png` logo, Shields.io badges with official logos (Nuxt 4.7, pnpm 11 Workspace, Pulumi, Vercel, GitHub Pages, TypeScript, Tailwind CSS v4, Vite 8 / Rolldown, Vitest, Playwright, GitHub Actions), and `public/og.png` / `docs/assets/portfolio-demo.gif` preview showcase.
- Tech-stack logo strip / table covering both the Nuxt app and Pulumi infrastructure.
- Updated **Monorepo Architecture** section with a Mermaid diagram showing root `.` (`markuswagner-cloud`) + `infrastructure/` (`Pulumi`) sharing `pnpm-workspace.yaml` and `pnpm-lock.yaml`, flowing into GitHub Actions (`deploy.yml` & `pages.yml`), Pulumi → Vercel, and GitHub Pages.
- Updated **Repository Layout** tree including `infrastructure/`, `.githooks/`, `pnpm-workspace.yaml`, and `docs/`.
- Updated **Scripts** table including `infra:typecheck`, `infra:test`, `infra:test:all`, `typecheck:all`, and `prepare` (Git hooks).
- New **Infrastructure as Code (Pulumi)** section covering `infrastructure/vercel.ts`, `Pulumi.yaml`, workspace commands (`pnpm infra:typecheck`, `pnpm infra:test`), and `PULUMI_ACCESS_TOKEN` CI flow.
- Updated **Deployment** & **Testing / Git Hooks** sections matching the unified pnpm workspace (and zero references to Turborepo).

- [ ] **Step 3: Verify README links, assets, leftover gate, and lint**

Run:
```bash
test -f docs/assets/portfolio-demo.gif && ls -lh docs/assets/portfolio-demo.gif
bash scripts/check-leftovers.sh
pnpm lint
```
Expected: All local image/GIF paths referenced in `README.md` exist on disk, `scripts/check-leftovers.sh` prints `OK: no leftovers`, and `pnpm lint` exits `0`.

- [ ] **Step 4: Commit Task 3**

Stage `README.md` and `docs/assets/portfolio-demo.gif`, then commit (`docs: document pnpm monorepo and Pulumi setup in README with visuals`).
