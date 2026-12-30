#!/usr/bin/env node
/**
 * Sync Vercel deployment variables (VERCEL_ORG_ID, VERCEL_PROJECT_ID, and
 * optionally VERCEL_TOKEN) and Auth0 variables (NUXT_PUBLIC_AUTH0_DOMAIN,
 * NUXT_PUBLIC_AUTH0_CLIENT_ID, NUXT_PUBLIC_AUTH0_AUDIENCE) from the Pulumi
 * stack (`infrastructure/`) into a local `.env` file.
 *
 * Usage:
 *   pnpm env:sync
 *   pnpm env:sync -- --no-token
 *   pnpm env:sync -- --stack markuswagner/infrastructure/dev --env-file .env.local
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const INFRA_DIR = path.join(REPO_ROOT, 'infrastructure')
const DEFAULT_STACK = process.env.PULUMI_STACK || 'markuswagner/infrastructure/dev'

function formatEnvValue(value) {
  const str = String(value)
  if (/[\s#"'`$]/.test(str)) {
    return JSON.stringify(str)
  }
  return str
}

/**
 * Upsert key=value pairs into `.env` text, replacing matching active or
 * commented `# KEY=...` lines in place and appending missing keys under a
 * dedicated header comment.
 *
 * @param {string} existingContent
 * @param {Record<string, string>} updates
 * @returns {string}
 */
export function upsertEnvContent(existingContent, updates) {
  const entries = Object.entries(updates).filter(([, value]) => value !== undefined && value !== '')
  if (entries.length === 0) {
    return existingContent
  }

  const lines = existingContent === '' ? [] : existingContent.replace(/\r\n/g, '\n').split('\n')
  if (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop()
  }

  const remaining = new Map(entries)

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]
    for (const [key, value] of remaining) {
      const activePattern = new RegExp(`^\\s*${key}\\s*=`)
      const commentedPattern = new RegExp(`^\\s*#\\s*${key}\\s*=`)
      if (activePattern.test(line) || commentedPattern.test(line)) {
        lines[i] = `${key}=${formatEnvValue(value)}`
        remaining.delete(key)
        break
      }
    }
  }

  if (remaining.size > 0) {
    const header = '# Pulumi-managed Vercel credentials (synced via `pnpm env:sync`)'
    if (lines.length > 0 && lines[lines.length - 1] !== '') {
      lines.push('')
    }
    if (!lines.includes(header)) {
      lines.push(header)
    }
    for (const [key, value] of remaining) {
      lines.push(`${key}=${formatEnvValue(value)}`)
    }
  }

  return `${lines.join('\n')}\n`
}

function parseArgs(argv) {
  let stack = DEFAULT_STACK
  let envFile = '.env'
  let includeToken = true

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--no-token') {
      includeToken = false
    }
    else if (arg === '--stack' && argv[i + 1]) {
      stack = argv[++i]
    }
    else if (arg === '--env-file' && argv[i + 1]) {
      envFile = argv[++i]
    }
  }

  return { stack, envFile, includeToken }
}

function runPulumi(args) {
  try {
    return execFileSync('pulumi', args, {
      cwd: INFRA_DIR,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim()
  }
  catch (err) {
    const stderr = err?.stderr ? String(err.stderr).trim() : String(err?.message || err)
    if (err?.code === 'ENOENT') {
      throw new Error('Pulumi CLI (`pulumi`) was not found on PATH. Install Pulumi CLI first: https://www.pulumi.com/docs/iac/download-install/', { cause: err })
    }
    throw new Error(`Failed running \`pulumi ${args.join(' ')}\`:\n${stderr}\nEnsure you are logged in (\`pulumi login\`) or have PULUMI_ACCESS_TOKEN set.`, { cause: err })
  }
}

function main() {
  const { stack, envFile, includeToken } = parseArgs(process.argv.slice(2))
  const targetPath = path.resolve(REPO_ROOT, envFile)

  const orgId = runPulumi(['stack', 'output', 'vercelTeamId', '--stack', stack])
  const projectId = runPulumi(['stack', 'output', 'projectId', '--stack', stack])
  const updates = {
    VERCEL_ORG_ID: orgId,
    VERCEL_PROJECT_ID: projectId,
  }

  // Auth0 outputs (optional - only if the Auth0 stack is deployed)
  try {
    const auth0Domain = runPulumi(['stack', 'output', 'auth0Domain', '--stack', stack])
    const auth0ClientId = runPulumi(['stack', 'output', 'auth0ClientId', '--stack', stack])
    const auth0Audience = runPulumi(['stack', 'output', 'auth0Audience', '--stack', stack])
    updates.NUXT_PUBLIC_AUTH0_DOMAIN = auth0Domain
    updates.NUXT_PUBLIC_AUTH0_CLIENT_ID = auth0ClientId
    updates.NUXT_PUBLIC_AUTH0_AUDIENCE = auth0Audience
  }
  catch {
    // Auth0 stack may not be deployed yet - skip silently
  }

  if (includeToken) {
    updates.VERCEL_TOKEN = runPulumi(['config', 'get', 'vercel:apiToken', '--show-secrets', '--stack', stack])
  }

  const existing = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf8') : ''
  const nextContent = upsertEnvContent(existing, updates)
  fs.writeFileSync(targetPath, nextContent, { encoding: 'utf8', mode: 0o600 })
  try {
    fs.chmodSync(targetPath, 0o600)
  }
  catch {
    // Ignore chmod failures on filesystems that do not support POSIX permissions.
  }

  const relPath = path.relative(REPO_ROOT, targetPath) || envFile
  console.log(`Synced Pulumi stack "${stack}" into ${relPath}:`)
  console.log(`  - VERCEL_ORG_ID=${orgId}`)
  console.log(`  - VERCEL_PROJECT_ID=${projectId}`)
  if (updates.NUXT_PUBLIC_AUTH0_DOMAIN) {
    console.log(`  - NUXT_PUBLIC_AUTH0_DOMAIN=${updates.NUXT_PUBLIC_AUTH0_DOMAIN}`)
    console.log(`  - NUXT_PUBLIC_AUTH0_CLIENT_ID=${updates.NUXT_PUBLIC_AUTH0_CLIENT_ID}`)
    console.log(`  - NUXT_PUBLIC_AUTH0_AUDIENCE=${updates.NUXT_PUBLIC_AUTH0_AUDIENCE}`)
  }
  if (includeToken) {
    console.log('  - VERCEL_TOKEN=<redacted>')
  }
  console.log('')
  console.log('Developer notice:')
  console.log(`  1. Never commit ${relPath} (it is gitignored and contains secrets).`)
  console.log(`  2. Review and update any remaining app variables in ${relPath} (e.g. NUXT_PRIVATE_RESEND_API_KEY, NUXT_PRIVATE_AI_API_KEY, FLAGS).`)
  console.log('  3. Re-run `pnpm env:sync` whenever Pulumi stack outputs or `vercel:apiToken` change.')
}

const isDirectExecution = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isDirectExecution) {
  try {
    main()
  }
  catch (err) {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`)
    process.exit(1)
  }
}
