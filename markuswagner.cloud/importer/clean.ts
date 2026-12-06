// Trivially-safe cleaning only (D-07): bodies are never parsed or restructured.
export function clean(body: string): string {
  return body
    .replace(/\r\n?/g, '\n')
    // Notion page-id suffixes inside non-remote link targets
    .replace(/(\]\((?!https?:|mailto:|tel:)[^)]*?)(?:%20|\s)[0-9a-f]{32}(?=\.md|\)|\/)/gi, '$1')
    // D-07: no hotlinked images (HTML <img> and markdown images with http(s) src)
    .replace(/<img\b[^>]*\bsrc=["']https?:\/\/[^"']*["'][^>]*>/gi, '')
    .replace(/!\[[^\]]*\]\(\s*https?:\/\/[^)]*\)/gi, '')
    .replace(/[ \t]+$/gm, '')
    .replace(/^\n+|\n+$/g, '')
    + '\n'
}
