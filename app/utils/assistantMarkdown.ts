import type { MDCElement, MDCNode, MDCRoot } from '@nuxtjs/mdc'

const FORBIDDEN_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'frame',
  'frameset',
  'object',
  'embed',
  'img',
  'picture',
  'source',
  'video',
  'audio',
  'svg',
  'math',
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'option',
  'link',
  'meta',
  'base',
])

const ALLOWED_TAGS = new Set([
  'p',
  'strong',
  'em',
  'del',
  'code',
  'pre',
  'ul',
  'ol',
  'li',
  'blockquote',
  'hr',
  'br',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
  'span',
])

const ALLOWED_PROPS_BY_TAG: Record<string, Set<string>> = {
  pre: new Set(['class', 'language', 'code', 'meta', 'filename']),
  code: new Set(['class']),
  span: new Set(['class', 'style']),
  th: new Set(['align']),
  td: new Set(['align']),
}

const SAFE_SHIKI_STYLE_RE = /^(?:--shiki-[a-z0-9-]+:\s*[^;{}()<>]+;?\s*)+$/i

type CreateMarkdownParser = typeof import('@nuxtjs/mdc/runtime')['createMarkdownParser']
type MarkdownParser = Awaited<ReturnType<CreateMarkdownParser>>

let plainParserPromise: Promise<MarkdownParser> | null = null
let highlightedParserPromise: Promise<MarkdownParser> | null = null

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i)
    if (code < 0x20 || code === 0x7F)
      return true
  }
  return false
}

/**
 * Normalize an assistant citation URL to an internal pathname if and only if
 * it points to a relative path or an http(s) URL on markuswagner.cloud.
 */
export function normalizeAssistantRoute(url: string): string | null {
  const raw = url?.trim() ?? ''
  if (!raw || hasControlChars(raw))
    return null

  try {
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw) || raw.startsWith('//')) {
      const parsed = new URL(raw, 'https://markuswagner.cloud')
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:')
        return null
      if (parsed.hostname !== 'markuswagner.cloud')
        return null
      return parsed.pathname
    }

    const path = raw.split(/[?#]/, 1)[0] ?? ''
    return path.startsWith('/') ? path : null
  }
  catch {
    return null
  }
}

function sanitizeProps(tag: string, props: Record<string, unknown> | undefined): Record<string, unknown> {
  if (!props)
    return {}
  const allowedKeys = ALLOWED_PROPS_BY_TAG[tag]
  if (!allowedKeys)
    return {}

  const clean: Record<string, unknown> = {}
  for (const key of allowedKeys) {
    const val = props[key]
    if (val === undefined || val === null)
      continue
    if (key === 'style') {
      if (typeof val === 'string' && SAFE_SHIKI_STYLE_RE.test(val.trim()))
        clean.style = val
      continue
    }
    if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean')
      clean[key] = val
  }
  return clean
}

function sanitizeNodes(nodes: MDCNode[], allowedRoutes: Set<string>): MDCNode[] {
  const out: MDCNode[] = []

  for (const node of nodes) {
    if (node.type === 'text') {
      out.push(node)
      continue
    }
    if (node.type !== 'element')
      continue

    const tag = node.tag.toLowerCase()
    if (FORBIDDEN_TAGS.has(tag))
      continue

    const sanitizedChildren = sanitizeNodes(node.children ?? [], allowedRoutes) as MDCElement['children']

    if (tag === 'a') {
      const rawHref = typeof node.props?.href === 'string' ? node.props.href : ''
      const path = normalizeAssistantRoute(rawHref)
      if (path && allowedRoutes.has(path)) {
        out.push({
          type: 'element',
          tag: 'a',
          props: { href: path },
          children: sanitizedChildren,
        })
      }
      else {
        out.push(...sanitizedChildren)
      }
      continue
    }

    if (ALLOWED_TAGS.has(tag)) {
      out.push({
        type: 'element',
        tag,
        props: sanitizeProps(tag, node.props),
        children: sanitizedChildren,
      })
      continue
    }

    // Unwrap unknown or component tags so arbitrary Vue components never mount.
    out.push(...sanitizedChildren)
  }

  return out
}

/**
 * Walk a parsed MDC AST from untrusted model output, enforcing the route
 * allowlist on links and dropping raw HTML, media, and component tags.
 */
export function sanitizeAssistantAst(root: MDCRoot, allowedRoutes: Set<string>): MDCRoot {
  return {
    type: 'root',
    children: sanitizeNodes(root?.children ?? [], allowedRoutes),
  }
}

async function getParser(highlight: boolean): Promise<MarkdownParser> {
  const { createMarkdownParser } = await import('@nuxtjs/mdc/runtime')
  const baseOptions = {
    remark: {
      plugins: {
        'remark-mdc': false as const,
      },
    },
    rehype: {
      options: {
        allowDangerousHtml: false,
      },
      plugins: {
        'rehype-raw': false as const,
        'rehype-external-links': false as const,
      },
    },
    toc: false as const,
    contentHeading: false as const,
  }

  if (highlight) {
    highlightedParserPromise ??= createMarkdownParser(baseOptions)
    return highlightedParserPromise
  }

  plainParserPromise ??= createMarkdownParser({
    ...baseOptions,
    highlight: false,
  })
  return plainParserPromise
}

/**
 * Parse untrusted assistant Markdown via `@nuxtjs/mdc` with MDC components and
 * raw HTML disabled, then sanitize the resulting AST against `allowedRoutes`.
 */
export async function parseAssistantMarkdown(
  markdown: string,
  allowedRoutes: Set<string>,
  options: { highlight?: boolean } = {},
): Promise<MDCRoot> {
  const input = markdown ?? ''
  if (!input.trim())
    return { type: 'root', children: [] }

  const parser = await getParser(Boolean(options.highlight))
  const parsed = await parser(input.replace(/\r\n/g, '\n'))
  return sanitizeAssistantAst(parsed.body, allowedRoutes)
}

/**
 * Extract plain markdown/text from either an AI SDK v7 UIMessage (`parts`)
 * or a legacy `{ content: string }` message object.
 */
export function extractAssistantMessageText(message: unknown): string {
  if (!message || typeof message !== 'object')
    return ''

  const record = message as {
    parts?: Array<{ type?: string, text?: unknown }>
    content?: unknown
  }

  if (Array.isArray(record.parts)) {
    return record.parts
      .filter(part => part?.type === 'text' && typeof part.text === 'string')
      .map(part => part.text as string)
      .join('')
  }

  return typeof record.content === 'string' ? record.content : ''
}
