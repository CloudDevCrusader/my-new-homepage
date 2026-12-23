import { describe, expect, it } from 'vitest'
import { upsertEnvContent } from '../../scripts/sync-env-from-pulumi.mjs'

describe('sync-env-from-pulumi upsertEnvContent', () => {
  it('updates existing active and commented keys in place without disturbing unrelated vars', () => {
    const existing = [
      'NUXT_PRIVATE_RESEND_API_KEY=re_secret_123',
      '# VERCEL_ORG_ID=team_old',
      'VERCEL_PROJECT_ID=prj_old',
      'FLAGS=vf_server_keep',
      '',
    ].join('\n')

    const updated = upsertEnvContent(existing, {
      VERCEL_ORG_ID: 'team_new',
      VERCEL_PROJECT_ID: 'prj_new',
      VERCEL_TOKEN: 'vcp_tok_abc',
    })

    expect(updated).toContain('NUXT_PRIVATE_RESEND_API_KEY=re_secret_123')
    expect(updated).toContain('FLAGS=vf_server_keep')
    expect(updated).toContain('VERCEL_ORG_ID=team_new')
    expect(updated).not.toContain('# VERCEL_ORG_ID=team_old')
    expect(updated).toContain('VERCEL_PROJECT_ID=prj_new')
    expect(updated).not.toContain('VERCEL_PROJECT_ID=prj_old')
    expect(updated).toContain('VERCEL_TOKEN=vcp_tok_abc')
    expect(updated.endsWith('\n')).toBe(true)
  })

  it('is idempotent across repeated runs and creates cleanly from empty content', () => {
    const first = upsertEnvContent('', {
      VERCEL_ORG_ID: 'team_123',
      VERCEL_PROJECT_ID: 'prj_456',
    })
    const second = upsertEnvContent(first, {
      VERCEL_ORG_ID: 'team_123',
      VERCEL_PROJECT_ID: 'prj_456',
    })

    expect(first).toContain('VERCEL_ORG_ID=team_123')
    expect(first).toContain('VERCEL_PROJECT_ID=prj_456')
    expect(second).toBe(first)
  })
})
