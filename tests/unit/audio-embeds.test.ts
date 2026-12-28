import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  audioProviderLabel,
  isAllowedAudioEmbedUrl,
  isSafeExternalHttpsUrl,
  parseAudioEmbed,
  resolveSafeAudioEmbed,
} from '../../app/utils/audioEmbeds'

const ROOT = path.resolve(import.meta.dirname, '../..')

const SOUNDCLOUD_URL = 'https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/1631144494&visual=true'
const MIXCLOUD_URL = 'https://player-widget.mixcloud.com/widget/iframe/?feed=%2Fdiox_dj%2F'

describe('parseAudioEmbed and allowlist guards', () => {
  it('accepts allowlisted SoundCloud and Mixcloud HTTPS embed URLs', () => {
    expect(isAllowedAudioEmbedUrl(SOUNDCLOUD_URL)).toBe(true)
    expect(isAllowedAudioEmbedUrl(MIXCLOUD_URL)).toBe(true)

    const soundcloud = parseAudioEmbed(SOUNDCLOUD_URL)
    expect(soundcloud).toEqual({
      id: 'soundcloud-playlist',
      provider: 'soundcloud',
      title: 'SoundCloud Playlist',
      embedUrl: SOUNDCLOUD_URL,
      externalUrl: SOUNDCLOUD_URL,
    })

    const mixcloud = parseAudioEmbed(MIXCLOUD_URL)
    expect(mixcloud).toEqual({
      id: 'mixcloud-diox-dj',
      provider: 'mixcloud',
      title: 'Mixcloud Live Sets',
      embedUrl: MIXCLOUD_URL,
      externalUrl: 'https://www.mixcloud.com/diox_dj/',
    })
  })

  it('rejects indify.co, non-HTTPS schemes, dangerous schemes, protocol-relative URLs, and substring spoofs', () => {
    const rejected = [
      '',
      '   ',
      'https://indify.co/widgets/live/progressBar/abc',
      'http://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/1631144494',
      'http://player-widget.mixcloud.com/widget/iframe/?feed=%2Fdiox_dj%2F',
      'javascript:alert(1)',
      'data:text/html,hi',
      'vbscript:msgbox(1)',
      '//w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/1631144494',
      '//player-widget.mixcloud.com/widget/iframe/?feed=%2Fdiox_dj%2F',
      'https://evil.example/?ref=w.soundcloud.com',
      'https://w.soundcloud.com.evil.example/player/',
      'https://player-widget.mixcloud.com.evil.example/widget/iframe/?feed=%2Fdiox_dj%2F',
      'https://player-widget.mixcloud.com/widget/iframe/?feed=diox_dj',
      'not-a-url',
    ]

    for (const candidate of rejected) {
      expect(parseAudioEmbed(candidate), `parseAudioEmbed should reject ${candidate}`).toBeNull()
    }

    for (const candidate of rejected.filter(u => !u.includes('feed=diox_dj'))) {
      expect(isAllowedAudioEmbedUrl(candidate), `isAllowedAudioEmbedUrl should reject ${candidate}`).toBe(false)
    }
  })

  it('checks external HTTPS URLs strictly', () => {
    expect(isSafeExternalHttpsUrl('https://www.mixcloud.com/diox_dj/')).toBe(true)
    expect(isSafeExternalHttpsUrl('http://www.mixcloud.com/diox_dj/')).toBe(false)
    expect(isSafeExternalHttpsUrl('//www.mixcloud.com/diox_dj/')).toBe(false)
    expect(isSafeExternalHttpsUrl('javascript:alert(1)')).toBe(false)
    expect(isSafeExternalHttpsUrl('data:text/html,hi')).toBe(false)
    expect(isSafeExternalHttpsUrl('vbscript:msgbox(1)')).toBe(false)
    expect(isSafeExternalHttpsUrl('')).toBe(false)
  })

  it('resolveSafeAudioEmbed guards both embedUrl and externalUrl and preserves entries without title', () => {
    const validWithoutTitle = {
      id: 'mixcloud-diox-dj',
      provider: 'mixcloud' as const,
      embedUrl: MIXCLOUD_URL,
      externalUrl: 'https://www.mixcloud.com/diox_dj/',
    }
    expect(resolveSafeAudioEmbed(validWithoutTitle)).toEqual(validWithoutTitle)

    expect(resolveSafeAudioEmbed({
      ...validWithoutTitle,
      embedUrl: 'https://indify.co/widgets/live/progressBar/abc',
    })).toBeNull()

    expect(resolveSafeAudioEmbed({
      ...validWithoutTitle,
      externalUrl: 'http://www.mixcloud.com/diox_dj/',
    })).toBeNull()

    expect(resolveSafeAudioEmbed({
      ...validWithoutTitle,
      externalUrl: 'javascript:alert(1)',
    })).toBeNull()
  })

  it('returns human-readable provider labels', () => {
    expect(audioProviderLabel('soundcloud')).toBe('SoundCloud')
    expect(audioProviderLabel('mixcloud')).toBe('Mixcloud')
  })
})

describe('phase 11 i18n parity', () => {
  const CLIENT_KEYS = ['heading', 'subtitle', 'empty', 'empty_body'] as const
  const SOUND_KEYS = [
    'heading',
    'load_player',
    'unload_player',
    'open_external',
    'privacy_notice',
    'print_fallback',
    'load_error',
    'empty',
    'empty_body',
  ] as const
  const PROVIDER_TOKEN_KEYS = [
    'load_player',
    'open_external',
    'privacy_notice',
    'print_fallback',
    'load_error',
  ] as const

  it('defines non-empty Phase 11 global keys and {provider} tokens in both EN and DE', () => {
    for (const locale of ['en', 'de'] as const) {
      const json = JSON.parse(
        fs.readFileSync(path.join(ROOT, `i18n/locales/${locale}/global.json`), 'utf8'),
      ) as Record<string, unknown>

      expect(typeof json.section_loading, `${locale}.global.section_loading should be a string`).toBe('string')
      expect((json.section_loading as string).trim().length).toBeGreaterThan(0)

      const clients = json.clients as Record<string, unknown>
      expect(clients, `${locale}.global.clients should exist`).toBeTruthy()
      for (const key of CLIENT_KEYS) {
        expect(typeof clients[key], `${locale}.global.clients.${key}`).toBe('string')
        expect((clients[key] as string).trim().length, `${locale}.global.clients.${key} non-empty`).toBeGreaterThan(0)
      }

      const sound = json.sound as Record<string, unknown>
      expect(sound, `${locale}.global.sound should exist`).toBeTruthy()
      for (const key of SOUND_KEYS) {
        expect(typeof sound[key], `${locale}.global.sound.${key}`).toBe('string')
        expect((sound[key] as string).trim().length, `${locale}.global.sound.${key} non-empty`).toBeGreaterThan(0)
      }
      for (const key of PROVIDER_TOKEN_KEYS) {
        expect(sound[key], `${locale}.global.sound.${key} should include {provider}`).toContain('{provider}')
      }
    }
  })

  it('documents SoundCloud and Mixcloud click-consent embeds in both EN and DE legal.json', () => {
    for (const locale of ['en', 'de'] as const) {
      const json = JSON.parse(
        fs.readFileSync(path.join(ROOT, `i18n/locales/${locale}/legal.json`), 'utf8'),
      ) as { datenschutz?: { external_links?: { body?: string } } }

      const body = json.datenschutz?.external_links?.body ?? ''
      expect(body.length, `${locale}.legal.datenschutz.external_links.body non-empty`).toBeGreaterThan(0)
      expect(body).toContain('SoundCloud')
      expect(body).toContain('Mixcloud')
    }
  })
})
