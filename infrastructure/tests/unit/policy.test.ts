import fs from 'node:fs'
import path from 'node:path'
import * as pulumi from '@pulumi/pulumi'
import { beforeEach, describe, expect, it } from 'vitest'
import { createVercelStack } from '../../vercel'

const INFRA_DIR = path.resolve(__dirname, '../..')
const REPO_ROOT = path.resolve(INFRA_DIR, '..')
const DEV_STACK_FILE = path.join(INFRA_DIR, 'Pulumi.dev.yaml')
const VERCEL_PROJECT_JSON = path.join(REPO_ROOT, '.vercel/project.json')

interface RecordedResource {
  type: string
  name: string
  inputs: Record<string, unknown>
}

describe('Pulumi security & configuration policies (unit)', () => {
  let recorded: RecordedResource[]

  beforeEach(() => {
    const localRecorded: RecordedResource[] = []
    recorded = localRecorded
    pulumi.runtime.setAllConfig({
      'vercel:team': 'team_eQj5qdeVCVpD1xLz3Urrs5Dq',
      'infrastructure:vercelTeamSlug': 'cloudcrusaders-projects',
      'infrastructure:vercelProjectId': 'prj_kasZEVrIaWq8lVarGBlMympwwXAo',
      'infrastructure:vercelProjectName': 'markuswagner-cloud',
    })
    pulumi.runtime.setMocks(
      {
        newResource(args) {
          localRecorded.push({
            type: args.type,
            name: args.name,
            inputs: args.inputs as Record<string, unknown>,
          })
          return {
            id: `${args.name}_id`,
            state: args.inputs as Record<string, unknown>,
          }
        },
        call(args) {
          return args.inputs as Record<string, unknown>
        },
      },
      'infrastructure',
      'dev',
      false,
    )
  })

  it('keeps sensitive keys encrypted (never plaintext) in Pulumi.dev.yaml', () => {
    const content = fs.readFileSync(DEV_STACK_FILE, 'utf8')
    const lines = content.split(/\r?\n/)

    const sensitiveKeyPattern = /^\s+([a-zA-Z0-9_:-]*(?:token|secret|password|apikey|api_key)[a-zA-Z0-9_:-]*):(.*)$/i
    let foundApiToken = false

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? ''
      const match = line.match(sensitiveKeyPattern)
      if (!match)
        continue

      const key = match[1] ?? ''
      const inlineValue = (match[2] ?? '').trim()
      const nextLine = (lines[i + 1] ?? '').trim()

      if (key === 'vercel:apiToken')
        foundApiToken = true

      // Sensitive keys must not hold inline plaintext values; they must use Pulumi's nested `secure:` block
      expect(inlineValue, `Plaintext value detected for ${key} in Pulumi.dev.yaml`).toBe('')
      expect(nextLine, `${key} in Pulumi.dev.yaml must be encrypted with secure:`).toMatch(/^secure:\s+\S+/)
    }

    expect(foundApiToken).toBe(true)
  })

  it('keeps Pulumi.dev.yaml Vercel IDs aligned with .vercel/project.json when linked locally', () => {
    if (!fs.existsSync(VERCEL_PROJECT_JSON))
      return

    const vercelLink = JSON.parse(fs.readFileSync(VERCEL_PROJECT_JSON, 'utf8')) as {
      orgId: string
      projectId: string
      projectName: string
    }
    const devYaml = fs.readFileSync(DEV_STACK_FILE, 'utf8')

    expect(devYaml).toContain(`vercel:team: ${vercelLink.orgId}`)
    expect(devYaml).toContain(`infrastructure:vercelProjectId: ${vercelLink.projectId}`)
    expect(devYaml).toContain(`infrastructure:vercelProjectName: ${vercelLink.projectName}`)
  })

  it('enforces Vercel production security guardrails and provider schema invariants', async () => {
    const { outputs } = createVercelStack()
    await new Promise<void>(resolve => outputs.redirectApexDomain.apply(() => resolve()))

    const project = recorded.find(r => r.type === 'vercel:index/project:Project')
    expect(project).toBeDefined()

    // Security baseline: protect forks, sourcemaps, preview auth, and team-scoped OIDC
    expect(project?.inputs.gitForkProtection).toBe(true)
    expect(project?.inputs.protectedSourcemaps).toBe(true)
    expect((project?.inputs.oidcTokenConfig as { issuerMode?: string })?.issuerMode).toBe('team')
    expect(
      (project?.inputs.vercelAuthentication as { deploymentType?: string })?.deploymentType,
    ).not.toBe('none')

    // Provider regression guard: gitComments must specify both onCommit and onPullRequest booleans
    const gitComments = project?.inputs.gitComments as { onCommit?: unknown, onPullRequest?: unknown }
    expect(typeof gitComments?.onCommit).toBe('boolean')
    expect(typeof gitComments?.onPullRequest).toBe('boolean')

    // Every resource must target the configured Vercel team (never accidental personal account)
    for (const resource of recorded) {
      expect(resource.inputs.teamId).toBe('team_eQj5qdeVCVpD1xLz3Urrs5Dq')
    }
  })
})
