import { describe, expect, it } from 'vitest'
import { splitExperience } from '../../importer/experience'
import { clean } from '../../importer/clean'

const FIXTURE = `![hero](/notion/hero.svg)

## 2025-07—
2026-06

---

![LOGO.png](/notion/logo.png)

- Intro bullet

## Full Stack Cloud-Developer
Wirl Ingenieure & Co. KG (Freelance)

---

### Core Business

- Core A

### My Tasks

- Task A

![office.jpg](/notion/office.jpg)

## 2023-11—
2025-06

---

![](/notion/r.png)

## Full Stack Cloud-Developer
[DTAD GmbH](https://dtad.com) (Part Time)

---

### Core Business

- Core B

### My Tasks

- Task B
`

describe('splitExperience', () => {
  const roles = splitExperience(FIXTURE)

  it('yields one chunk per date heading with role frontmatter', () => {
    expect(roles).toHaveLength(2)
    expect(roles[0]!.data).toMatchObject({
      id: 'wirl-ingenieure-co-kg-2025-07',
      type: 'experience',
      from: '2025-07',
      to: '2026-06',
      company: 'Wirl Ingenieure & Co. KG',
      position: 'Full Stack Cloud-Developer',
      logo: '/notion/logo.png',
      kind: 'freelance',
      order: 0,
    })
  })

  it('handles markdown-link company and part-time kind', () => {
    expect(roles[1]!.data).toMatchObject({ company: 'DTAD GmbH', kind: 'part-time', url: 'https://dtad.com', logo: '/notion/r.png' })
    expect(roles[1]!.data.company).not.toMatch(/http|\(|\)/)
  })

  it('assigns each role its own leading banner image instead of leaving it on the previous role', () => {
    const all = roles.map(r => r.body).join('\n')
    for (const s of ['Core A', 'Task A', 'Core B', 'Task B', 'Intro bullet', '/notion/hero.svg', '/notion/office.jpg']) {
      expect(all).toContain(s)
    }
    expect(roles[0]!.body).toContain('### Core Business')
    expect(roles[0]!.body).not.toContain('Full Stack Cloud-Developer')
    expect(roles[0]!.body).toContain('/notion/hero.svg')
    expect(roles[0]!.body).not.toContain('/notion/office.jpg')
    expect(roles[1]!.body).toContain('/notion/office.jpg')
  })

  it('throws on duplicate ids', () => {
    const dup = FIXTURE.replace('2023-11', '2025-07').replace('[DTAD GmbH](https://dtad.com) (Part Time)', 'Wirl Ingenieure & Co. KG')
    expect(() => splitExperience(dup)).toThrow(/Duplicate/)
  })

  it('returns no chunks without date headings', () => {
    expect(splitExperience('## Nothing\ntext')).toEqual([])
  })
})

describe('clean external images', () => {
  it('strips external html and markdown images, keeps local ones and links', () => {
    const out = clean('<img src="https://x.com/a.png" alt="a" width="40px" />\n![b](https://x.com/b.png)\n![c](/notion/c.png)\n[l](https://x.com)\n')
    expect(out).not.toContain('x.com/a.png')
    expect(out).not.toContain('x.com/b.png')
    expect(out).toContain('![c](/notion/c.png)')
    expect(out).toContain('[l](https://x.com)')
    expect(clean(out)).toBe(out)
  })
})
