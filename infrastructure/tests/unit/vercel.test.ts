import * as pulumi from '@pulumi/pulumi'
import { beforeEach, describe, expect, it } from 'vitest'
import { createVercelStack, loadVercelStackConfig } from '../../vercel'

interface RecordedResource {
  type: string
  name: string
  inputs: Record<string, unknown>
}

const TEST_CONFIG = {
  'vercel:team': 'team_eQj5qdeVCVpD1xLz3Urrs5Dq',
  'infrastructure:vercelTeamSlug': 'cloudcrusaders-projects',
  'infrastructure:vercelProjectId': 'prj_kasZEVrIaWq8lVarGBlMympwwXAo',
  'infrastructure:vercelProjectName': 'markuswagner-cloud',
}

function resolveOutput<T>(output: pulumi.Output<T>): Promise<T> {
  return new Promise((resolve) => {
    output.apply(value => resolve(value))
  })
}

describe('Pulumi Vercel stack (unit)', () => {
  let recorded: RecordedResource[]

  beforeEach(() => {
    recorded = []
    pulumi.runtime.setAllConfig(TEST_CONFIG)
    pulumi.runtime.setMocks(
      {
        newResource(args) {
          recorded.push({
            type: args.type,
            name: args.name,
            inputs: args.inputs as Record<string, unknown>,
          })
          const id = args.type === 'vercel:index/project:Project'
            ? 'prj_kasZEVrIaWq8lVarGBlMympwwXAo'
            : `${args.name}_id`
          return {
            id,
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

  it('loads required Pulumi stack and provider config', () => {
    expect(loadVercelStackConfig()).toEqual({
      vercelTeamId: 'team_eQj5qdeVCVpD1xLz3Urrs5Dq',
      vercelTeamSlug: 'cloudcrusaders-projects',
      vercelProjectId: 'prj_kasZEVrIaWq8lVarGBlMympwwXAo',
      vercelProjectName: 'markuswagner-cloud',
    })
  })

  it('throws when required Vercel team config is missing', () => {
    pulumi.runtime.setAllConfig({
      'infrastructure:vercelTeamSlug': 'cloudcrusaders-projects',
      'infrastructure:vercelProjectId': 'prj_kasZEVrIaWq8lVarGBlMympwwXAo',
      'infrastructure:vercelProjectName': 'markuswagner-cloud',
    })

    expect(() => loadVercelStackConfig()).toThrow(/vercel:team/)
  })

  it('creates the Vercel project with expected Nuxt, GitHub, and security settings', async () => {
    const stack = createVercelStack()
    await resolveOutput(stack.outputs.projectId)

    const projectResource = recorded.find(
      r => r.type === 'vercel:index/project:Project' && r.name === 'markuswagner-cloud',
    )
    expect(projectResource).toBeDefined()
    expect(projectResource?.inputs).toMatchObject({
      name: 'markuswagner-cloud',
      teamId: 'team_eQj5qdeVCVpD1xLz3Urrs5Dq',
      framework: 'nuxtjs',
      nodeVersion: '26.x',
      buildMachineType: 'basic',
      installCommand: 'pnpm install && pnpm rebuild better-sqlite3',
      autoAssignCustomDomains: true,
      automaticallyExposeSystemEnvironmentVariables: true,
      gitComments: {
        onCommit: false,
        onPullRequest: true,
      },
      gitForkProtection: true,
      gitRepository: {
        type: 'github',
        repo: 'CloudDevCrusader/my-new-homepage',
        productionBranch: 'main',
      },
      oidcTokenConfig: {
        issuerMode: 'team',
      },
      prioritiseProductionBuilds: true,
      protectedSourcemaps: true,
      resourceConfig: {
        fluid: true,
        functionDefaultRegions: ['iad1'],
      },
      vercelAuthentication: {
        deploymentType: 'standard_protection_new',
      },
    })
  })

  it('creates www and apex domains with a 308 redirect from apex to www', async () => {
    const stack = createVercelStack()
    const [primaryDomain, redirectApexDomain] = await Promise.all([
      resolveOutput(stack.outputs.primaryDomain),
      resolveOutput(stack.outputs.redirectApexDomain),
    ])

    expect(primaryDomain).toBe('www.markuswagner.cloud')
    expect(redirectApexDomain).toBe('markuswagner.cloud')

    const wwwResource = recorded.find(
      r => r.type === 'vercel:index/projectDomain:ProjectDomain' && r.name === 'markuswagner-cloud-www',
    )
    const apexResource = recorded.find(
      r => r.type === 'vercel:index/projectDomain:ProjectDomain' && r.name === 'markuswagner-cloud-apex',
    )

    expect(wwwResource?.inputs).toMatchObject({
      domain: 'www.markuswagner.cloud',
      projectId: 'prj_kasZEVrIaWq8lVarGBlMympwwXAo',
      teamId: 'team_eQj5qdeVCVpD1xLz3Urrs5Dq',
    })

    expect(apexResource?.inputs).toMatchObject({
      domain: 'markuswagner.cloud',
      projectId: 'prj_kasZEVrIaWq8lVarGBlMympwwXAo',
      teamId: 'team_eQj5qdeVCVpD1xLz3Urrs5Dq',
      redirect: 'www.markuswagner.cloud',
      redirectStatusCode: 308,
    })
  })

  it('exports all expected stack outputs', async () => {
    const { outputs } = createVercelStack()

    expect(outputs.vercelTeamId).toBe('team_eQj5qdeVCVpD1xLz3Urrs5Dq')
    expect(outputs.vercelTeamSlug).toBe('cloudcrusaders-projects')
    expect(outputs.vercelProjectId).toBe('prj_kasZEVrIaWq8lVarGBlMympwwXAo')
    expect(outputs.vercelProjectName).toBe('markuswagner-cloud')

    await expect(resolveOutput(outputs.projectId)).resolves.toBe('prj_kasZEVrIaWq8lVarGBlMympwwXAo')
    await expect(resolveOutput(outputs.projectName)).resolves.toBe('markuswagner-cloud')
    await expect(resolveOutput(outputs.primaryDomain)).resolves.toBe('www.markuswagner.cloud')
    await expect(resolveOutput(outputs.redirectApexDomain)).resolves.toBe('markuswagner.cloud')
  })
})
