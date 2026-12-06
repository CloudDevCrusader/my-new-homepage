// Trivially-safe cleaning only (D-07): bodies are never parsed or restructured.
export function clean(body: string): string {
  return body
    .replace(/\r\n?/g, '\n')
    // Notion page-id suffixes inside non-remote link targets
    .replace(/(\]\((?!https?:|mailto:|tel:)[^)]*?)(?:%20|\s)[0-9a-f]{32}(?=\.md|\)|\/)/gi, '$1')
    .replace(/[ \t]+$/gm, '')
    .replace(/^\n+|\n+$/g, '')
    + '\n'
}
