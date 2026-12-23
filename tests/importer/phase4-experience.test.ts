// Phase 4 gap closure: SECT-03 / D-02.
// The timeline renders experience_<locale> ordered by `order`; this test pins the
// generated role records to the source date-heading order (newest first) and the
// structured frontmatter/body the timeline component depends on.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import matter from 'gray-matter'
import { describe, expect, it } from 'vitest'
import { discoverRoot } from '../../importer/discover'
import { runImport } from '../../importer/run'

const INPUT = path.resolve(__dirname, '../../notion-export')

interface Role { file: string, data: Record<string, unknown>, body: string }

function sourceDates(): string[] {
  const text = matter(fs.readFileSync(discoverRoot(INPUT).file, 'utf8')).content
  return [...text.matchAll(/^## (\d{4}-\d{2})\s*[—–-]*\s*$/gm)].map(m => m[1]!)
}

function generatedRoles(out: string): Role[] {
  const dir = path.join(out, 'content/en/experience')
  return fs.readdirSync(dir).filter(f => f.endsWith('.md')).map((file) => {
    const { data, content } = matter(fs.readFileSync(path.join(dir, file), 'utf8'))
    return { file, data, body: content }
  })
}

describe('experience timeline data contract (SECT-03, D-02)', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'phase4-experience-'))
  const dates = sourceDates()
  const roles = (() => {
    runImport({ input: INPUT, out })
    return generatedRoles(out)
  })()
  const byOrder = [...roles].sort((a, b) => Number(a.data.order) - Number(b.data.order))

  it('has one role per date heading in the real export', () => {
    expect(dates.length).toBeGreaterThan(1)
    expect(roles).toHaveLength(dates.length)
  })

  it('orders roles exactly in source order (newest first, no gaps)', () => {
    expect(byOrder.map(r => r.data.from)).toEqual(dates)
    expect(byOrder.map(r => r.data.order)).toEqual(dates.map((_, i) => i))
  })

  it('orders by end date descending (source order)', () => {
    const tos = byOrder.map(r => String(r.data.to))
    expect([...tos].sort().reverse()).toEqual(tos)
  })

  it('provides the structured fields the timeline item renders', () => {
    for (const role of roles) {
      expect(String(role.data.from), role.file).toMatch(/^\d{4}-\d{2}$/)
      expect(String(role.data.to), role.file).toMatch(/^\d{4}-\d{2}$/)
      for (const key of ['company', 'position', 'logo'] as const) {
        expect(typeof role.data[key], `${role.file} ${key}`).toBe('string')
        expect(String(role.data[key]).trim(), `${role.file} ${key}`).not.toBe('')
      }
      expect(String(role.data.type), role.file).toBe('experience')
      expect(String(role.data.title), role.file).toBe(`${role.data.position} — ${role.data.company}`)
      expect(String(role.data.logo), role.file).toMatch(/^\/notion\/\S+$/)
      expect(fs.existsSync(path.join(out, 'public', String(role.data.logo))), role.file).toBe(true)
    }
  })

  it('keeps Core Business and task bodies as cleaned markdown', () => {
    for (const role of roles) expect(role.body, role.file).toContain('### Core Business')
    const all = roles.map(r => r.body).join('\n')
    expect(all).toMatch(/### (?:My )?Core Tasks:?/)
    expect(all).toContain('### My Tasks')
  })

  it('marks freelance and part-time roles with the modelled kind', () => {
    const kinds = new Set(roles.map(r => r.data.kind).filter(Boolean))
    expect(kinds).toEqual(new Set(['freelance', 'part-time']))
  })

  it('has no external hotlinked images in role bodies (D-07)', () => {
    for (const role of roles) {
      expect(role.body, role.file).not.toMatch(/src="https?:\/\/|!\[[^\]]*\]\(https?:\/\//)
    }
  })

  it('pairs each experience role with its own banner image from the export', () => {
    const byId = new Map(roles.map(r => [String(r.data.id), r.body]))
    expect(byId.get('wirl-ingenieure-co-kg-2025-06')).toContain('/notion/riddle-rush-responsive-showcase.svg')
    expect(byId.get('wirl-ingenieure-co-kg-2025-06')).not.toContain('/notion/office.jpg')
    expect(byId.get('compoundio-technology-holding-gmbh-2023-07')).toContain('/notion/office.jpg')
    expect(byId.get('dtad-gmbh-2023-11')).toContain('/notion/oip.jpg')
    expect(byId.get('alarm-it-factory-2023-05')).toContain('/notion/de-sps-2024-grafik-website-neu-1200x720.png')
    expect(byId.get('zoi-techcon-gmbh-2018-09')).toContain('/notion/inside-zoi.jpg')
    expect(byId.get('netvico-gmbh-2016-05')).toContain('/notion/netvico-referenz-stuttgarter-kickers-4.jpg')
    expect(byId.get('friedie-gmbh-2015-10')).toContain('/notion/fridie-programmierer-quc7uuli2ybyidvxnkljr2tbbthwz05fugjagqa6q0.jpg')
    expect(byId.get('mediverbund-ag-2015-07')).toContain('/notion/mediverbun-health-auf-hand-shutterstock-marketing-scaled.jpg')
    expect(byId.get('k-k-information-services-2012-09')).toContain('/notion/k-k-information-services-gmbh-wissintra-ng-image.png')
  })

  it('deduplicates byte-identical images within certifications and project pages', () => {
    const certs = fs.readFileSync(path.join(out, 'content/en/certifications/certifications.md'), 'utf8')
    const certImgs = certs.match(/!\[[^\]]*\]\(\/notion\/[^)]+\)/g) ?? []
    expect(certImgs).toHaveLength(2)

    const tutorial = fs.readFileSync(path.join(out, 'content/en/project/tutorialtranslator-net.md'), 'utf8')
    const tutorialImgs = tutorial.match(/!\[[^\]]*\]\(\/notion\/[^)]+\)/g) ?? []
    expect(tutorialImgs).toHaveLength(1)
  })
})
