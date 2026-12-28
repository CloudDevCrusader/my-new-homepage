import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  CONTENT_TYPES,
  LOCALES,
  collectionSchema,
  frontmatterSchema,
} from '../../schemas/content-frontmatter'

describe('frontmatterSchema', () => {
  it('accepts id and title only', () => {
    expect(frontmatterSchema.safeParse({ id: 'a', title: 'T' }).success).toBe(true)
  })

  it('rejects missing id or empty title', () => {
    expect(frontmatterSchema.safeParse({ title: 'T' }).success).toBe(false)
    expect(frontmatterSchema.safeParse({ id: 'a', title: '' }).success).toBe(false)
  })

  it('keeps type and order optional, order numeric, unknown keys passed through', () => {
    expect(frontmatterSchema.safeParse({ id: 'a', title: 'T', type: 'experience', order: 2 }).success).toBe(true)
    expect(frontmatterSchema.safeParse({ id: 'a', title: 'T', order: '2' }).success).toBe(false)
    const res = frontmatterSchema.safeParse({ id: 'a', title: 'T', extra: 'x' })
    expect(res.success).toBe(true)
    expect(res.success && (res.data as Record<string, unknown>).extra).toBe('x')
  })

  it('collectionSchema accepts the same minimal record', () => {
    expect(collectionSchema.safeParse({ id: 'a', title: 'T' }).success).toBe(true)
  })

  it('accepts optional clients and audioEmbeds including omitted embed title', () => {
    const valid = frontmatterSchema.safeParse({
      id: 'profile',
      title: 'Profile',
      clients: [
        { id: 'porsche', name: 'Porsche', logo: '/notion/porsche.webp' },
      ],
      audioEmbeds: [
        {
          id: 'soundcloud-playlist',
          provider: 'soundcloud',
          title: 'SoundCloud Playlist',
          embedUrl: 'https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/1631144494&visual=true',
          externalUrl: 'https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/1631144494&visual=true',
        },
        {
          id: 'mixcloud-diox-dj',
          provider: 'mixcloud',
          embedUrl: 'https://player-widget.mixcloud.com/widget/iframe/?feed=%2Fdiox_dj%2F',
          externalUrl: 'https://www.mixcloud.com/diox_dj/',
        },
      ],
    })
    expect(valid.success).toBe(true)
  })

  it('rejects malformed clients (missing logo) and audioEmbeds (invalid provider)', () => {
    expect(frontmatterSchema.safeParse({
      id: 'profile',
      title: 'Profile',
      clients: [{ id: 'porsche', name: 'Porsche' }],
    }).success).toBe(false)

    expect(frontmatterSchema.safeParse({
      id: 'profile',
      title: 'Profile',
      audioEmbeds: [{
        id: 'bad',
        provider: 'indify',
        embedUrl: 'https://indify.co/widgets/live/progressBar/abc',
        externalUrl: 'https://indify.co/widgets/live/progressBar/abc',
      }],
    }).success).toBe(false)
  })
})

describe('constants', () => {
  it('exports locales and content types', () => {
    expect([...LOCALES]).toEqual(['en', 'de'])
    expect([...CONTENT_TYPES]).toEqual(['experience', 'education', 'skills', 'certifications', 'project', 'profile'])
  })
})

describe('schema module purity', () => {
  it('only imports from zod', () => {
    const src = readFileSync(new URL('../../schemas/content-frontmatter.ts', import.meta.url), 'utf8')
    const imports = [...src.matchAll(/^import .* from '([^']+)'/gm)].map(m => m[1])
    expect(imports).toEqual(['zod'])
  })
})
