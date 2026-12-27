import { expect, test } from '@playwright/test'

test('mode switch changes genres and results and survives a reload', async ({ page }) => {
  await page.route('https://api.finna.fi/**', (route) => {
    const child = new URL(route.request().url()).searchParams.getAll('filter[]').some((filter) => filter.startsWith('(callnumber-label:("L"'))
    return route.fulfill({ json: { status: 'OK', resultCount: 1, records: [{ id: child ? 'c' : 'a', title: child ? 'Child book' : 'Adult book' }] } })
  })
  const adults = page.getByRole('button', { name: 'Adults', exact: true })
  const children = page.getByRole('button', { name: 'Children', exact: true })
  const genre = (name) => page.locator('.filter-option').filter({ hasText: new RegExp(`^${name}$`) })

  await page.goto('/')
  await expect(adults).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('Adult book', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Show filters', exact: true }).click()
  await page.locator('summary[aria-label^="Genre: "]').tap()
  await expect(genre('Picture books')).toHaveCount(0)
  await genre('Classics').tap()

  await children.click()
  await expect(page.getByText('Child book', { exact: true })).toBeVisible()
  await expect(page.getByText('Adult book', { exact: true })).toHaveCount(0)
  await expect(genre('Picture books')).toHaveCount(1)
  await expect(genre('Classics')).toHaveCount(0)
  // The adult-only genre is dropped with the mode change.
  await expect(page.locator('summary[aria-label="Genre: All"]')).toHaveCount(1)

  await page.reload()
  await expect(children).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('Child book', { exact: true })).toBeVisible()
})
