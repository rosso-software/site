import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'

import { expect, PAGES, scrollThrough, test, waitForContactForm } from './fixtures'

/** WCAG 2.0, 2.1 and 2.2, levels A and AA. */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa']

async function axeViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
  // One line per problem, readable in the test output.
  return violations.flatMap((violation) =>
    violation.nodes.map((node) => `${violation.id}: ${node.target.join(' ')}`),
  )
}

test.describe('reduced motion (everything visible)', () => {
  test.use({ reducedMotion: 'reduce' })

  for (const { name, path } of PAGES) {
    test(`${name}: no axe violations`, async ({ page }) => {
      await page.goto(path)
      if (name === 'home') {
        await scrollThrough(page)
        await waitForContactForm(page)
      }
      expect(await axeViolations(page)).toEqual([])
    })
  }
})

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('home after the intro and a full scroll: no axe violations', async ({ page }) => {
    await page.goto('/')
    // Any key skips the brand intro (ADR-018), once the app is running.
    await page.locator('html[data-motion-ready]').waitFor({ state: 'attached' })
    await page.keyboard.press('Shift')
    await page.locator('html:not(.js-intro)').waitFor({ state: 'attached' })
    await scrollThrough(page)
    await waitForContactForm(page)
    expect(await axeViolations(page)).toEqual([])
  })
})
