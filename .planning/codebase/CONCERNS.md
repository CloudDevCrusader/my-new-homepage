# Codebase Concerns

**Analysis Date:** 2026-12-06

## Tech Debt

**pnpm Version Mismatch Between Apps:**
- Issue: `markuswagner.cloud` requires `pnpm@12.23.0` while `my-canvas` requires `pnpm@11.29.0`
- Files: `markuswagner.cloud/package.json` (line 45), `my-canvas/package.json` (line 18)
- Impact: Developers switching between apps must manage two incompatible lockfiles. Installation and cache inconsistencies may occur. CI/CD scripts must handle version switching. Workspace-level coordination breaks when one app updates pnpm independently.
- Fix approach: Standardize on a single pnpm version across the monorepo. Update the older app (`my-canvas`) to use pnpm 12.23.0, regenerate its lockfile, and enforce a single version in root-level tooling (`.nvmrc` or pnpm policy).

**Build Artifacts Committed to Git:**
- Issue: Generated directories `.nuxt` and `.data` exist in both app roots and are tracked by git
- Files: `markuswagner.cloud/.nuxt/`, `my-canvas/.nuxt/`, `my-canvas/.data/`
- Impact: Repository grows unnecessarily; merge conflicts on generated files are common. CI builds diverge from local builds if artifacts are stale. `node_modules` size is multiplied across workspace.
- Fix approach: Add `.nuxt/` and `.data/` to both `.gitignore` files (already present for `.output`). Clean existing committed artifacts via `git rm -r --cached <path>` and commit. Ensure post-clone build scripts regenerate these.

**No Automated Testing Infrastructure:**
- Issue: Zero test files found across codebase; no vitest/jest config present
- Files: `markuswagner.cloud/`, `my-canvas/` have no `*.test.ts`, `*.spec.ts`, or test configuration
- Impact: Components cannot be regression-tested. UI changes risk silent breaks in complex features (e.g., `my-canvas/app/components/content/Contact.vue` at 191 lines). Manual verification is required for every feature. Deployment confidence is low.
- Fix approach: Introduce vitest with component testing for Vue 3. Start with critical paths: form handling in Contact component, navigation routing, content rendering. Aim for 60%+ coverage on shared utilities.

**No CI/CD Pipeline:**
- Issue: `.github/workflows/` directory missing; no automated lint, build, or test gates
- Files: `.github/copilot-instructions.md` present but no workflow files
- Impact: Broken code, type errors, and linting violations merge unchecked. Deployments are manual and error-prone. No staging validation before production.
- Fix approach: Create workflow files for: (1) lint/typecheck on PR, (2) build both apps to ensure no errors, (3) run tests if implemented. Use GitHub Actions with pnpm caching for speed.

## Known Bugs

**Stale Starter Template Content in markuswagner.cloud:**
- Symptoms: Home page (`markuswagner.cloud/app/pages/index.vue`) displays generic "Nuxt Starter Template" hero text and links to external Nuxt UI docs instead of personal portfolio content
- Files: `markuswagner.cloud/app/pages/index.vue` (lines 1-45+)
- Trigger: Page loads at `/`; content is hardcoded template from Nuxt UI starter kit
- Workaround: Content exists in `notion-export/Markus Wagner's Portfolio/` but is not integrated into the app. Currently requires manual copy-paste to home page.
- Fix approach: Migrate portfolio data from Notion export into Nuxt Content or app config, then render it dynamically instead of hardcoded template.

## Security Considerations

**Sensitive Environment Variables Not Protected:**
- Risk: `.env` files are gitignored (correctly) but no `.env.example` exists in `markuswagner.cloud`. Only `my-canvas/.env.example` documents secrets.
- Files: `markuswagner.cloud/` lacks `.env.example`; `my-canvas/.env.example` documents `NUXT_PRIVATE_RESEND_API_KEY` and GitHub OAuth secrets
- Current mitigation: `.env` is in `.gitignore` for both apps; developers manually configure secrets
- Recommendations: 
  1. Create `markuswagner.cloud/.env.example` with all required keys (e.g., Vercel Analytics tokens if used)
  2. Document which secrets are required for each environment (dev, staging, prod)
  3. Add pre-commit hook to verify no `.env` files are staged

**GitHub Studio Credentials in Config:**
- Risk: `my-canvas/nuxt.config.ts` includes GitHub OAuth configuration (owner, repo, branch) but secrets are only in `.env`
- Files: `my-canvas/nuxt.config.ts` (lines ~110-116)
- Current mitigation: Secrets are environment variables; config is public
- Recommendations: Verify that `STUDIO_GITHUB_CLIENT_SECRET` is never logged or exposed in error messages. Consider rotating credentials if any deployments are compromised.

**Notion Export Data in Repository:**
- Risk: `notion-export/Markus Wagner's Portfolio/` contains portfolio content (potentially including contact info, project details, client names) committed to git
- Files: `notion-export/Markus Wagner's Portfolio/` directory
- Current mitigation: Repo is private (assumed based on GitHub org)
- Recommendations: If this becomes a public repo, evaluate what data should be excluded from version control. Consider `.gitignore` for sensitive sections or separate content management.

## Performance Bottlenecks

**Large Vue Components Creating Maintainability Risk:**
- Problem: `my-canvas/app/components/content/Contact.vue` (191 lines) is the largest component; several others exceed 80 lines (Writing.vue 119, NavGroup.vue 113, article page 100)
- Files: `my-canvas/app/components/content/Contact.vue`, `my-canvas/app/components/content/Writing.vue`, `my-canvas/app/components/NavGroup.vue`, `my-canvas/app/pages/articles/[...slug].vue`
- Cause: Components mix template, logic, and styling without clear separation. No component composition patterns observed (e.g., slot-based layout, presentational/container split).
- Improvement path: Refactor large components into sub-components. Example: Extract form fields from Contact.vue into separate `FormField`, `FormSubmit` components. Measure and monitor component complexity via linting rule (e.g., `eslint-plugin-vue` `max-attributes-per-line`).

**Package Manager Lockfile Size:**
- Problem: Combined lockfiles (~33.4K lines) indicate deep dependency trees; `markuswagner.cloud` lockfile at 16.4K lines
- Files: `markuswagner.cloud/pnpm-lock.yaml`, `my-canvas/pnpm-lock.yaml`
- Cause: Many UI frameworks (@nuxt/ui, @quasar/extras, various Nuxt modules); no strict dependency auditing
- Improvement path: Run `pnpm audit` and remove unused modules. Consider bundling Quasar and Nuxt UI if both are truly needed (possible redundant icon sets, UI components).

## Fragile Areas

**Data Sync Between Notion Export and App Content:**
- Files: `notion-export/Markus Wagner's Portfolio/`, `my-canvas/app/pages/`, `my-canvas/app/components/content/`
- Why fragile: Notion export is static markdown/JSON snapshots. No automated sync to app. If portfolio is updated in Notion, app content goes stale. Manual re-export required.
- Safe modification: Document the export→app workflow. Create a phase to implement either (1) Nuxt Content integration with auto-import from export, or (2) direct Notion API client for live content.
- Test coverage: No tests verify that exported content is used by the app. No integration tests for content pages.

**Monorepo Workspace Coordination:**
- Files: `markuswagner.cloud/pnpm-workspace.yaml`, `my-canvas/pnpm-workspace.yaml`, lockfiles not aligned
- Why fragile: Two Nuxt apps with separate pnpm versions means workspace hoisting and dedupe is unreliable. Shared dependencies (e.g., @nuxt/ui v4.13.1 in both) may resolve differently depending on which app's lockfile is regenerated last.
- Safe modification: Merge both workspaces under a root `pnpm-workspace.yaml`, establish version parity, and use workspace protocols (`workspace:*`) for internal dependencies if any exist.
- Test coverage: No integration tests verify that both apps build and run after workspace changes.

**Hardcoded External URLs and Module References:**
- Files: `markuswagner.cloud/app/pages/index.vue` (external Nuxt UI links), `my-canvas/nuxt.config.ts` (GitHub repo config)
- Why fragile: Changes to external services (Nuxt docs URL, GitHub org structure) break links or references. No fallback or error handling.
- Safe modification: Extract hardcoded URLs to config. Use environment variables for GitHub org/repo to allow easy switching between dev/prod repos.

## Scaling Limits

**Multiple pnpm Versions Blocking Monorepo Growth:**
- Current capacity: 2 isolated apps, each with separate node_modules, lockfile management
- Limit: Adding a third app requires decision: which pnpm version does it use? Coordination across 3+ lockfiles becomes untenable.
- Scaling path: Establish single workspace root, enforce pnpm 12.23.0+ across all apps, use workspace protocol for internal dependencies. This unblocks adding shared libraries or additional apps.

**No Shared Component Library:**
- Current capacity: Components are duplicated (e.g., Logo.vue, NavItem.vue likely differ between apps)
- Limit: UI changes require updates in multiple places; design consistency drift over time
- Scaling path: Extract common UI components into `packages/ui` workspace, consumed by both apps. Publish to internal npm registry if needed.

## Dependencies at Risk

**Nuxt 4 Compatibility Drift:**
- Risk: Both apps use Nuxt 4 (4.7.1 and 4.7.0) but compatibility date is different (2026-06-30 vs 2025-01-05). No standardization.
- Impact: Future Nuxt releases may introduce breaking changes. Apps could diverge in behavior or require separate migrations.
- Migration plan: Standardize on Nuxt 4.7.1 across both apps, set same compatibility date (2026-06-30). Align TypeScript versions (currently both TS 6.0.3+, good sign but should be pinned exactly).

**Pnpm Minor Version Drift:**
- Risk: 12.23.0 → 11.29.0 is a downgrade by major version. Likely introduced accidentally during separate scaffolding of `my-canvas`.
- Impact: lockfile format incompatibility, monorepo features unavailable in older version
- Migration plan: Upgrade `my-canvas` to pnpm 12.23.0, regenerate lock, test both apps.

**Resend Email Service Dependency:**
- Risk: `my-canvas` integrates Resend (v6.39.0) for email via `server/emails/send.ts` (hook in nuxt.config). No fallback if service is down.
- Impact: Contact form fails silently if Resend API is unavailable or key is invalid. No error logging observed.
- Mitigation path: Add error handling to email handler. Implement retry logic with exponential backoff. Log failures to monitoring service (not currently present).

**Better SQLite3 Binary Dependency:**
- Risk: `my-canvas` depends on `better-sqlite3@12.11.1` which requires native build. Installation fails if build tools missing.
- Impact: Developers without C++ toolchain cannot install. CI builds may fail if build-essential is missing.
- Mitigation path: Document build prerequisites in README. Consider alternative: use Prisma or sql.js if native binding is a barrier. Verify `.github/workflows` runs on correct Node.js version with build-essential.

## Missing Critical Features

**No Content Management Workflow:**
- Problem: Portfolio content exists in Notion export but is disconnected from both apps. No CMS integration or programmatic content sync.
- Blocks: Cannot update portfolio without manual export + app redeploy. Notion Studio is configured in `my-canvas` but not fully utilized.
- Priority: **High** — this is the core value of a portfolio site. Content freshness is critical for attracting opportunities.

**No Monitoring or Error Tracking:**
- Problem: No Sentry, LogRocket, or similar. Vercel Analytics and Speed Insights present but no error/exception tracking.
- Blocks: Production issues (crashes, slow loads) go unnoticed. No alerting for failed email sends or API calls.
- Priority: **High** — production incidents cannot be diagnosed retroactively.

**No Form Validation or Error Messaging:**
- Problem: Contact form in `my-canvas/app/components/content/Contact.vue` exists but no visible validation errors, loading states, or success confirmation in component logic.
- Blocks: Users don't know if submission succeeded; no feedback on invalid input.
- Priority: **Medium** — impacts user experience but form may be working (needs testing).

## Test Coverage Gaps

**Zero Coverage on Critical Paths:**
- What's not tested: 
  - Contact form submission (`my-canvas/app/components/content/Contact.vue`)
  - Email sending via Resend (`my-canvas/server/emails/send.ts`)
  - Navigation routing between portfolios (`markuswagner.cloud/app/pages/index.vue` → article routing)
  - i18n language switching (both apps)
  - Content rendering from markdown/Nuxt Content
- Files: All Vue files and server routes lack corresponding `.test.ts` or `.spec.ts`
- Risk: Regressions in form handling, email delivery, or routing go undetected until manual testing or user reports. Breaking changes to Nuxt/dependencies are not caught by tests.
- Priority: **High** — both apps are customer-facing portfolios; reliability is essential.

**No E2E Tests for User Flows:**
- What's not tested: Can a user navigate the site, submit a contact form, and receive confirmation? Can content be updated and displayed correctly?
- Files: No `e2e/` or `cypress/` or `playwright/` directories found
- Risk: Deploy changes without verifying core workflows. Browser-specific bugs (Chrome vs Safari) go undetected.
- Priority: **Medium** — E2E tests are nice-to-have after unit tests are in place.

---

*Concerns audit: 2026-12-06*
