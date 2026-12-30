# Infrastructure

Pulumi infrastructure for Markus Wagner's portfolio website (markuswagner.cloud).

## Overview

This directory contains the Pulumi TypeScript program that manages cloud infrastructure for the portfolio site, including:

- **Vercel** — Hosting, domains, and deployment configuration
- **Auth0** — Authentication, user management, and branding

## Project Structure

```
infrastructure/
├── index.ts              # Main entry point — exports all stack outputs
├── vercel.ts             # Vercel stack (hosting, domains)
├── auth0.ts              # Auth0 stack (auth, API, branding)
├── Pulumi.yaml           # Pulumi project configuration
├── Pulumi.dev.yaml       # Dev stack configuration
├── package.json          # Dependencies
└── tests/                # Unit and integration tests
```

## Prerequisites

- [Pulumi CLI](https://www.pulumi.com/docs/install/) v3.273.0+
- [pnpm](https://pnpm.io/) package manager
- Vercel API token (for Vercel resources)
- Auth0 tenant with Management API access (for Auth0 resources)

## Setup

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Configure stack:**
   The `Pulumi.dev.yaml` file contains the dev stack configuration. Sensitive values (API tokens, secrets) are encrypted.

3. **Preview changes:**
   ```bash
   pulumi preview
   ```

4. **Deploy:**
   ```bash
   pulumi up
   ```

## Vercel Stack

Manages the Vercel hosting infrastructure:

- **Project** — Nuxt.js framework project with Git integration
- **Domains** — `www.markuswagner.cloud` (primary) and `markuswagner.cloud` (apex, redirects to www)

### Configuration

Required config values in `Pulumi.dev.yaml`:
- `vercel:team` — Vercel team ID
- `vercel:apiToken` — Vercel API token (encrypted)
- `infrastructure:vercelProjectId` — Vercel project ID
- `infrastructure:vercelProjectName` — Project name
- `infrastructure:vercelTeamSlug` — Team slug

## Auth0 Stack

Manages authentication and user management:

- **Resource Server (API)** — Preferences API at `https://markuswagner.cloud/api/preferences`
  - Scopes: `read:preferences`, `update:preferences`
  - Token lifetime: 2 hours

- **SPA Client** — "Markus Wagner Portfolio" application
  - Type: Single Page Application (SPA)
  - Grant types: `authorization_code`, `refresh_token`
  - OIDC conformant
  - Callbacks: Production and localhost

- **Connections** — Authentication methods:
  - Database (email/password)
  - Google OAuth2
  - GitHub OAuth

- **Branding** — Universal Login customization
  - Logo and favicon
  - Custom color scheme

### Configuration

Required config values in `Pulumi.dev.yaml`:
- `auth0:domain` — Auth0 tenant domain (e.g., `your-app.eu.auth0.com`)
- `auth0:clientId` — Management API client ID (optional)
- `auth0:clientSecret` — Management API client secret (optional, encrypted)

### Post-Deployment Steps

After deploying the Auth0 stack:

1. **Configure social connections** in the Auth0 dashboard:
   - Google OAuth2: Add your Google Client ID and Secret
   - GitHub OAuth: Add your GitHub Client ID and Secret

2. **Get client credentials** for your Nuxt app:
   ```bash
   pulumi stack output auth0ClientId
   pulumi stack output auth0Domain
   pulumi stack output auth0Audience
   ```

3. **Configure environment variables** in your Nuxt app:
   ```
   NUXT_PUBLIC_AUTH0_DOMAIN=<your-auth0-domain>
   NUXT_PUBLIC_AUTH0_CLIENT_ID=<client-id>
   NUXT_PUBLIC_AUTH0_AUDIENCE=<api-identifier>
   ```

## Outputs

All stack outputs are exported from `index.ts`:

### Vercel Outputs
- `vercelTeamId`, `vercelTeamSlug`
- `vercelProjectId`, `vercelProjectName`
- `projectId`, `projectName`
- `primaryDomain`, `redirectApexDomain`

### Auth0 Outputs
- `auth0Domain`
- `auth0ClientId`
- `auth0Audience`
- `auth0ResourceServerId`

View outputs:
```bash
pulumi stack output
```

## Development

### Type Check
```bash
pnpm typecheck
```

### Run Tests
```bash
pnpm test:unit          # Unit tests only
pnpm test:integration   # Integration tests only
pnpm test:all           # All tests
```

### Project Structure Details

- **`vercel.ts`** — Exports `createVercelStack()` function that creates Vercel resources
- **`auth0.ts`** — Exports `createAuth0Stack()` function that creates Auth0 resources
- Both follow the same pattern: load config → create provider → define resources → return outputs

## Security Notes

- All resources have `protect: true` to prevent accidental deletion
- Secrets are encrypted in state files using Pulumi's encryption
- The Vercel API token and Auth0 client secret are stored as encrypted config values
- Social connection credentials (Google, GitHub) are intentionally left empty — configure them in the Auth0 dashboard after deployment

## Troubleshooting

### Authentication Errors

If you see authentication errors during `pulumi preview` or `pulumi up`:

1. **Vercel**: Ensure your Vercel API token is valid and has the necessary permissions
2. **Auth0**: Ensure you have Management API access. You may need to:
   - Create a Management API application in Auth0 dashboard
   - Grant it the necessary scopes
   - Add the client ID and secret to Pulumi config

### Preview Shows Unexpected Changes

Run `pulumi refresh` to sync state with actual cloud resources:
```bash
pulumi refresh
```

## Related Documentation

- [Pulumi Documentation](https://www.pulumi.com/docs/)
- [Vercel Pulumi Provider](https://www.pulumi.com/registry/packages/vercel/)
- [Auth0 Pulumi Provider](https://www.pulumi.com/registry/packages/auth0/)
- [Auth0 Documentation](https://auth0.com/docs)
