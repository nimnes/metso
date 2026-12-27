import { FINNA_PAGE_SIZE } from './api/finna'
import { getGenreOptions } from './data/genreOptions'
import { LANGUAGE_OPTIONS, TAMPERE_BRANCHES } from './data/tampereBranches'
import type { AudienceMode, BookSearchFilters, SortMode } from './types'

// Where the user is in a result list: the index of the first book in view.
// Phones scroll one long list while wider screens use pages, so both are derived from it.
export type SearchPlace = {
  filters: BookSearchFilters
  index: number
  bookId?: string
}

export const initialFilters: BookSearchFilters = {
  audience: 'adult',
  query: '',
  languageCodes: [],
  genreValues: [],
  branchCodes: [],
  sort: 'relevance',
}

const FILTER_STORAGE_KEY = 'metso-search-filters'
const LIST_PARAMS = ['mode', 'q', 'lang', 'genre', 'library', 'sort', 'page']
// Finna does not serve results past the first 100,000.
const MAX_PAGE = 100_000 / FINNA_PAGE_SIZE

export function getInitialPlace(): SearchPlace {
  const stored = getStoredPlace()
  const linked = getPlaceFromUrl(window.location.href)
  if (!linked) return stored

  // After a reload the stored place is the same page, but knows the exact book.
  const isSamePage = getFiltersKey(linked.filters) === getFiltersKey(stored.filters) && getPlacePage(linked) === getPlacePage(stored)
  return isSamePage ? stored : linked
}

export function getPlacePage(place: Pick<SearchPlace, 'index'>): number {
  return Math.floor(place.index / FINNA_PAGE_SIZE) + 1
}

/** Identifies a result list, whatever the position in it. */
export function getFiltersKey(filters: BookSearchFilters): string {
  return buildListParams(filters, 1).toString()
}

/** Reads the list described by a URL, or undefined when the URL describes none. */
export function getPlaceFromUrl(href: string): SearchPlace | undefined {
  const params = new URL(href).searchParams
  if (!LIST_PARAMS.some((name) => params.has(name))) return undefined

  const page = Number(params.get('page') ?? 1)
  const libraries = getList(params, 'library')
  return {
    filters: normalizeFilters({
      audience: params.get('mode') === 'child' ? 'child' : 'adult',
      query: params.get('q') ?? '',
      languageCodes: getList(params, 'lang'),
      genreValues: getList(params, 'genre'),
      branchCodes: TAMPERE_BRANCHES.map((branch) => branch.code).filter((code) => libraries.includes(getBranchSlug(code))),
      sort: params.get('sort') as SortMode,
    }),
    index: Number.isInteger(page) && page > 0 ? (Math.min(page, MAX_PAGE) - 1) * FINNA_PAGE_SIZE : 0,
  }
}

export function replaceListInUrl(place: SearchPlace): void {
  const url = new URL(window.location.href)
  LIST_PARAMS.forEach((name) => url.searchParams.delete(name))
  buildListParams(place.filters, getPlacePage(place)).forEach((value, name) => url.searchParams.append(name, value))
  if (url.href === window.location.href) return

  try {
    window.history.replaceState(window.history.state, '', url)
  } catch {
    // Safari limits how often the URL may change; the stored place still holds.
  }
}

export function storePlace({ filters, index, bookId }: SearchPlace): void {
  try {
    window.localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify({ ...filters, index, bookId }))
  } catch {
    // Best-effort restore only.
  }
}

function getStoredPlace(): SearchPlace {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(FILTER_STORAGE_KEY) ?? 'null')
    if (!stored || typeof stored !== 'object') return { filters: initialFilters, index: 0 }

    const { index, bookId } = stored as Partial<SearchPlace>
    return {
      filters: normalizeFilters(stored),
      index: typeof index === 'number' && Number.isInteger(index) && index > 0 ? index : 0,
      bookId: typeof bookId === 'string' ? bookId : undefined,
    }
  } catch {
    return { filters: initialFilters, index: 0 }
  }
}

function buildListParams(filters: BookSearchFilters, page: number): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.audience === 'child') params.set('mode', 'child')
  if (filters.query) params.set('q', filters.query)
  if (filters.languageCodes.length) params.set('lang', [...filters.languageCodes].sort().join('.'))
  if (filters.genreValues.length) params.set('genre', [...filters.genreValues].sort().join('.'))
  if (filters.branchCodes.length) params.set('library', filters.branchCodes.map(getBranchSlug).sort().join('.'))
  if (filters.sort !== initialFilters.sort) params.set('sort', filters.sort)
  if (page > 1) params.set('page', String(page))
  return params
}

function getList(params: URLSearchParams, name: string): string[] {
  return params.get(name)?.split('.') ?? []
}

// "holdings:1 001 piki" becomes "1-001".
function getBranchSlug(code: string): string {
  return code.replace(/^holdings:/, '').replace(/ piki$/, '').replaceAll(' ', '-')
}

function normalizeFilters(value: Partial<BookSearchFilters>): BookSearchFilters {
  const allowedLanguages = new Set(LANGUAGE_OPTIONS.map((option) => option.value).filter(Boolean))
  const audience: AudienceMode = value.audience === 'child' ? 'child' : 'adult'
  const allowedGenres = new Set(getGenreOptions(audience).map((option) => option.value))
  const allowedBranches = new Set(TAMPERE_BRANCHES.map((branch) => branch.code))

  return {
    audience,
    query: typeof value.query === 'string' ? value.query.trim() : initialFilters.query,
    languageCodes: normalizeStringList(value.languageCodes, allowedLanguages),
    genreValues: normalizeStringList(value.genreValues, allowedGenres),
    branchCodes: normalizeStringList(value.branchCodes, allowedBranches),
    sort: normalizeSort(value.sort),
  }
}

function normalizeStringList(value: unknown, allowedValues: Set<string>): string[] {
  if (!Array.isArray(value)) return []
  return Array.from(new Set(value.filter((item): item is string => typeof item === 'string' && allowedValues.has(item))))
}

function normalizeSort(value: unknown): SortMode {
  return value === 'newest' || value === 'oldest' || value === 'title' || value === 'rating' || value === 'relevance' ? value : initialFilters.sort
}
