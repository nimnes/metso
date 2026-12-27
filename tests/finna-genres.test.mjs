import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { searchFinna } from '../src/api/finna.ts'
import { CHILD_BOOK_CLAUSE, getGenreOptions } from '../src/data/genreOptions.ts'

const originalFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = originalFetch })

function filters(genreValues, audience = 'adult') {
  return {
    audience,
    query: '',
    languageCodes: [],
    genreValues,
    branchCodes: [],
    sort: 'relevance',
  }
}

function captureRequests() {
  const urls = []
  globalThis.fetch = async (request) => {
    urls.push(new URL(request))
    return Response.json({ status: 'OK', resultCount: 0, records: [] })
  }
  return urls
}

test('multiple genres are alternatives, including cross-field genres', async () => {
  const urls = captureRequests()

  await searchFinna(filters(['fiction', 'classics']))

  assert.equal(urls[0].searchParams.get('lookfor'), '*')
  assert.equal(
    urls[0].searchParams.getAll('filter[]').at(-1),
    '(major_genre_str_mv:("fiction") OR genre_facet:("Kaunokirjallisuus" OR "Romaanit" OR "Skönlitteratur" OR "Romaner" OR "Klassikot") OR topic_facet:("klassikot"))',
  )
})

test('child mode requires exactly the markers that adult mode excludes', async () => {
  const urls = captureRequests()

  await searchFinna({ ...filters([]), query: 'Muumi' })
  await searchFinna({ ...filters([], 'child'), query: 'Muumi' })
  await searchFinna(filters(['picture-books'], 'child'))

  const [adult, child, childGenre] = urls.map((url) => url.searchParams.getAll('filter[]'))
  assert.equal(adult.at(-1), `-(${CHILD_BOOK_CLAUSE})`)
  assert.equal(child.at(-1), `(${CHILD_BOOK_CLAUSE})`)
  assert.deepEqual(adult.slice(0, -1), child.slice(0, -1))
  assert.equal(childGenre.at(-2), `(${CHILD_BOOK_CLAUSE})`)
  assert.ok(childGenre.at(-1).includes('"Kuvakirjat"'))
  assert.deepEqual(urls.map((url) => url.searchParams.get('lookfor')), ['Muumi', 'Muumi', '*'])
})

test('child markers cover shelves and genres but not merged records', () => {
  for (const marker of ['"L"', '"85.1"', '"85.2"', '"Lastenkirjallisuus"', '"Kuvakirjat"', '"Varhaisnuorten kirjat"', '"Nuortenkirjallisuus"', '"Nuorten aikuisten kirjat"']) {
    assert.ok(CHILD_BOOK_CLAUSE.includes(marker))
  }
  assert.equal(CHILD_BOOK_CLAUSE.includes('merged_child_boolean'), false)
})

test('adult genres leave out children and teens and every genre value is unique within its mode', () => {
  assert.equal(getGenreOptions('adult').some((option) => ['children', 'picture-books', 'board-books', 'young-adult'].includes(option.value)), false)
  for (const audience of ['adult', 'child']) {
    const values = getGenreOptions(audience).map((option) => option.value)
    assert.equal(new Set(values).size, values.length)
  }
})

test('cached language results are not shared between modes', async () => {
  let calls = 0
  globalThis.fetch = async () => {
    calls += 1
    return Response.json({ status: 'OK', resultCount: 1, records: [{ id: `book-${calls}`, languages: ['eng'] }] })
  }
  const search = (audience) => searchFinna({ ...filters([], audience), query: 'modes', languageCodes: ['eng'] })

  assert.equal((await search('adult')).books[0].id, 'book-1')
  assert.equal((await search('child')).books[0].id, 'book-2')
})

test('Russian totals count only primary-language records across all API pages', async () => {
  const requestedPages = []
  globalThis.fetch = async (request) => {
    const requestUrl = new URL(request)
    const page = Number(requestUrl.searchParams.get('page'))
    requestedPages.push(page)
    const records = page === 1
      ? Array.from({ length: 100 }, (_, index) => ({
        id: `page1-${index}`,
        languages: index === 0 ? ['rus'] : index === 1 ? ['eng', 'rus'] : ['eng'],
      }))
      : Array.from({ length: 20 }, (_, index) => ({
        id: `page2-${index}`,
        languages: index < 2 ? ['rus'] : ['eng'],
      }))
    return Response.json({ status: 'OK', resultCount: 120, records })
  }

  const result = await searchFinna({ ...filters([]), languageCodes: ['rus'] })

  assert.deepEqual(requestedPages, [1, 2])
  assert.equal(result.total, 3)
  assert.deepEqual(result.books.map((book) => book.finnaId), ['page1-0', 'page2-0', 'page2-1'])

  const secondPage = await searchFinna({ ...filters([]), languageCodes: ['rus'] }, 2)
  assert.equal(secondPage.total, 3)
  assert.deepEqual(requestedPages, [1, 2])
})
