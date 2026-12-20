// Internal link integrity (D-07): non-image markdown links to local files must resolve.
import { REMOTE, type AssetCtx } from './assets'
import { nfc, resolveAsset } from './slug'

const LINK = /(?<!!)\[[^\]]*\]\(([^)\s]+)\)/g

export function checkInternalLinks(body: string, pageDir: string, ctx: AssetCtx, pageLabel: string): void {
  for (const m of body.matchAll(LINK)) {
    const ref = m[1]!
    if (REMOTE.test(ref)) continue
    const target = nfc(ref.split('#')[0]!)
    if (!target) continue
    try {
      resolveAsset(target, pageDir, ctx.exportDir)
    }
    catch {
      throw new Error(`${pageLabel}: unresolved internal link ${ref}`)
    }
  }
}
