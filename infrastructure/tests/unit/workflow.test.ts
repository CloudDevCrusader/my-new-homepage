import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const INFRA_DIR = path.resolve(__dirname, '../..')
const REPO_ROOT = path.resolve(INFRA_DIR, '..')
const DEPLOY_WORKFLOW = path.join(REPO_ROOT, '.github/workflows/deploy.yml')
const PRE_COMMIT_HOOK = path.join(REPO_ROOT, '.githooks/pre-commit')
const PRE_PUSH_HOOK = path.join(REPO_ROOT, '.githooks/pre-push')

describe('CI/CD workflow and Git hooks contracts (unit)', () => {
  it('runs Pulumi job before verify-and-deploy in deploy.yml', () => {
    const yaml = fs.readFileSync(DEPLOY_WORKFLOW, 'utf8')

    const pulumiJobIdx = yaml.indexOf('\n  pulumi:')
    const verifyJobIdx = yaml.indexOf('\n  verify-and-deploy:')

    expect(pulumiJobIdx).toBeGreaterThan(-1)
    expect(verifyJobIdx).toBeGreaterThan(pulumiJobIdx)
    expect(yaml).toMatch(/verify-and-deploy:\s*\n\s+needs:\s*pulumi/)
  })

  it('gates Pulumi Deploy strictly to pushes on main and never runs pulumi up on pull requests', () => {
    const yaml = fs.readFileSync(DEPLOY_WORKFLOW, 'utf8')

    expect(yaml).toContain('stack-name: markuswagner/infrastructure/dev')
    expect(yaml).toContain('work-dir: infrastructure')

    const deployStepMatch = yaml.match(/- name: Pulumi Deploy[\s\S]*?(?=\n\s+- name:|\n {2}[a-z])/m)
    expect(deployStepMatch).not.toBeNull()
    const deployStep = deployStepMatch?.[0] ?? ''

    expect(deployStep).toContain('command: up')
    expect(deployStep).toContain('github.event_name == \'push\' && github.ref == \'refs/heads/main\'')
    expect(deployStep).not.toContain('pull_request')
  })

  it('guards Pulumi Preview against exposing secrets to forked pull requests', () => {
    const yaml = fs.readFileSync(DEPLOY_WORKFLOW, 'utf8')

    const previewStepMatch = yaml.match(/- name: Pulumi Preview[\s\S]*?(?=\n\s+- name:|\n {2}[a-z])/m)
    expect(previewStepMatch).not.toBeNull()
    const previewStep = previewStepMatch?.[0] ?? ''

    expect(previewStep).toContain('command: preview')
    expect(previewStep).toContain('github.event.pull_request.head.repo.full_name == github.repository')
  })

  it('uses unified root pnpm-lock.yaml and scoped workspace install in Pulumi job', () => {
    const yaml = fs.readFileSync(DEPLOY_WORKFLOW, 'utf8')
    const pulumiJob = yaml.slice(yaml.indexOf('\n  pulumi:'), yaml.indexOf('\n  verify-and-deploy:'))

    expect(pulumiJob).toContain('cache-dependency-path: pnpm-lock.yaml')
    expect(pulumiJob).not.toContain('infrastructure/pnpm-lock.yaml')
    expect(pulumiJob).toContain('pnpm install --frozen-lockfile --filter infrastructure... --ignore-scripts')
    expect(pulumiJob).toContain('pnpm --filter infrastructure typecheck')
    expect(pulumiJob).toContain('pnpm --filter infrastructure test:unit')
    expect(yaml).not.toContain('secrets.VERCEL_TOKEN')
    expect(yaml).not.toContain('secrets.VERCEL_ORG_ID')
    expect(yaml).not.toContain('secrets.VERCEL_PROJECT_ID')
  })

  it('passes non-secret Vercel IDs via Pulumi job outputs and decrypts vercel:apiToken securely with add-mask', () => {
    const yaml = fs.readFileSync(DEPLOY_WORKFLOW, 'utf8')
    const pulumiJob = yaml.slice(yaml.indexOf('\n  pulumi:'), yaml.indexOf('\n  verify-and-deploy:'))
    const verifyJob = yaml.slice(yaml.indexOf('\n  verify-and-deploy:'))

    expect(pulumiJob).toContain('vercel-org-id:')
    expect(pulumiJob).toContain('vercel-project-id:')
    expect(pulumiJob).not.toContain('apiToken')

    expect(verifyJob).toContain('VERCEL_ORG_ID: ${{ needs.pulumi.outputs.vercel-org-id }}')
    expect(verifyJob).toContain('VERCEL_PROJECT_ID: ${{ needs.pulumi.outputs.vercel-project-id }}')
    expect(verifyJob).toContain('pulumi config get vercel:apiToken --show-secrets')
    expect(verifyJob).toContain('::add-mask::')
    expect(verifyJob).toContain('--token="$VERCEL_TOKEN"')
  })

  it('configures executable pre-commit and pre-push hooks with required checks', () => {
    const preCommitStat = fs.statSync(PRE_COMMIT_HOOK)
    const prePushStat = fs.statSync(PRE_PUSH_HOOK)

    // Executable bit (owner execute 0o100) must be set
    expect(preCommitStat.mode & 0o100).toBeTruthy()
    expect(prePushStat.mode & 0o100).toBeTruthy()

    const preCommit = fs.readFileSync(PRE_COMMIT_HOOK, 'utf8')
    expect(preCommit).toContain('pnpm lint')
    expect(preCommit).toContain('pnpm typecheck:all')
    expect(preCommit).toContain('pnpm infra:test')
    expect(preCommit).not.toContain('--dir infrastructure')

    const prePush = fs.readFileSync(PRE_PUSH_HOOK, 'utf8')
    expect(prePush).toContain('pnpm infra:test')
    expect(prePush).not.toContain('--dir infrastructure')
    expect(prePush).toContain('pnpm test')
    expect(prePush).toContain('pnpm generate')
    expect(prePush).toContain('pnpm test:e2e')
  })
})
