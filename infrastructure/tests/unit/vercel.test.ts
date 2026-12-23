import * as pulumi from '@pulumi/pulumi'
import { beforeEach, describe, expect, it } from 'vitest'
import { createVercelStack, loadVercelStackConfig, type VercelStackConfig } from '../../vercel'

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

function flushStack(stack: ReturnType<typeof createVercelStack>): Promise<[string, string, string]> {
  return Promise.all([
    resolveOutput(stack.outputs.projectId),
    resolveOutput(stack.outputs.primaryDomain),
    resolveOutput(stack.outputs.redirectApexDomain),
  ])
}

describe('Pulumi Vercel stack (unit)', () => {
  let recorded: RecordedResource[]

  beforeEach(() => {
    const localRecorded: RecordedResource[] = []
    recorded = localRecorded
    pulumi.runtime.setAllConfig(TEST_CONFIG)
    pulumi.runtime.setMocks(
      {
        newResource(args) {
          localRecorded.push({
            type: args.type,
            name: args.name,
            inputs: args.inputs as Record<string, unknown>,
          })
          const id = args.type === 'vercel:index/project:Project'
            ? `prj_mock_${String(args.inputs.name ?? args.name)}`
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

  it.each([
    'vercel:team',
    'infrastructure:vercelTeamSlug',
    'infrastructure:vercelProjectId',
    'infrastructure:vercelProjectName',
  ])('throws a descriptive error when required config key %s is missing', (missingKey) => {
    const partial = Object.fromEntries(
      Object.entries(TEST_CONFIG).filter(([key]) => key !== missingKey),
    )
    pulumi.runtime.setAllConfig(partial)

    expect(() => loadVercelStackConfig()).toThrow(missingKey)
  })

  it('creates the Vercel project with expected Nuxt, GitHub, and security settings', async () => {
    const stack = createVercelStack()
    await flushStack(stack)

    const projectResources = recorded.filter(r => r.type === 'vercel:index/project:Project')
    expect(projectResources).toHaveLength(1)
    expect(projectResources[0]?.name).toBe('markuswagner-cloud')
    expect(projectResources[0]?.inputs).toMatchObject({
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

  it('creates only custom domains (no .vercel.app default) with a 308 apex-to-www redirect and no redirect loop', async () => {
    const stack = createVercelStack()
    const [projectId, primaryDomain, redirectApexDomain] = await Promise.all([
      resolveOutput(stack.outputs.projectId),
      resolveOutput(stack.outputs.primaryDomain),
      resolveOutput(stack.outputs.redirectApexDomain),
    ])

    expect(primaryDomain).toBe('www.markuswagner.cloud')
    expect(redirectApexDomain).toBe('markuswagner.cloud')

    const domainResources = recorded.filter(r => r.type === 'vercel:index/projectDomain:ProjectDomain')
    expect(domainResources).toHaveLength(2)
    expect(
      domainResources.some(r => String(r.inputs.domain ?? '').endsWith('.vercel.app')),
    ).toBe(false)

    const wwwResource = domainResources.find(r => r.name === 'markuswagner-cloud-www')
    const apexResource = domainResources.find(r => r.name === 'markuswagner-cloud-apex')

    expect(wwwResource?.inputs).toMatchObject({
      domain: 'www.markuswagner.cloud',
      projectId,
      teamId: 'team_eQj5qdeVCVpD1xLz3Urrs5Dq',
    })
    expect(wwwResource?.inputs.redirect).toBeUndefined()

    expect(apexResource?.inputs).toMatchObject({
      domain: 'markuswagner.cloud',
      projectId,
      teamId: 'team_eQj5qdeVCVpD1xLz3Urrs5Dq',
      redirect: 'www.markuswagner.cloud',
      redirectStatusCode: 308,
    })
  })

  it('propagates custom stack config values instead of hardcoding teamId or project name', async () => {
    const stagingConfig: VercelStackConfig = {
      vercelTeamId: 'team_staging_123456',
      vercelTeamSlug: 'staging-team',
      vercelProjectId: 'prj_staging_123456',
      vercelProjectName: 'markuswagner-cloud-staging',
    }

    const { outputs } = createVercelStack(stagingConfig)
    const [resolvedProjectId, resolvedProjectName, resolvedPrimary, resolvedApex] = await Promise.all([
      resolveOutput(outputs.projectId),
      resolveOutput(outputs.projectName),
      resolveOutput(outputs.primaryDomain),
      resolveOutput(outputs.redirectApexDomain),
    ])

    expect(resolvedProjectId).toBe('prj_mock_markuswagner-cloud-staging')
    expect(resolvedProjectName).toBe('markuswagner-cloud-staging')
    expect(resolvedPrimary).toBe('www.markuswagner.cloud')
    expect(resolvedApex).toBe('markuswagner.cloud')
    expect(outputs.vercelTeamId).toBe('team_staging_123456')
    expect(outputs.vercelTeamSlug).toBe('staging-team')

    // Every created Vercel resource must inherit the configured teamId
    expect(recorded).toHaveLength(3)
    for (const resource of recorded) {
      expect(resource.inputs.teamId).toBe('team_staging_123456')
    }

    const domainResources = recorded.filter(r => r.type === 'vercel:index/projectDomain:ProjectDomain')
    for (const domain of domainResources) {
      expect(domain.inputs.projectId).toBe('prj_mock_markuswagner-cloud-staging')
    }
  })

  it('exports all expected stack outputs', async () => {
    const { outputs } = createVercelStack()

    expect(outputs.vercelTeamId).toBe('team_eQj5qdeVCVpD1xLz3Urrs5Dq')
    expect(outputs.vercelTeamSlug).toBe('cloudcrusaders-projects')
    expect(outputs.vercelProjectId).toBe('prj_kasZEVrIaWq8lVarGBlMympwwXAo')
    expect(outputs.vercelProjectName).toBe('markuswagner-cloud')

    await expect(resolveOutput(outputs.projectId)).resolves.toBe('prj_mock_markuswagner-cloud')
    await expect(resolveOutput(outputs.projectName)).resolves.toBe('markuswagner-cloud')
    await expect(resolveOutput(outputs.primaryDomain)).resolves.toBe('www.markuswagner.cloud')
    await expect(resolveOutput(outputs.redirectApexDomain)).resolves.toBe('markuswagner.cloud')
  })
})
