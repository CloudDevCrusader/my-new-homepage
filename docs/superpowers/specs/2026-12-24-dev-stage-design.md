# Dev Stage (`dev.markuswagner.cloud`) — Design

## Intent
Provide a stable, always-current dev URL showing the latest in-progress work, plus a tutorial for the DNS change needed to make it resolve.

## Approaches
1. **Branch domain on existing Vercel project (picked).** One `vercel.ProjectDomain` bound to `gitBranch: develop`. Vercel's Git integration auto-builds `develop` and serves it at `dev.markuswagner.cloud`. Cheapest, no new secrets/projects; dev shares project settings, Preview-scoped env vars apply.
2. Separate Vercel project + Pulumi stack (and rename `dev` stack → `prod`). Full isolation, but much more work and a risky stack/CI migration. Rejected for now.

## Design
- `infrastructure/vercel.ts`: add `devDomain` (`markuswagner-cloud-dev`) — `domain: 'dev.markuswagner.cloud'`, `gitBranch: 'develop'`, `protect: true`. Export `devDomain` output; add to `index.ts`.
- Unit tests in `infrastructure/tests/unit/vercel.test.ts`: 3 domain resources; dev domain has `gitBranch: 'develop'`, no redirect, same project ID.
- Tutorial `docs/DEV-STAGE.md` (linked from README): create/push `develop`, `pulumi up`, add DNS `CNAME dev → cname.vercel-dns.com` (provider-neutral, with notes for Vercel nameservers, Cloudflare proxy off, registrar UIs), verification (`dig`, `vercel domains inspect`), env vars for Preview, deployment-protection note, troubleshooting.

## Constraints / builder notes
- Vercel `standard_protection_new` protects non-production deployments: `dev.markuswagner.cloud` will require Vercel login unless protection is relaxed. Kept as-is (safer); tutorial explains how to change it.
- Existing stack named `dev` still manages production — unchanged, documented in tutorial to avoid confusion.
- Applying (`pulumi up`, pushing `develop`, DNS change) is done by the user; not run by the agent.
