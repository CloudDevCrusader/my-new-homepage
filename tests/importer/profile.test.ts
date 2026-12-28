import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import matter from 'gray-matter'
import { describe, expect, it } from 'vitest'
import { discoverRoot } from '../../importer/discover'
import { extractClientsAndSound, extractProfile, type ClientEntry, type ContactEntry } from '../../importer/profile'
import { runImport } from '../../importer/run'
import type { AudioEmbed } from '../../app/utils/audioEmbeds'

const INPUT = path.resolve(__dirname, '../../notion-export')
const ALLOWLIST = path.resolve(__dirname, '../../importer/contact-allowlist.json')
const allow = JSON.parse(fs.readFileSync(ALLOWLIST, 'utf8')) as ContactEntry[]
const rootInfo = discoverRoot(INPUT)
const rootText = fs.readFileSync(rootInfo.file, 'utf8')
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'prof-'))
const makeCtx = () => ({ exportDir: rootInfo.exportDir, assetDirName: path.basename(rootInfo.assetDir), assets: new Map<string, string>() })

describe('extractProfile (real export)', () => {
  it('emits exactly the allowlisted contact once each, in order', () => {
    const p = extractProfile(rootText, allow)
    expect(p.data.id).toBe('profile')
    expect(p.data.type).toBe('profile')
    expect((p.data.contact as ContactEntry[]).map(c => c.type)).toEqual(['email', 'linkedin'])
  })
  it('body has the intro and no raw contact block', () => {
    const { body } = extractProfile(rootText, allow)
    expect(body).toMatch(/^Hi, my name is Markus/)
    expect(body).toMatch(/Key Strengths/)
    expect(body).not.toMatch(/<aside|tel:|mailto:|actively seeking/)
  })
  it('dedupes a duplicated allowlist entry', () => {
    const p = extractProfile(rootText, [allow[1]!, allow[1]!])
    expect(p.data.contact).toHaveLength(1)
  })
  it('omits LinkedIn when not allowlisted', () => {
    const p = extractProfile(rootText, [allow[0]!])
    expect((p.data.contact as ContactEntry[]).map(c => c.type)).toEqual(['email'])
  })
  it('phone appears only when explicitly allowlisted', () => {
    const num = /tel:(\d+)/.exec(rootText)![1]!
    const phone: ContactEntry = { type: 'phone', label: 'Phone', value: num, href: `tel:${num}` }
    const p = extractProfile(rootText, [...allow, phone])
    expect((p.data.contact as ContactEntry[]).map(c => c.type)).toContain('phone')
  })
  it('throws when an allowlist entry is absent from the export', () => {
    const bad: ContactEntry = { type: 'email', label: 'X', value: 'nobody@example.invalid', href: 'mailto:nobody@example.invalid' }
    expect(() => extractProfile(rootText, [bad])).toThrow(/not found in export/)
  })
})

describe('runImport profile output', () => {
  it('writes profile.md with allowlisted contact and no phone', () => {
    const out = tmp()
    runImport({ input: INPUT, out })
    const text = fs.readFileSync(path.join(out, 'content/en/profile/profile.md'), 'utf8')
    const { data } = matter(text)
    expect(data.type).toBe('profile')
    expect(data.contact).toHaveLength(2)
    expect(text).not.toMatch(/tel:/)
  })

  it('writes all 8 client logos to out/public/notion and propagates clients + audioEmbeds to EN and DE profiles', () => {
    const out = tmp()
    runImport({ input: INPUT, out })
    const enData = matter(fs.readFileSync(path.join(out, 'content/en/profile/profile.md'), 'utf8')).data
    const deData = matter(fs.readFileSync(path.join(out, 'content/de/profile/profile.md'), 'utf8')).data

    const enClients = enData.clients as ClientEntry[]
    const deClients = deData.clients as ClientEntry[]
    const enEmbeds = enData.audioEmbeds as AudioEmbed[]
    const deEmbeds = deData.audioEmbeds as AudioEmbed[]

    expect(enClients).toHaveLength(8)
    expect(deClients).toEqual(enClients)
    for (const client of enClients) {
      expect(client.logo).toMatch(/^\/notion\//)
      expect(client.name).not.toMatch(/\.(webp|jpeg|jpg|png)$/i)
      const assetPath = path.join(out, 'public', client.logo.slice(1))
      expect(fs.existsSync(assetPath), `expected asset ${assetPath}`).toBe(true)
    }
    expect(enClients.some(c => c.logo === '/notion/landeshauptstadt-stuttgart-logo.jpeg')).toBe(true)

    expect(enEmbeds).toHaveLength(2)
    expect(deEmbeds).toEqual(enEmbeds)
    expect(enEmbeds.map(e => e.provider)).toEqual(['soundcloud', 'mixcloud'])
    expect(JSON.stringify(enEmbeds)).not.toContain('indify.co')
  })
})

describe('extractClientsAndSound (real export & fail-closed)', () => {
  it('extracts 8 clients with proper-noun labels and sanitized Stuttgart path plus both audio embeds', () => {
    const ctx = makeCtx()
    const { clients, audioEmbeds } = extractClientsAndSound(rootText, rootInfo.exportDir, ctx)

    expect(clients).toHaveLength(8)
    for (const client of clients) {
      expect(client.name.length).toBeGreaterThan(0)
      expect(client.name).not.toMatch(/\.(webp|jpeg|jpg|png)$/i)
    }
    expect(clients.find(c => c.name === 'Landeshauptstadt Stuttgart')?.logo)
      .toBe('/notion/landeshauptstadt-stuttgart-logo.jpeg')
    expect(audioEmbeds).toHaveLength(2)
    expect(audioEmbeds.map(e => e.id)).toEqual(['soundcloud-playlist', 'mixcloud-diox-dj'])
    expect(JSON.stringify(audioEmbeds)).not.toContain('indify.co')
  })

  it('throws deterministically on disallowed embed hosts and non-HTTPS or protocol-relative schemes', () => {
    const badInputs = [
      'https://evil.example/embed',
      'https://indify.co/widgets/live/progressBar/abc',
      'http://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/1631144494',
      '[x](javascript:alert(1))',
      'javascript:alert(1)',
      'data:text/html,hi',
      'vbscript:msgbox(1)',
      '[x](//w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/1631144494)',
      '//w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/1631144494',
    ]

    for (const payload of badInputs) {
      const injected = rootText.replace(/(### My Sound[^\n]*\n)/, `$1\n${payload}\n`)
      expect(
        () => extractClientsAndSound(injected, rootInfo.exportDir, makeCtx()),
        `expected throw for payload: ${payload}`,
      ).toThrow(/disallowed or invalid audio embed URL/)
    }
  })

  it('throws deterministically when Key Client logos are missing', () => {
    const withoutClients = rootText.replace(/^# Key Clients: Our Success Stories[\s\S]*?(?=^# (?!Key Clients))/m, '')
    expect(() => extractClientsAndSound(withoutClients, rootInfo.exportDir, makeCtx()))
      .toThrow(/no Key Client logos found/)
  })
})
