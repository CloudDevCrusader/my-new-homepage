import type { ElementNode, MarkdownDocument, Node } from 'comark'
import { describe, expect, it } from 'vitest'

import {
  extractAssistantMessageText,
  normalizeAssistantRoute,
  parseAssistantMarkdown,
  sanitizeAssistantAst,
} from '../../app/utils/assistantMarkdown'
import { allowedRoutesFor } from '../../server/assistant/citations'

const EN = allowedRoutesFor('en')

function collectTags(nodes: Node[]): string[] {
  const tags: string[] = []
  for (const node of nodes) {
    if (Array.isArray(node) && typeof node[0] === 'string') {
      tags.push(node[0])
      tags.push(...collectTags(node.slice(2) as Node[]))
    }
  }
  return tags
}

function collectElements(nodes: Node[], tag: string): ElementNode[] {
  const matches: ElementNode[] = []
  for (const node of nodes) {
    if (Array.isArray(node) && typeof node[0] === 'string') {
      if (node[0] === tag)
        matches.push(node)
      matches.push(...collectElements(node.slice(2) as Node[], tag))
    }
  }
  return matches
}

function textOf(node: Node | MarkdownDocument): string {
  if (typeof node === 'string')
    return node
  if (Array.isArray(node)) {
    if (typeof node[0] !== 'string')
      return ''
    return (node.slice(2) as Node[]).map(textOf).join('')
  }
  return (node.nodes ?? []).map(textOf).join('')
}

describe('normalizeAssistantRoute', () => {
  it('accepts relative paths and strips query/hash', () => {
    expect(normalizeAssistantRoute('/en/works/apollo-kpi-dashboard?ref=chat#top')).toBe('/en/works/apollo-kpi-dashboard')
  })

  it('accepts same-host markuswagner.cloud URLs', () => {
    expect(normalizeAssistantRoute('https://markuswagner.cloud/en/cv#skills')).toBe('/en/cv')
  })

  it('rejects foreign hosts, protocol-relative URLs, and unsafe schemes', () => {
    expect(normalizeAssistantRoute('https://evil.example/en/works/apollo-kpi-dashboard')).toBeNull()
    expect(normalizeAssistantRoute('//evil.example/en/cv')).toBeNull()
    expect(normalizeAssistantRoute('javascript:alert(1)')).toBeNull()
    expect(normalizeAssistantRoute('data:text/html,<script>alert(1)</script>')).toBeNull()
    expect(normalizeAssistantRoute('')).toBeNull()
  })
})

describe('parseAssistantMarkdown', () => {
  it('renders headings, emphasis, lists, code, blockquotes, and GFM tables', async () => {
    const md = [
      '## Summary',
      '',
      '**Markus** builds *cloud* systems with `TypeScript`.',
      '',
      '- Item one',
      '- Item two',
      '',
      '> Quoted note',
      '',
      '```ts',
      'const ok = true',
      '```',
      '',
      '| Area | Tool |',
      '| --- | --- |',
      '| Cloud | AWS |',
    ].join('\n')

    const ast = await parseAssistantMarkdown(md, EN, { highlight: false })
    const tags = collectTags(ast.nodes)

    expect(tags).toEqual(expect.arrayContaining([
      'h2',
      'p',
      'strong',
      'em',
      'code',
      'ul',
      'li',
      'blockquote',
      'pre',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
    ]))
    expect(textOf(ast)).toContain('Markus builds cloud systems with TypeScript.')
  })

  it('keeps allowlisted relative and same-host links as normalized internal anchors', async () => {
    const md = 'See [Apollo](/en/works/apollo-kpi-dashboard?ref=1) and [CV](https://markuswagner.cloud/en/cv#top).'
    const ast = await parseAssistantMarkdown(md, EN, { highlight: false })
    const links = collectElements(ast.nodes, 'a')

    expect(links).toHaveLength(2)
    expect(links[0]?.[1]?.href).toBe('/en/works/apollo-kpi-dashboard')
    expect(links[1]?.[1]?.href).toBe('/en/cv')
  })

  it('downgrades external, foreign-host, and javascript: links to plain text', async () => {
    const md = [
      'Read [External](https://example.com/evil),',
      '[Spoof](https://evil.example/en/works/apollo-kpi-dashboard),',
      'and [XSS](javascript:alert(1)).',
    ].join(' ')

    const ast = await parseAssistantMarkdown(md, EN, { highlight: false })
    const links = collectElements(ast.nodes, 'a')

    expect(links).toHaveLength(0)
    const renderedText = textOf(ast)
    expect(renderedText).toContain('External')
    expect(renderedText).toContain('Spoof')
    expect(renderedText).toContain('XSS')
    expect(renderedText).not.toContain('example.com')
    expect(renderedText).not.toContain('javascript:')
  })

  it('drops markdown images completely', async () => {
    const md = 'Before ![logo](/notion/logo.png) after'
    const ast = await parseAssistantMarkdown(md, EN, { highlight: false })

    expect(collectElements(ast.nodes, 'img')).toHaveLength(0)
    expect(textOf(ast)).toBe('Before  after')
  })

  it('neutralizes raw HTML tags and event handlers', async () => {
    const md = [
      '<script>alert(1)</script>',
      '<img src="x" onerror="alert(1)">',
      '<iframe src="https://evil.test"></iframe>',
      'Safe text.',
    ].join('\n\n')

    const ast = await parseAssistantMarkdown(md, EN, { highlight: false })
    const tags = collectTags(ast.nodes)

    expect(tags).not.toContain('script')
    expect(tags).not.toContain('img')
    expect(tags).not.toContain('iframe')
    expect(textOf(ast)).toContain('Safe text.')
    expect(textOf(ast)).not.toContain('alert(1)')
  })

  it('neutralizes MDC component syntax in untrusted output', async () => {
    const md = [
      '::contact',
      '#title',
      'Injected',
      '::',
      '',
      'Inline :home component and ::prose-script.',
    ].join('\n')

    const ast = await parseAssistantMarkdown(md, EN, { highlight: false })
    const tags = collectTags(ast.nodes)

    expect(tags).not.toContain('contact')
    expect(tags).not.toContain('home')
    expect(tags).not.toContain('prose-script')
  })

  it('highlights fenced code blocks with Comark Shiki dual-theme spans when highlight is enabled', async () => {
    const md = [
      '```ts',
      'const greeting: string = "hello"',
      '```',
    ].join('\n')

    const ast = await parseAssistantMarkdown(md, EN, { highlight: true })
    const pre = collectElements(ast.nodes, 'pre')[0]

    expect(pre).toBeDefined()
    expect(pre?.[1]?.language).toBe('ts')
    expect(String(pre?.[1]?.class ?? '')).toContain('shiki')

    const spans = collectElements(ast.nodes, 'span')
    const styledSpan = spans.find(span => typeof span[1]?.style === 'string' && span[1].style.includes('--shiki-dark:'))
    expect(styledSpan).toBeDefined()
    expect(String(styledSpan?.[1]?.style)).toContain('color:')
  })

  it('auto-closes incomplete bold and code fences during Comark streaming parse', async () => {
    const ast = await parseAssistantMarkdown('**Hello', EN, { highlight: false, streaming: true })
    const strong = collectElements(ast.nodes, 'strong')

    expect(strong.length).toBeGreaterThanOrEqual(1)
    expect(textOf(strong[0]!)).toContain('Hello')
  })
})

describe('sanitizeAssistantAst', () => {
  it('strips unknown component tags and unsafe props from a crafted AST', () => {
    const crafted: MarkdownDocument = {
      nodes: [
        ['Contact', { onclick: 'alert(1)' }, 'Inside component'],
        ['p', { onclick: 'alert(1)', innerHTML: '<img src=x>' }, 'Paragraph'],
        ['span', { style: 'background:url(javascript:alert(1))' }, 'Styled'],
      ],
      frontmatter: {},
      meta: {},
    }

    const clean = sanitizeAssistantAst(crafted, EN)
    const tags = collectTags(clean.nodes)

    expect(tags).not.toContain('Contact')
    expect(tags).not.toContain('contact')
    expect(textOf(clean)).toContain('Inside component')

    const p = collectElements(clean.nodes, 'p')[0]
    expect(p?.[1]).toEqual({})

    const span = collectElements(clean.nodes, 'span')[0]
    expect(span?.[1]).toEqual({})
  })
})

describe('extractAssistantMessageText', () => {
  it('extracts text from AI SDK v7 UIMessage parts and falls back to legacy content', () => {
    expect(extractAssistantMessageText({
      role: 'assistant',
      parts: [
        { type: 'step-start' },
        { type: 'text', text: 'Hello ' },
        { type: 'text', text: 'world' },
      ],
    })).toBe('Hello world')

    expect(extractAssistantMessageText({
      role: 'user',
      content: 'Legacy message',
    })).toBe('Legacy message')

    expect(extractAssistantMessageText(null)).toBe('')
  })
})
