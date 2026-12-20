// Trivially-safe cleaning only (D-07): bodies are never parsed or restructured.
function labelForRawUrl(url: string): string {
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, '')
    if (host === 'goo.gl' && parsed.pathname.startsWith('/maps'))
      return 'View on Google Maps'
    if (host === 'docs.google.com')
      return 'Open Google Document'
    return host
  }
  catch {
    return url
  }
}

export function clean(body: string): string {
  return body
    .replace(/\r\n?/g, '\n')
    // Notion page-id suffixes inside non-remote link targets
    .replace(/(\]\((?!https?:|mailto:|tel:)[^)]*?)(?:%20|\s)[0-9a-f]{32}(?=\.md|\)|\/)/gi, '$1')
    // D-07: no hotlinked images (HTML <img>, markdown images, or bare external image links)
    .replace(/<img\b[^>]*\bsrc=["']https?:\/\/[^"']*["'][^>]*>/gi, '')
    .replace(/!\[[^\]]*\]\(\s*https?:\/\/[^)]*\)/gi, '')
    .replace(/^\s*\[(https?:\/\/(?:images\.unsplash\.com|encrypted-tbn\d*\.gstatic\.com)[^\]]*)\]\(\1\)\s*$/gim, '')
    // Strip the Notion portfolio project template checklist if left unchecked
    .replace(/### Project Checklist:\s*\n(?:\s*- \[ \]\s+(?:I've described the project's challenge & my approach|My writing speaks directly to the role that I'm applying for|I've clearly demonstrated the value I could bring to the company)\s*\n?)+/gi, '')
    // Replace bare raw URL markdown links `[https://...](https://...)` with concise destination labels
    .replace(/\[(https?:\/\/[^\]]+)\]\(\1\)/g, (_match, url: string) => `[${labelForRawUrl(url)}](${url})`)
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\n+|\n+$/g, '')
    + '\n'
}
