import type { Locator, Page } from '@playwright/test'

import { expect, scrollThrough, test, waitForContactForm } from './fixtures'

/** True when the focused element shows a ring (outline or box-shadow). */
const hasVisibleFocus = (locator: Locator) =>
  locator.evaluate((element) => {
    const style = getComputedStyle(element)
    const outline = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0
    return outline || style.boxShadow !== 'none'
  })

const focusedId = (page: Page) => page.evaluate(() => document.activeElement?.id ?? '')

test.describe('keyboard', () => {
  test.use({ reducedMotion: 'reduce' })

  test('skip link is the first Tab and moves focus to the content', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Pular para o conteúdo' })
    await expect(skip).toBeFocused()
    expect(await hasVisibleFocus(skip)).toBe(true)
    expect((await skip.boundingBox())?.height).toBeGreaterThanOrEqual(44)
    await page.keyboard.press('Enter')
    expect(await focusedId(page)).toBe('conteudo')
  })

  test('controls show a visible focus ring', async ({ page }) => {
    await page.goto('/')
    // Skip link, then the logo, then the first control of the header.
    for (let i = 0; i < 3; i++) await page.keyboard.press('Tab')
    const focused = page.locator(':focus')
    await expect(focused).toHaveCount(1)
    expect(await hasVisibleFocus(focused)).toBe(true)
  })

  test('FAQ accordion opens and closes with Enter and Space', async ({ page }) => {
    await page.goto('/#faq')
    const trigger = page.locator('#faq button[aria-expanded]').first()
    await trigger.focus()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await page.keyboard.press('Enter')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Space')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  test('form errors are flagged, described and announced', async ({ page }) => {
    await page.goto('/')
    await scrollThrough(page)
    await waitForContactForm(page)
    const submit = page.locator('#contato form button[type="submit"]')
    await submit.focus()
    await page.keyboard.press('Enter')

    const name = page.locator('#contato form [name="name"]')
    await expect(name).toHaveAttribute('aria-invalid', 'true')
    await expect(name).toBeFocused()
    const describedBy = await name.getAttribute('aria-describedby')
    expect(describedBy).toBeTruthy()
    await expect(page.locator(`#${describedBy}`)).not.toBeEmpty()

    const status = page.locator('#contato-status')
    await expect(status).toHaveAttribute('role', 'status')
    await expect(status).toHaveAttribute('aria-live', 'polite')
    await expect(status).not.toBeEmpty()
  })
})

test.describe('mobile menu', () => {
  test.use({ reducedMotion: 'reduce' })

  test('traps focus, closes with Escape and returns focus', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'the menu button only exists below lg')
    await page.goto('/')
    const open = page.getByRole('button', { name: 'Abrir menu' })
    await open.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()

    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab')
      expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(
        true,
      )
    }

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(open).toBeFocused()
  })
})

test.describe('pinned portfolio', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('a focused card link is brought into view', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the pin only exists on desktop')
    // A hash skips the intro.
    await page.goto('/#portfolio')
    await page.locator('[data-pinned]').waitFor({ state: 'attached' })
    const link = page.locator('#portfolio a[href^="http"]').first()
    await link.focus()
    await page.waitForTimeout(400)
    const box = await link.boundingBox()
    const viewport = page.viewportSize()
    expect(box).not.toBeNull()
    expect(viewport).not.toBeNull()
    if (box && viewport) {
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.y + box.height).toBeLessThanOrEqual(viewport.height)
    }
  })
})
