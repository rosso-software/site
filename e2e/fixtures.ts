import { test as base, type Page } from '@playwright/test'

/**
 * Every test page blocks POST /api/contact before it loads: nothing can ever
 * reach Resend from the e2e suite, whatever the local secrets are.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route('**/api/contact', (route) => route.abort())
    await use(page)
  },
})

export { expect } from '@playwright/test'

/** Pages checked by the suite: home, privacy policy and a real 404. */
export const PAGES = [
  { name: 'home', path: '/' },
  { name: 'privacidade', path: '/privacidade' },
  { name: '404', path: '/nao-existe' },
] as const

/**
 * Scrolls to the bottom in steps, so scroll-triggered content (reveals, the
 * lazy contact form and Turnstile) is loaded, then back to the top.
 */
export async function scrollThrough(page: Page): Promise<void> {
  const step = (page.viewportSize()?.height ?? 800) * 0.8
  // Wheel events go through Lenis on desktop; touch devices scroll natively.
  const touch = await page.evaluate(() => matchMedia('(pointer: coarse)').matches)
  for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += step) {
    if (touch) await page.evaluate((delta) => window.scrollBy(0, delta), step)
    else await page.mouse.wheel(0, step)
    await page.waitForTimeout(120)
  }
  await page.waitForTimeout(600)
}

/** Waits until the lazy contact form has replaced its skeleton. */
export async function waitForContactForm(page: Page): Promise<void> {
  await page.locator('#contato form').waitFor({ state: 'attached', timeout: 15_000 })
}
