# Markus Wagner Portfolio

Personal portfolio of Markus Wagner, live at [markuswagner.cloud](https://markuswagner.cloud). Built with Nuxt 4, Nuxt UI, Nuxt Content and Nuxt i18n (`en` / `de`).

## Development

```bash
pnpm install
pnpm dev
```

Other scripts: `pnpm lint`, `pnpm typecheck`, `pnpm generate`, `pnpm preview`.

## Environment

The contact form sends mail via Resend. Copy `.env.example` to `.env` and set the Resend API key.

## Deployment

Deployed to Vercel as a static site:

- Root Directory: `markuswagner.cloud`
- Build command: `pnpm generate`
- Output directory: `.output/public`
