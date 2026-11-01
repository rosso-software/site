import { expect, PAGES, scrollThrough, test, waitForContactForm } from './fixtures'

/**
 * The preview server (vite preview on workerd) serves dist/client/_headers as
 * production does. Each test first asserts the CSP is really on the response,
 * so "no violations" can never pass because the policy was missing.
 */
test.use({ reducedMotion: 'no-preference' })

for (const { name, path } of PAGES) {
  test(`${name}: CSP on the response and no violations`, async ({ page }) => {
    await page.addInitScript(() => {
      const violations: string[] = []
      Object.assign(window, { __cspViolations: violations })
      document.addEventListener('securitypolicyviolation', (event) => {
        violations.push(`${event.violatedDirective} ${event.blockedURI}`)
      })
    })
    const consoleErrors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error' && /Content.Security.Policy/i.test(message.text())) {
        consoleErrors.push(message.text())
      }
    })

    const response = await page.goto(path)
    const csp = response?.headers()['content-security-policy'] ?? ''
    expect(csp, 'CSP header').toContain("default-src 'self'")
    const scriptSrc = csp.split(';').find((directive) => directive.trim().startsWith('script-src'))
    expect(scriptSrc).toBeDefined()
    expect(scriptSrc).not.toContain("'unsafe-inline'")
    expect(scriptSrc).not.toContain("'unsafe-eval'")

    if (name === 'home') {
      // JSON-LD on the page, with no hash in the policy (data block, ADR-022).
      await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1)
      await page.locator('html[data-motion-ready]').waitFor({ state: 'attached' })
      await page.keyboard.press('Shift') // skips the intro
      await scrollThrough(page)
      await waitForContactForm(page)
      // Turnstile loaded (its iframe lives in a shadow root, so look at the
      // frames): its script and iframe are covered by the policy.
      await expect
        .poll(() =>
          page
            .frames()
            .some((frame) => frame.url().startsWith('https://challenges.cloudflare.com')),
        )
        .toBe(true)
      await page.waitForTimeout(1500)
    }

    expect(
      await page.evaluate(
        () => (window as unknown as { __cspViolations: string[] }).__cspViolations,
      ),
    ).toEqual([])
    expect(consoleErrors).toEqual([])
  })
}
