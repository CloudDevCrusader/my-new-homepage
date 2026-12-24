import type { ComarkParseFn, ComarkPlugin, MarkdownDocument, Node } from 'comark'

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

const SAFE_SHIKI_STYLE_RE = /^(?:(?:--shiki-[a-z0-9-]+|color|background-color|font-style|font-weight|text-decoration):\s*(?!.*(?:url|expression|javascript))[^;{}()<>]+;?\s*)+$/i

let plainParserPromise: Promise<ComarkParseFn> | null = null
let highlightedParserPromise: Promise<ComarkParseFn> | null = null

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

function sanitizeNodes(nodes: Node[], allowedRoutes: Set<string>): Node[] {
  const out: Node[] = []

  for (const node of nodes) {
    if (typeof node === 'string') {
      out.push(node)
      continue
    }
    if (!Array.isArray(node) || typeof node[0] !== 'string')
      continue

    const [rawTag, rawProps, ...rawChildren] = node
    const tag = rawTag.toLowerCase()
    if (FORBIDDEN_TAGS.has(tag))
      continue

    const sanitizedChildren = sanitizeNodes(rawChildren, allowedRoutes)

    if (tag === 'a') {
      const rawHref = typeof rawProps?.href === 'string' ? rawProps.href : ''
      const path = normalizeAssistantRoute(rawHref)
      if (path && allowedRoutes.has(path)) {
        out.push(['a', { href: path }, ...sanitizedChildren])
      }
      else {
        out.push(...sanitizedChildren)
      }
      continue
    }

    if (ALLOWED_TAGS.has(tag)) {
      out.push([tag, sanitizeProps(tag, rawProps), ...sanitizedChildren])
      continue
    }

    // Unwrap unknown or component tags so arbitrary Vue components never mount.
    out.push(...sanitizedChildren)
  }

  return out
}

/**
 * Walk a parsed Comark AST from untrusted model output, enforcing the route
 * allowlist on links and dropping raw HTML, media, and component tags.
 */
export function sanitizeAssistantAst(doc: MarkdownDocument, allowedRoutes: Set<string>): MarkdownDocument {
  return {
    nodes: sanitizeNodes(doc?.nodes ?? [], allowedRoutes),
    frontmatter: {},
    meta: {},
  }
}

const allowLinksForSanitizer: ComarkPlugin = {
  name: 'allow-links-for-sanitizer',
  markdownItPlugins: [
    (md: { validateLink: () => boolean }) => {
      // Let markdown-exit tokenize unsafe schemes (e.g. javascript:) as <a> nodes
      // so security() and sanitizeAssistantAst() downgrade them to plain text
      // without leaking raw URL text.
      md.validateLink = () => true
    },
  ],
}

async function createParser(highlight: boolean): Promise<ComarkParseFn> {
  const [{ createMarkdownParser }, { default: html }, { default: security }] = await Promise.all([
    import('comark'),
    import('comark/plugins/html'),
    import('comark/plugins/security'),
  ])

  const plugins: ComarkPlugin[] = [
    allowLinksForSanitizer,
    html({ markdown: false }),
  ]

  if (highlight) {
    const [
      { default: shiki },
      { default: githubLight },
      { default: githubDark },
      { default: typescript },
      { default: tsx },
      { default: javascript },
      { default: jsx },
      { default: vue },
      { default: json },
      { default: bash },
      { default: yaml },
      { default: css },
      { default: htmlLang },
      { default: sql },
      { default: dockerfile },
    ] = await Promise.all([
      import('@comark/plugin-shiki/core'),
      import('@shikijs/themes/github-light'),
      import('@shikijs/themes/github-dark'),
      import('@shikijs/langs/typescript'),
      import('@shikijs/langs/tsx'),
      import('@shikijs/langs/javascript'),
      import('@shikijs/langs/jsx'),
      import('@shikijs/langs/vue'),
      import('@shikijs/langs/json'),
      import('@shikijs/langs/bash'),
      import('@shikijs/langs/yaml'),
      import('@shikijs/langs/css'),
      import('@shikijs/langs/html'),
      import('@shikijs/langs/sql'),
      import('@shikijs/langs/dockerfile'),
    ])

    plugins.push(shiki({
      themes: { light: githubLight, dark: githubDark },
      languages: [typescript, tsx, javascript, jsx, vue, json, bash, yaml, css, htmlLang, sql, dockerfile],
      inlineCode: false,
    }))
  }

  plugins.push(security({
    blockedTags: [...FORBIDDEN_TAGS],
    allowDataImages: false,
  }))

  return createMarkdownParser({
    registerDefaultPlugins: false,
    autoClose: true,
    autoUnwrap: false,
    headingIds: true,
    plugins,
  })
}

async function getParser(highlight: boolean): Promise<ComarkParseFn> {
  if (highlight) {
    highlightedParserPromise ??= createParser(true)
    return highlightedParserPromise
  }

  plainParserPromise ??= createParser(false)
  return plainParserPromise
}

/**
 * Parse untrusted assistant Markdown via Comark with components disabled,
 * raw HTML routed through the sanitizer, and the resulting AST enforced
 * against `allowedRoutes`.
 */
export async function parseAssistantMarkdown(
  markdown: string,
  allowedRoutes: Set<string>,
  options: { highlight?: boolean, streaming?: boolean } = {},
): Promise<MarkdownDocument> {
  const input = markdown ?? ''
  if (!input.trim())
    return { nodes: [], frontmatter: {}, meta: {} }

  const parser = await getParser(Boolean(options.highlight))
  const parsed = await parser(input.replace(/\r\n/g, '\n'), { streaming: Boolean(options.streaming) })
  return sanitizeAssistantAst(parsed, allowedRoutes)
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
