import * as pulumi from '@pulumi/pulumi'
import * as vercel from '@pulumiverse/vercel'

export interface VercelStackConfig {
  vercelTeamId: string
  vercelTeamSlug: string
  vercelProjectId: string
  vercelProjectName: string
}

export interface VercelStackResult {
  config: VercelStackConfig
  project: vercel.Project
  wwwDomain: vercel.ProjectDomain
  apexDomain: vercel.ProjectDomain
  outputs: {
    vercelTeamId: string
    vercelTeamSlug: string
    vercelProjectId: string
    vercelProjectName: string
    projectId: pulumi.Output<string>
    projectName: pulumi.Output<string>
    primaryDomain: pulumi.Output<string>
    redirectApexDomain: pulumi.Output<string>
  }
}

export function loadVercelStackConfig(): VercelStackConfig {
  const config = new pulumi.Config()
  const vercelConfig = new pulumi.Config('vercel')

  return {
    vercelTeamId: vercelConfig.require('team'),
    vercelTeamSlug: config.require('vercelTeamSlug'),
    vercelProjectId: config.require('vercelProjectId'),
    vercelProjectName: config.require('vercelProjectName'),
  }
}

export function createVercelStack(
  stackConfig: VercelStackConfig = loadVercelStackConfig(),
): VercelStackResult {
  const { vercelTeamId, vercelTeamSlug, vercelProjectId, vercelProjectName } = stackConfig

  const project = new vercel.Project('markuswagner-cloud', {
    autoAssignCustomDomains: true,
    automaticallyExposeSystemEnvironmentVariables: true,
    buildMachineType: 'basic',
    framework: 'nuxtjs',
    gitComments: {
      onCommit: false,
      onPullRequest: true,
    },
    gitForkProtection: true,
    gitRepository: {
      productionBranch: 'main',
      repo: 'CloudDevCrusader/my-new-homepage',
      type: 'github',
    },
    installCommand: 'pnpm install && pnpm rebuild better-sqlite3',
    manageDeploymentProtection: true,
    managePassport: true,
    manageTrustedSources: true,
    name: vercelProjectName,
    nodeVersion: '26.x',
    oidcTokenConfig: {
      issuerMode: 'team',
    },
    prioritiseProductionBuilds: true,
    protectedSourcemaps: true,
    resourceConfig: {
      fluid: true,
      functionDefaultRegions: ['iad1'],
    },
    teamId: vercelTeamId,
    vercelAuthentication: {
      deploymentType: 'standard_protection_new',
    },
  }, {
    protect: true,
  })

  const wwwDomain = new vercel.ProjectDomain('markuswagner-cloud-www', {
    domain: 'www.markuswagner.cloud',
    projectId: project.id,
    teamId: vercelTeamId,
  }, {
    protect: true,
  })

  const apexDomain = new vercel.ProjectDomain('markuswagner-cloud-apex', {
    domain: 'markuswagner.cloud',
    projectId: project.id,
    redirect: wwwDomain.domain,
    redirectStatusCode: 308,
    teamId: vercelTeamId,
  }, {
    protect: true,
  })

  return {
    config: stackConfig,
    project,
    wwwDomain,
    apexDomain,
    outputs: {
      vercelTeamId,
      vercelTeamSlug,
      vercelProjectId,
      vercelProjectName,
      projectId: project.id,
      projectName: project.name,
      primaryDomain: wwwDomain.domain,
      redirectApexDomain: apexDomain.domain,
    },
  }
}
