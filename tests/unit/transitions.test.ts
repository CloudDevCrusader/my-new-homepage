import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = path.resolve(import.meta.dirname, '../..')

function listVueFiles(dir: string): string[] {
  const results: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory())
      results.push(...listVueFiles(full))
    else if (entry.name.endsWith('.vue'))
      results.push(full)
  }
  return results.sort()
}

function extractMediaBlocks(css: string, mediaQuery: string): string {
  const escaped = mediaQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const regex = new RegExp(`@media\\s*${escaped}\\s*\\{`, 'g')
  let combined = ''
  for (const match of css.matchAll(regex)) {
    const start = match.index! + match[0].length
    let depth = 1
    let idx = start
    while (idx < css.length && depth > 0) {
      if (css[idx] === '{')
        depth += 1
      else if (css[idx] === '}')
        depth -= 1
      idx += 1
    }
    combined += `\n${css.slice(start, idx - 1)}`
  }
  return combined
}

function getTemplateRootTags(vueSource: string): Array<{ tag: string, attrs: string }> {
  const match = vueSource.match(/<template>([\s\S]*?)<\/template>\s*$/)
  expect(match, 'page component must define a <template> block').not.toBeNull()
  const body = match![1]!.replace(/<!--[\s\S]*?-->/g, '').trim()

  const roots: Array<{ tag: string, attrs: string }> = []
  let depth = 0
  const tagRegex = /<(\/)?([a-zA-Z][\w:-]*)([\s\S]*?)(\/?)>/g
  for (const tagMatch of body.matchAll(tagRegex)) {
    const isClose = Boolean(tagMatch[1])
    const tagName = tagMatch[2]!
    const attrs = tagMatch[3] ?? ''
    const isSelfClosing = Boolean(tagMatch[4]) || ['img', 'br', 'hr', 'input', 'meta', 'link'].includes(tagName.toLowerCase())

    if (isClose) {
      depth -= 1
      continue
    }
    if (depth === 0) {
      roots.push({ tag: tagName, attrs })
    }
    if (!isSelfClosing) {
      depth += 1
    }
  }
  return roots
}

describe('Nuxt page and layout transitions configuration', () => {
  it('enables pageTransition and layoutTransition in nuxt.config.ts and disables experimental.viewTransition', () => {
    const config = fs.readFileSync(path.join(ROOT, 'nuxt.config.ts'), 'utf8')
    expect(config).toMatch(/pageTransition:\s*\{\s*name:\s*['"]page['"],\s*mode:\s*['"]out-in['"],?\s*\}/)
    expect(config).toMatch(/layoutTransition:\s*\{\s*name:\s*['"]layout['"],\s*mode:\s*['"]out-in['"],?\s*\}/)
    expect(config).not.toMatch(/viewTransition:\s*true/)
  })

  it('defines .page-* and .layout-* transition rules and neutralizes them under reduced motion and print', () => {
    const css = fs.readFileSync(path.join(ROOT, 'app/assets/style/main.css'), 'utf8')
    for (const selector of [
      '.page-enter-active',
      '.page-leave-active',
      '.page-enter-from',
      '.page-leave-to',
      '.layout-enter-active',
      '.layout-leave-active',
      '.layout-enter-from',
      '.layout-leave-to',
    ]) {
      expect(css, `missing ${selector} in main.css`).toContain(selector)
    }

    const reducedMotion = extractMediaBlocks(css, '(prefers-reduced-motion: reduce)')
    expect(reducedMotion).toContain('.page-enter-active')
    expect(reducedMotion).toContain('.layout-enter-active')
    expect(reducedMotion).toContain('transition: none !important')

    const printMedia = extractMediaBlocks(css, 'print')
    expect(printMedia).toContain('.page-enter-active')
    expect(printMedia).toContain('.layout-enter-active')
    expect(printMedia).toContain('transition: none !important')
  })

  it('removes the obsolete View Transition hook from route-loading.client.ts', () => {
    const plugin = fs.readFileSync(path.join(ROOT, 'app/plugins/route-loading.client.ts'), 'utf8')
    expect(plugin).not.toContain('page:view-transition:start')
  })

  it('defers AOS settling until page:transition:finish for transitioned routes and clears activeNav on navigation failure', () => {
    const plugin = fs.readFileSync(path.join(ROOT, 'app/plugins/aos-refresh.client.ts'), 'utf8')
    expect(plugin).toContain('pageTransition !== false')
    expect(plugin).toContain('router.afterEach')
    expect(plugin).toMatch(/if\s*\(\s*activeNav\.hasTransition\s*&&\s*!activeNav\.transitionFinished\s*\)/)
  })

  it('ensures every page in app/pages/ renders a single unconditional root element for Vue <Transition>', () => {
    const pageFiles = listVueFiles(path.join(ROOT, 'app/pages'))
    expect(pageFiles.length).toBeGreaterThan(0)

    for (const file of pageFiles) {
      const source = fs.readFileSync(file, 'utf8')
      const rel = path.relative(ROOT, file)
      const roots = getTemplateRootTags(source)
      expect(roots.length, `${rel} must have exactly one root element`).toBe(1)
      expect(roots[0]!.attrs, `${rel} root element must not have a conditional v-if`).not.toMatch(/\bv-if\s*=/)
    }
  })
})
