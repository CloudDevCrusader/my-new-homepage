import { test, expect } from '@playwright/test'

test('double animation on route change', async ({ page }) => {
  await page.route('**/en/about/**', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 2000))
    await route.continue()
  })
  await page.route('**/en/about', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 2000))
    await route.continue()
  })

  await page.goto('/en', { waitUntil: 'networkidle' })
  const before = await page.evaluate(() => {
    const s = document.querySelector('[data-aos-id="experience-teaser"]') as HTMLElement | null
    return {
      masks: document.querySelectorAll('[data-route-mask]').length,
      section: s ? { cls: s.className, opacity: getComputedStyle(s).opacity } : null,
    }
  })
  console.log('BEFORE', JSON.stringify(before))

  await page.locator('nav a[href="/en/about"]').first().click()
  const samples: string[] = []
  for (let i = 0; i < 40; i += 1) {
    await page.waitForTimeout(100)
    if (i * 100 === 800) await page.screenshot({ path: '/Users/cloudcrusader/.hermes/cache/scratch/double-loading.png' })
    if (i * 100 === 2600) await page.screenshot({ path: '/Users/cloudcrusader/.hermes/cache/scratch/double-after.png' })
    const s = await page.evaluate(() => {
      const mask = document.querySelector('[data-route-mask]') as HTMLElement | null
      const section = document.querySelector('[data-aos-id="experience-teaser"]') as HTMLElement | null
      return {
        mask: mask ? getComputedStyle(mask).opacity : 'none',
        maskClass: mask?.classList.contains('opacity-100') ? '100' : '0',
        section: section ? `${section.className.split(' ').filter((c) => c.includes('aos') || c.includes('opacity')).join('|')}@${getComputedStyle(section).opacity}` : 'none',
        url: location.pathname,
      }
    })
    samples.push(`${i * 100}ms ${JSON.stringify(s)}`)
  }
  console.log('SAMPLES\n' + samples.join('\n'))
  expect(true).toBe(true)
})