# pnpm Monorepo (Root Nuxt App + Pulumi `infrastructure/`) Design

## Intent & Why
Unify the root Nuxt site (`markuswagner-cloud`) and the Pulumi project (`infrastructure/`) into a single pnpm workspace to eliminate duplicate lockfiles, simplify dependency management, and streamline CI/CD deployments.

## Goals, Non-Goals & Anti-Goals
- **Goals:**
  - Single root `pnpm-workspace.yaml` and single root `pnpm-lock.yaml` covering both `.` (Nuxt site) and `infrastructure` (Pulumi IaC).
  - Remove unused `turbo` dependency and `.turbo` references.
  - Consistent workspace commands (`pnpm --filter infrastructure ...`, `pnpm -r ...`) across root scripts, `.githooks/*`, and GitHub Actions.
  - Keep `pulumi` CI installs fast and scoped via `--filter infrastructure...` against the shared root lockfile.
- **Non-Goals:**
  - Moving the Nuxt app into `apps/web` or restructuring existing directories.
  - Adding build/task caching (Turborepo) or shared internal workspace libraries.
  - Changing Pulumi stack resources, Vercel project settings (`infrastructure/vercel.ts`), or GitHub Pages build outputs.
- **Anti-Goals:**
  - Breaking Vercel root builds (`vercel.ts` `installCommand`), GitHub Pages (`pages.yml`), or `pulumi/actions@v6` (`work-dir: infrastructure`).
  - Causing root `postinstall` (`nuxt prepare`) to run during the `pulumi`-only CI job.

## Constraints
- Root `package.json` stays the Nuxt application package (`.`) so Vercel and GitHub Pages require zero path changes.
- `infrastructure/Pulumi.yaml` keeps `runtime.options.packagemanager: pnpm`.
- Root `pnpm-workspace.yaml` enforces `minimumReleaseAge: 2880` and explicit `allowBuilds` (pnpm 11); `protobufjs: false` from `infrastructure/pnpm-workspace.yaml` must be merged in, and `esbuild` build-script policy reconciled and verified with both test suites.

## Approaches Considered
1. **Approach A — Plain pnpm workspace, remove `turbo` (Chosen):** Single root `pnpm-workspace.yaml` (`packages: ['.', 'infrastructure']`) and `pnpm-lock.yaml`, workspace scripts via `pnpm --filter` / `pnpm -r`, remove unused `turbo`. Chosen because the two packages are independent and the goal is unified lockfiles and simpler deployments without extra `turbo.json` root-task complexity.
2. **Approach B — pnpm workspace + Turborepo (`turbo.json`):** Same pnpm workspace plus `turbo.json` for local/remote task caching. Rejected because root-level apps require `//#task` indirection and explicit input exclusions (`!infrastructure/**`) with minimal caching payoff for two independent packages.
3. **Move Nuxt into `apps/web`:** Ruled out by the requirement to keep the page at root and avoid Vercel/GitHub Pages reconfiguration.

## Design
1. **Workspace config (`pnpm-workspace.yaml`):**
   - Add `packages: ['.', 'infrastructure']`.
   - Merge `protobufjs: false` into `allowBuilds` (keeping `esbuild: false` unless verification shows `infrastructure` requires `esbuild: true`).
   - Delete `infrastructure/pnpm-workspace.yaml` and `infrastructure/pnpm-lock.yaml`.
2. **Root `package.json` & repo cleanup:**
   - Remove `turbo` from `devDependencies`, remove `.turbo` directory and `.turbo` entries in `.gitignore`, `eslint.config.mjs`, and `scripts/check-leftovers.sh`.
   - Keep all existing root scripts intact; add `infra:typecheck`, `infra:test`, `infra:test:all`, and `typecheck:all` (`pnpm -r typecheck`).
   - Regenerate the single root `pnpm-lock.yaml` via `pnpm install` (and remove stale `infrastructure/node_modules` before reinstalling so symlinks are cleanly workspace-managed).
3. **Git hooks (`.githooks/pre-commit`, `.githooks/pre-push`):**
   - Replace `pnpm --dir infrastructure ...` with `pnpm --filter infrastructure ...`.
4. **CI (`.github/workflows/deploy.yml`):**
   - Point the `pulumi` job's `cache-dependency-path` at root `pnpm-lock.yaml`.
   - Install scoped dependencies with `pnpm install --frozen-lockfile --filter infrastructure...` (avoids root `postinstall: nuxt prepare` and heavy Nuxt/Playwright/sharp deps).
   - Run `pnpm --filter infrastructure typecheck` (and unit tests if desired) before `pulumi/actions@v6` (`work-dir: infrastructure`).
   - Keep `verify-and-deploy` and `pages.yml` using root `pnpm install --frozen-lockfile`.

## Left to the Builder
- Verify whether `esbuild: false` passes both root and `infrastructure` typecheck/test suites after regenerating the lockfile; flip to `esbuild: true` only if needed.
- Verify `pulumi` CLI/runtime dependency resolution inside `infrastructure/` with the unified workspace layout.
