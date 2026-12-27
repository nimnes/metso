import { expect, test } from '@playwright/test'

const TOTAL = 200
const card = (page, name) => page.getByRole('heading', { name, exact: true, level: 2 })
const param = (page, name) => new URL(page.url()).searchParams.get(name)

test.beforeEach(async ({ context }) => {
  // Titles carry the query and position, so a wrong list or page is visible.
  await context.route('https://api.finna.fi/**', (route) => {
    const params = new URL(route.request().url()).searchParams
    const limit = Number(params.get('limit') ?? 1)
    const start = (Number(params.get('page') ?? 1) - 1) * limit
    const query = params.get('lookfor') ?? '*'
    const records = Array.from({ length: Math.max(Math.min(limit, TOTAL - start), 0) }, (_, index) => ({
      id: `${query}-${start + index + 1}`,
      title: `${query} book ${start + index + 1}`,
      nonPresenterAuthors: [{ name: 'Tove' }],
    }))
    return route.fulfill({ json: { status: 'OK', resultCount: TOTAL, records } })
  })
  await context.route('**/api/**', (route) => (new URL(route.request().url()).pathname.startsWith('/api/') ? route.fulfill({ status: 404 }) : route.fallback()))
  await context.route('https://openlibrary.org/**', (route) => route.abort())
})

async function search(page, query) {
  await page.getByRole('textbox').fill(query)
  await page.getByRole('textbox').press('Enter')
  await expect(card(page, `${query} book 1`)).toBeVisible()
}

test.describe('desktop pages', () => {
  test.use({ viewport: { width: 1200, height: 900 }, isMobile: false, hasTouch: false })

  test('search, filters and page survive a reload and a launch at the start URL', async ({ page, context }) => {
    await page.goto('/')
    await search(page, 'moomin')
    await page.locator('.filter-option').filter({ hasText: /^Hervanta$/ }).click()
    await page.locator('.sort-select').selectOption('newest')
    await page.getByRole('button', { name: 'Next', exact: true }).click()
    await expect(card(page, 'moomin book 21')).toBeVisible()
    await page.getByRole('button', { name: 'Next', exact: true }).click()
    await expect(card(page, 'moomin book 41')).toBeVisible()
    await expect.poll(() => new URL(page.url()).search).toBe('?q=moomin&library=1-021&sort=newest&page=3')

    await page.reload()
    await expect(card(page, 'moomin book 41')).toBeVisible()

    // A home screen app is launched at the manifest's start URL.
    const launched = await context.newPage()
    await launched.goto('/')
    await expect(card(launched, 'moomin book 41')).toBeVisible()
    await expect(launched.getByRole('textbox')).toHaveValue('moomin')
    await expect(launched.getByRole('checkbox', { name: 'Hervanta' })).toBeChecked()
    expect(new URL(launched.url()).search).toBe('?q=moomin&library=1-021&sort=newest&page=3')

    // Changing a filter goes back to the first page.
    await launched.locator('.sort-select').selectOption('title')
    await expect(card(launched, 'moomin book 1')).toBeVisible()
    expect(param(launched, 'page')).toBeNull()
  })

  test('a list URL wins over the stored list and ignores unknown values', async ({ page }) => {
    await page.goto('/?q=stored&page=2')
    await expect(card(page, 'stored book 21')).toBeVisible()
    await page.goto('/?q=linked&genre=nope&sort=nope&page=-4')
    await expect(card(page, 'linked book 1')).toBeVisible()
    expect(new URL(page.url()).search).toBe('?q=linked')
  })

  test('back from an author search returns to the earlier list and page', async ({ page }) => {
    await page.goto('/?q=moomin&page=2')
    await card(page, 'moomin book 21').click()
    await expect(page).toHaveURL(/\/book\//)
    await page.getByRole('dialog').getByRole('button', { name: 'Tove', exact: true }).click()
    await expect(card(page, 'Tove book 1')).toBeVisible()
    await page.goBack()
    await expect(page).toHaveURL(/\/book\//)
    await page.goBack()
    await expect(card(page, 'moomin book 21')).toBeVisible()
    await expect(page.getByRole('textbox')).toHaveValue('moomin')
    expect(new URL(page.url()).search).toBe('?q=moomin&page=2')
  })

  test('a failed search keeps the page for the next launch', async ({ page }) => {
    let failing = true
    await page.route('https://api.finna.fi/**', (route) => (failing ? route.abort() : route.fallback()))
    await page.goto('/?q=moomin&page=3')
    await expect(page.locator('.notice')).toBeVisible()
    expect(param(page, 'page')).toBe('3')
    failing = false
    await page.goto('/')
    await expect(card(page, 'moomin book 41')).toBeVisible()
  })
})

test('phone reopens the scrolled list at the same book', async ({ page, context }) => {
  await page.goto('/')
  await search(page, 'moomin')
  for (const number of [10, 20, 30, 35]) {
    await expect(card(page, `moomin book ${number}`)).toBeAttached()
    await card(page, `moomin book ${number}`).evaluate((element) => element.closest('.book-card').scrollIntoView({ block: 'start' }))
  }
  await expect.poll(() => param(page, 'page')).toBe('2')

  const launched = await context.newPage()
  await launched.goto('/')
  await expect(card(launched, 'moomin book 35')).toBeInViewport()
  await expect(card(launched, 'moomin book 1')).toBeAttached()
  await expect(card(launched, 'moomin book 33')).not.toBeInViewport()

  // Opening and closing a book leaves the list where it was.
  await card(launched, 'moomin book 35').click()
  await expect(launched).toHaveURL(/\/book\//)
  await launched.goBack()
  await expect(card(launched, 'moomin book 35')).toBeInViewport()

  // Scrolling on from the restored place still loads more books.
  await card(launched, 'moomin book 40').evaluate((element) => element.scrollIntoView())
  await expect(card(launched, 'moomin book 50')).toBeAttached()
})

test('phone reopens a list scrolled past one request', async ({ page }) => {
  await page.goto('/?q=moomin&page=7')
  await expect(card(page, 'moomin book 121')).toBeInViewport()
  await expect(card(page, 'moomin book 130')).toBeAttached()
  await expect(card(page, 'moomin book 1')).toBeAttached()
})

test('turning the phone keeps the place', async ({ page }) => {
  await page.goto('/?q=moomin&page=3')
  await expect(card(page, 'moomin book 41')).toBeInViewport()
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(card(page, 'moomin book 41')).toBeVisible()
  await expect(card(page, 'moomin book 1')).toHaveCount(0)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(card(page, 'moomin book 41')).toBeInViewport()
})
