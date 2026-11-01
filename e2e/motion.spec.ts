import { expect, scrollThrough, test } from './fixtures'

test.describe('prefers-reduced-motion: reduce', () => {
  test.use({ reducedMotion: 'reduce' })

  test('no motion gate, no intro, no pin', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).not.toHaveClass(/js-motion|js-intro/)
    await expect(page.locator('[data-intro]')).toBeHidden()
    await scrollThrough(page)
    await expect(page.locator('[data-pinned]')).toHaveCount(0)
    // Content that animates in with motion is visible right away.
    for (const element of await page.locator('[data-reveal], [data-hero-reveal]').all()) {
      await expect(element).toHaveCSS('opacity', '1')
    }
  })
})

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('the intro plays on the first visit of the session', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveClass(/js-intro/)
    await expect(page.locator('[data-intro]')).toBeVisible()
  })

  test('a link to a section skips the intro', async ({ page }) => {
    await page.goto('/#contato')
    await expect(page.locator('html')).not.toHaveClass(/js-intro/)
    await expect(page.locator('[data-intro]')).toBeHidden()
  })
})
