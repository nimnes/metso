import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { searchFinna } from '../src/api/finna.ts'

const originalFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = originalFetch })

function filters(genreValues) {
  return {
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

test('Children includes early-youth and Swedish PIKI facets', async () => {
  let requestUrl
  globalThis.fetch = async (request) => {
    requestUrl = new URL(request)
    return Response.json({ status: 'OK', resultCount: 0, records: [] })
  }

  await searchFinna(filters(['children']))

  const query = requestUrl.searchParams.get('lookfor')
  for (const facet of ['Varhaisnuorten kirjat', 'Barnlitteratur', 'Bilderböcker']) {
    assert.ok(query.includes(`genre_facet:"${facet}"`))
  }
  assert.equal(requestUrl.searchParams.getAll('filter[]').some((filter) => filter.startsWith('-genre_facet:')), false)
  assert.equal(requestUrl.searchParams.getAll('filter[]').includes('-merged_child_boolean:1'), false)
})

test('default searches exclude all child markers unless Children is selected', async () => {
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
