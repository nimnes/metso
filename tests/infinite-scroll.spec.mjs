import { expect, test } from '@playwright/test'

const TOTAL = 400
const cards = (page) => page.locator('.book-card')
const scrollToEnd = (page) => page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))

test.beforeEach(async ({ context }) => {
  await context.route('https://api.finna.fi/**', (route) => {
    const url = new URL(route.request().url())
    if (!url.pathname.endsWith('/search')) return route.fulfill({ json: { status: 'ERROR' } })
    const limit = Number(url.searchParams.get('limit'))
    const start = (Number(url.searchParams.get('page')) - 1) * limit
    const records = Array.from({ length: Math.max(Math.min(limit, TOTAL - start), 0) }, (_, index) => ({
      id: `book-${start + index + 1}`,
      title: `Book ${start + index + 1}`,
      languages: ['rus'],
      nonPresenterAuthors: [{ name: 'Tove' }],
      // Later books often rate higher, so sorting by rating moves them up.
      rating: { average: 20 + (((start + index) * 37) % 80), count: 5 },
    }))
    return route.fulfill({ json: { status: 'OK', resultCount: TOTAL, records } })
  })
  await context.route('**/api/**', (route) => (new URL(route.request().url()).pathname.startsWith('/api/') ? route.fulfill({ status: 404 }) : route.fallback()))
  await context.route('https://openlibrary.org/**', (route) => route.abort())
})

// Each jump to the end is one frame, like a very fast swipe.
for (const [name, path] of [['any list', '/'], ['a language filter', '/?lang=rus'], ['rating sort', '/?sort=rating']]) {
  test(`phone keeps loading books with ${name}`, async ({ page }) => {
    await page.goto(path)
    for (const count of [10, 20, 30, 40, 50, 60]) {
      await expect.poll(() => cards(page).count()).toBeGreaterThanOrEqual(count)
      // Ratings settle after the books arrive, and can reorder the list.
      await page.waitForTimeout(150)
      await scrollToEnd(page)
    }
  })
}

test('phone keeps the loaded books when more fail to load, and can try again', async ({ page }) => {
  let failing = true
  await page.route('https://api.finna.fi/**', (route) =>
    failing && new URL(route.request().url()).searchParams.get('page') === '3' ? route.abort() : route.fallback())
  await page.goto('/')
  await expect(cards(page)).toHaveCount(10)
  await scrollToEnd(page)
  await expect(cards(page)).toHaveCount(20)
  await scrollToEnd(page)
  await expect(page.getByText('Could not load more books.')).toBeVisible()
  await expect(cards(page)).toHaveCount(20)

  failing = false
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect.poll(() => cards(page).count()).toBeGreaterThanOrEqual(30)
  await expect(page.getByText('Could not load more books.')).toHaveCount(0)
})

test('a search that never answers times out and can be tried again', async ({ page }) => {
  // Shorten the wait without changing the app's own limit.
  await page.addInitScript(() => {
    const timeout = AbortSignal.timeout.bind(AbortSignal)
    AbortSignal.timeout = (ms) => timeout(ms / 20)
  })
  let hanging = true
  await page.route('https://api.finna.fi/**', (route) => (hanging ? undefined : route.fallback()))
  await page.goto('/')
  await expect(page.locator('.notice')).toContainText('Search failed')
  hanging = false
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(cards(page)).toHaveCount(10)
})
