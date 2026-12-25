import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

/** A local time inside each sky phase (buildPlan §7.2). */
const PHASE_TIMES = {
  dawn: '2026-12-22T06:00:00',
  day: '2026-12-22T12:00:00',
  golden: '2026-12-22T17:30:00',
  dusk: '2026-12-22T18:30:00',
  night: '2026-12-22T23:00:00'
} as const

const WALK = new Set(['dawn', 'day', 'golden'])

function html(page: Page) {
  return page.locator('html')
}

/**
 * Reads the page the way a visitor does before axe measures it: scrolls to the end, so
 * scroll-revealed parts (the experience timeline) are lit, then waits for one-off animations
 * (fades on arrival) to finish. Looping ones (stars, the walker) are left alone.
 */
async function settleAnimations(page: Page) {
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await page.waitForTimeout(100)
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => undefined))
    )
  )
}

/** On phones the theme switch lives in the menu; on desktop it is already on screen. */
async function openPhoneMenu(page: Page) {
  const menu = page.getByRole('button', { name: 'Open menu' })
  if (await menu.isVisible()) await menu.click()
}

for (const [phase, time] of Object.entries(PHASE_TIMES)) {
  test(`at ${phase} the theme and footer painting match the clock`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(time))
    await page.goto('/')
    const root = html(page)
    await expect(root).toHaveAttribute('data-scene', phase)
    await expect(root).toHaveAttribute('data-theme', WALK.has(phase) ? 'light' : 'dark')
    const painting = page.locator('.foot-current img')
    await painting.scrollIntoViewIfNeeded()
    const file = WALK.has(phase) ? `walk-${phase}` : `desk-${phase}`
    await expect(painting).toHaveAttribute('src', new RegExp(file))
  })
}

test('the stored mode is applied before first paint (no theme flash)', async ({ page }) => {
  await page.clock.setFixedTime(new Date(PHASE_TIMES.day))
  await page.addInitScript(() => localStorage.setItem('mode', 'night'))
  const themes: (string | null)[] = []
  await page.exposeFunction('reportTheme', (t: string | null) => themes.push(t))
  // read the attribute the moment <body> starts parsing, before any app JS runs
  await page.addInitScript(() => {
    new MutationObserver((_, obs) => {
      if (document.body) {
        ;(window as unknown as { reportTheme: (t: string | null) => void }).reportTheme(
          document.documentElement.dataset.theme ?? null
        )
        obs.disconnect()
      }
    }).observe(document, { childList: true, subtree: true })
  })
  await page.goto('/')
  await expect.poll(() => themes[0]).toBe('dark')
})

test('the mode switch overrides the clock and is remembered', async ({ page }) => {
  await page.clock.setFixedTime(new Date(PHASE_TIMES.day))
  await page.goto('/')
  await openPhoneMenu(page)
  await page.getByRole('button', { name: 'Night' }).click()
  await expect(html(page)).toHaveAttribute('data-scene', 'night')
  await page.reload()
  await expect(html(page)).toHaveAttribute('data-scene', 'night')
  await openPhoneMenu(page)
  await expect(page.getByRole('button', { name: 'Night' })).toHaveAttribute('aria-pressed', 'true')
})

test('copy email shows the toast', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'clipboard permission is Chromium-only')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  await page
    .getByRole('navigation', { name: 'Elsewhere' })
    .getByRole('button', { name: 'Copy email' })
    .click()
  // the page has more than one status region (the sudo easter egg has its own)
  await expect(page.getByRole('status').filter({ hasText: 'Email copied' })).toBeVisible()
})

test('unknown routes return 404 with the painting', async ({ page }) => {
  const response = await page.goto('/nowhere-here')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: "Nobody's here." })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Elsewhere' })).toHaveCount(0)
})

for (const mode of ['day', 'night'] as const) {
  for (const path of ['/', '/nowhere-here']) {
    test(`no accessibility violations on ${path} in ${mode} mode`, async ({ page }) => {
      await page.addInitScript((m) => localStorage.setItem('mode', m), mode)
      await page.goto(path)
      await settleAnimations(page)
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([])
    })
  }
}
