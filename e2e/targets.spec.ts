import { expect, scrollThrough, test, waitForContactForm } from './fixtures'

const MIN_TARGET = 44

test.use({ reducedMotion: 'reduce' })

for (const path of ['/', '/privacidade']) {
  test(`${path}: touch targets are at least ${MIN_TARGET}×${MIN_TARGET}px`, async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'touch targets are a mobile check')
    await page.goto(path)
    if (path === '/') {
      await scrollThrough(page)
      await waitForContactForm(page)
    }

    const small = await page.evaluate((min) => {
      const selector = 'a[href], button, input, select, textarea, summary, [role="button"]'
      return [...document.querySelectorAll<HTMLElement>(selector)]
        .filter((element) => {
          const style = getComputedStyle(element)
          const rect = element.getBoundingClientRect()
          // Not reachable or not rendered: honeypot, closed menu.
          if (element.tabIndex < 0 || element.closest('[aria-hidden="true"], [hidden]'))
            return false
          if (style.visibility === 'hidden' || style.display === 'none') return false
          // Visually hidden until focused (skip link): measured focused in keyboard.spec.ts.
          if (style.clipPath !== 'none') return false
          if (rect.width <= 1 || rect.height <= 1) return false
          // WCAG 2.5.8 exception: links inline in a sentence.
          if (style.display === 'inline' && element.closest('p, li')) return false
          return rect.width < min || rect.height < min
        })
        .map((element) => {
          const rect = element.getBoundingClientRect()
          const label = element.getAttribute('aria-label') ?? element.textContent?.trim() ?? ''
          return `${element.tagName.toLowerCase()} "${label.slice(0, 40)}" ${Math.round(rect.width)}×${Math.round(rect.height)}`
        })
    }, MIN_TARGET)

    expect(small).toEqual([])
  })
}
