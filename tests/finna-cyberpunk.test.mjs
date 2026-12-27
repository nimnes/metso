import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { searchFinna } from '../src/api/finna.ts'

const originalFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = originalFetch })

function cyberpunkFilters(query = '') {
  return {
    audience: 'adult',
    query,
    languageCodes: [],
    genreValues: ['cyberpunk'],
    branchCodes: [],
    sort: 'relevance',
  }
}

test('Cyberpunk uses one cross-field OR search clause', async () => {
  let requestUrl
  globalThis.fetch = async (request) => {
    requestUrl = new URL(request)
    return Response.json({ status: 'OK', resultCount: 58, records: [] })
  }

  const result = await searchFinna(cyberpunkFilters())

  assert.equal(result.total, 58)
  assert.equal(requestUrl.searchParams.get('lookfor'), '*')
  assert.equal(requestUrl.searchParams.getAll('filter[]').at(-1), '(genre_facet:("Kyberpunk") OR topic_facet:("kyberpunk"))')
})

test('Cyberpunk combines a typed search with its OR clause', async () => {
  let requestUrl
  globalThis.fetch = async (request) => {
    requestUrl = new URL(request)
    return Response.json({ status: 'OK', resultCount: 17, records: [] })
  }

  await searchFinna(cyberpunkFilters('Akira'))

  assert.equal(requestUrl.searchParams.get('lookfor'), 'Akira')
  assert.equal(requestUrl.searchParams.getAll('filter[]').at(-1), '(genre_facet:("Kyberpunk") OR topic_facet:("kyberpunk"))')
})

test('genres using different facet fields form one OR filter beside language and branch', async () => {
  let requestUrl
  globalThis.fetch = async (request) => {
    requestUrl = new URL(request)
    return Response.json({ status: 'OK', resultCount: 100, records: [] })
  }
  await searchFinna({ ...cyberpunkFilters(), genreValues: ['cyberpunk', 'science-fiction', 'art', 'nonfiction'], languageCodes: ['eng'], branchCodes: ['holdings:1 001 piki'] })
  const filters = requestUrl.searchParams.getAll('filter[]')
  assert.ok(filters.includes('~language:"eng"'))
  assert.ok(filters.includes('~holdings_txtP_mv:"1 001 piki"'))
  const genreFilters = filters.filter((filter) => /Kyberpunk|Tieteiskirjallisuus|"taide"|"nonfiction"/.test(filter))
  assert.equal(genreFilters.length, 1)
  for (const term of ['"Kyberpunk"', '"SCIFI"', '"Tieteiskirjallisuus"', '"taide"', '"nonfiction"']) {
    assert.ok(genreFilters[0].includes(term))
  }
})

test('no genres leaves the typed or unrestricted query unchanged', async () => {
  const queries = []
  globalThis.fetch = async (request) => {
    queries.push(new URL(request).searchParams.get('lookfor'))
    return Response.json({ status: 'OK', resultCount: 0, records: [] })
  }
  await searchFinna({ ...cyberpunkFilters(), genreValues: [] })
  await searchFinna({ ...cyberpunkFilters('Akira'), genreValues: [] })
  assert.deepEqual(queries, ['*', 'Akira'])
})
