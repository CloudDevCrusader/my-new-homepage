export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('sitemap:resolved', (ctx) => {
    for (const url of ctx.urls) {
      if (!url.images?.length)
        continue

      const seen = new Set<string>()
      url.images = url.images
        .map((img) => {
          const decoded = String(img.loc).replace(/&amp;/g, '&')
          // Rewrite IPX thumbnail URLs back to their canonical full-resolution asset URLs.
          // Prevents @nuxtjs/sitemap from double-escaping `&` in IPX modifiers (`&amp;amp;`)
          // and advertises full-resolution originals in XML image sitemaps.
          const canonical = decoded.replace(/\/_ipx\/[^/]+\//, '/')
          return { ...img, loc: canonical }
        })
        .filter((img) => {
          const key = String(img.loc)
          if (seen.has(key))
            return false
          seen.add(key)
          return true
        })
    }
  })
})
