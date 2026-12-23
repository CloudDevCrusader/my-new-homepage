import { execFile } from 'node:child_process'
import path from 'node:path'
import { promisify } from 'node:util'
import { describe, expect, it } from 'vitest'

const execFileAsync = promisify(execFile)
const INFRA_DIR = path.resolve(__dirname, '../..')

interface PulumiConfigEntry {
  value?: string
  secret: boolean
}

interface PulumiCheckpointResource {
  urn: string
  type: string
  id?: string
  protect?: boolean
}

interface PulumiPreviewStep {
  op: string
  urn: string
  newState?: {
    outputs?: Record<string, unknown>
  }
}

interface PulumiPreviewJson {
  steps: PulumiPreviewStep[]
  changeSummary: Record<string, number>
}

async function runPulumiJson<T>(args: string[]): Promise<T> {
  const { stdout } = await execFileAsync('pulumi', args, {
    cwd: INFRA_DIR,
    maxBuffer: 10 * 1024 * 1024,
  })
  return JSON.parse(stdout) as T
}

describe('Pulumi Vercel stack (integration)', () => {
  it('configures dev stack with expected Vercel IDs and an encrypted API token', async () => {
    const config = await runPulumiJson<Record<string, PulumiConfigEntry>>([
      'config',
      '--stack',
      'dev',
      '--json',
    ])

    expect(config['vercel:team']).toEqual({
      value: 'team_eQj5qdeVCVpD1xLz3Urrs5Dq',
      secret: false,
    })
    expect(config['infrastructure:vercelProjectId']).toEqual({
      value: 'prj_kasZEVrIaWq8lVarGBlMympwwXAo',
      secret: false,
    })
    expect(config['infrastructure:vercelProjectName']).toEqual({
      value: 'markuswagner-cloud',
      secret: false,
    })
    expect(config['infrastructure:vercelTeamSlug']).toEqual({
      value: 'cloudcrusaders-projects',
      secret: false,
    })
    expect(config['vercel:apiToken']).toMatchObject({ secret: true })
  }, 30_000)

  it('tracks protected Vercel project and domain resources in stack state', async () => {
    const exported = await runPulumiJson<{
      deployment: { resources: PulumiCheckpointResource[] }
    }>(['stack', 'export', '--stack', 'dev'])

    const resources = exported.deployment.resources
    const project = resources.find(
      r => r.type === 'vercel:index/project:Project' && r.urn.endsWith('::markuswagner-cloud'),
    )
    const wwwDomain = resources.find(
      r => r.type === 'vercel:index/projectDomain:ProjectDomain' && r.urn.endsWith('::markuswagner-cloud-www'),
    )
    const apexDomain = resources.find(
      r => r.type === 'vercel:index/projectDomain:ProjectDomain' && r.urn.endsWith('::markuswagner-cloud-apex'),
    )

    expect(project).toMatchObject({
      id: 'prj_kasZEVrIaWq8lVarGBlMympwwXAo',
      protect: true,
    })
    expect(wwwDomain).toMatchObject({
      protect: true,
    })
    expect(apexDomain).toMatchObject({
      protect: true,
    })
  }, 30_000)

  it('runs pulumi preview against live Vercel API with zero resource drift', async () => {
    const preview = await runPulumiJson<PulumiPreviewJson>([
      'preview',
      '--stack',
      'dev',
      '--json',
      '--show-sames',
      '--non-interactive',
    ])

    expect(preview.changeSummary.create ?? 0).toBe(0)
    expect(preview.changeSummary.update ?? 0).toBe(0)
    expect(preview.changeSummary.delete ?? 0).toBe(0)
    expect(preview.changeSummary.replace ?? 0).toBe(0)
    expect(preview.changeSummary.same).toBe(4)

    const stepsByUrn = new Map(preview.steps.map(step => [step.urn, step.op]))
    expect(stepsByUrn.get('urn:pulumi:dev::infrastructure::pulumi:pulumi:Stack::infrastructure-dev')).toBe('same')
    expect(stepsByUrn.get('urn:pulumi:dev::infrastructure::vercel:index/project:Project::markuswagner-cloud')).toBe('same')
    expect(stepsByUrn.get('urn:pulumi:dev::infrastructure::vercel:index/projectDomain:ProjectDomain::markuswagner-cloud-www')).toBe('same')
    expect(stepsByUrn.get('urn:pulumi:dev::infrastructure::vercel:index/projectDomain:ProjectDomain::markuswagner-cloud-apex')).toBe('same')
  }, 60_000)
})
