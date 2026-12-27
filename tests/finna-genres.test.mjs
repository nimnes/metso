import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { searchFinna } from '../src/api/finna.ts'
import { getGenreOptions } from '../src/data/genreOptions.ts'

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

test('multiple genres are alternatives, including cross-field genres', async () => {
  let requestUrl
  globalThis.fetch = async (request) => {
    requestUrl = new URL(request)
    return Response.json({ status: 'OK', resultCount: 0, records: [] })
  }

  await searchFinna(filters(['fiction', 'classics']))

  assert.equal(
    requestUrl.searchParams.get('lookfor'),
    '((major_genre_str_mv:"fiction" OR genre_facet:"Kaunokirjallisuus" OR genre_facet:"Romaanit" OR genre_facet:"Skönlitteratur" OR genre_facet:"Romaner") OR (genre_facet:"Klassikot"))',
  )
})

const childClause = '(merged_child_boolean:1 OR callnumber-first:L* OR genre_facet:"Lastenkirjallisuus" OR genre_facet:"Kuvakirjat" OR genre_facet:"Paksulehtiset kirjat" OR genre_facet:"Varhaisnuorten kirjat" OR genre_facet:"Barnlitteratur" OR genre_facet:"Bilderböcker")'

test('child mode requires a child marker with and without a query or genre', async () => {
  const urls = []
  globalThis.fetch = async (request) => {
    urls.push(new URL(request))
    return Response.json({ status: 'OK', resultCount: 0, records: [] })
  }

  await searchFinna(filters([], 'child'))
  await searchFinna({ ...filters([], 'child'), query: 'Muumi' })
  await searchFinna({ ...filters(['board-books'], 'child'), query: 'Muumi' })

  assert.deepEqual(urls.map((url) => url.searchParams.get('lookfor')), [
    childClause,
    `(Muumi) AND ${childClause}`,
    `(Muumi) AND ${childClause} AND (genre_facet:"Paksulehtiset kirjat")`,
  ])
  for (const url of urls) {
    assert.equal(url.searchParams.getAll('filter[]').some((filter) => filter.startsWith('-')), false)
  }
})

test('adult genres leave out children and every genre value is unique within its mode', () => {
  assert.equal(getGenreOptions('adult').some((option) => ['children', 'picture-books', 'board-books'].includes(option.value)), false)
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

test('default searches exclude all child markers', async () => {
  let requestUrl
  globalThis.fetch = async (request) => {
    requestUrl = new URL(request)
    return Response.json({ status: 'OK', resultCount: 0, records: [] })
  }

  await searchFinna(filters([]))

  const filtersSent = requestUrl.searchParams.getAll('filter[]')
  for (const facet of ['Lastenkirjallisuus', 'Kuvakirjat', 'Paksulehtiset kirjat', 'Varhaisnuorten kirjat', 'Barnlitteratur', 'Bilderböcker']) {
    assert.ok(filtersSent.includes(`-genre_facet:"${facet}"`))
  }
  assert.ok(filtersSent.includes('-merged_child_boolean:1'))
  assert.ok(filtersSent.includes('-callnumber-first:L*'))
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
