/**
 * Library logic for the Kindle (buildPlan §8.0.9.1): filtering, sorting, collections, search,
 * paging and the reading-time maths. Pure, so every rule is tested.
 */
import type { Collection, KindleBook } from './types'

export type LibraryFilter = 'all' | 'reading' | 'read' | 'unread'
export type LibrarySort = 'recent' | 'title' | 'author'
export type LibraryView = 'grid' | 'list' | 'collections'

/** Amazon's "typical time to read" assumes 192 words a minute; a printed page holds about 275. */
export const WORDS_PER_MINUTE = 192
export const WORDS_PER_PAGE = 275

export const isReading = (b: Pick<KindleBook, 'status'>): boolean =>
  b.status === 'reading' || b.status === 'rereading'

export const typicalMinutes = (pages: number): number =>
  Math.round((pages * WORDS_PER_PAGE) / WORDS_PER_MINUTE)

/** Kindle-style durations: "45 mins", "1 hr", "6 hrs 52 mins". */
export function formatDuration(minutes: number): string {
  const m = Math.max(1, Math.round(minutes))
  const h = Math.floor(m / 60)
  const rest = m % 60
  const mins = `${rest} min${rest === 1 ? '' : 's'}`
  if (h === 0) return mins
  const hrs = `${h} hr${h === 1 ? '' : 's'}`
  return rest === 0 ? hrs : `${hrs} ${mins}`
}

/** Minutes left in a book from its progress. */
export const minutesLeft = (b: Pick<KindleBook, 'pages' | 'progress'>): number =>
  typicalMinutes(b.pages) * (1 - (b.progress ?? 0) / 100)

export function filterBooks<T extends Pick<KindleBook, 'status'>>(
  books: readonly T[],
  filter: LibraryFilter
): T[] {
  switch (filter) {
    case 'all':
      return [...books]
    case 'reading':
      return books.filter(isReading)
    case 'read':
      return books.filter((b) => b.status === 'finished')
    case 'unread':
      return books.filter((b) => b.status === 'want')
  }
}

/** Titles sort without a leading article, as libraries do. */
export const sortKey = (title: string): string =>
  title
    .replace(/^(the|a|an)\s+/i, '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

const surname = (author: string): string =>
  sortKey(
    author
      .split(/,| and /)[0]
      ?.trim()
      .split(' ')
      .at(-1) ?? author
  )

export function sortBooks<T extends Pick<KindleBook, 'title' | 'author' | 'status' | 'order'>>(
  books: readonly T[],
  sort: LibrarySort
): T[] {
  switch (sort) {
    case 'recent':
      return books.toSorted(
        (a, b) => Number(isReading(b)) - Number(isReading(a)) || a.order - b.order
      )
    case 'title':
      return books.toSorted((a, b) => sortKey(a.title).localeCompare(sortKey(b.title)))
    case 'author':
      return books.toSorted(
        (a, b) => surname(a.author).localeCompare(surname(b.author)) || a.order - b.order
      )
  }
}

export const pageCount = (items: number, per: number): number => Math.max(1, Math.ceil(items / per))

export const clampPage = (page: number, items: number, per: number): number =>
  Math.max(0, Math.min(pageCount(items, per) - 1, page))

export function pageItems<T>(items: readonly T[], page: number, per: number): T[] {
  const p = clampPage(page, items.length, per)
  return items.slice(p * per, p * per + per)
}

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Subjects with books, then each series, then the owner's "If you read one" list. */
export function collectionsFrom(
  books: readonly KindleBook[],
  subjects: readonly { readonly slug: string; readonly name: string }[]
): Collection[] {
  const ordered = books.toSorted((a, b) => a.order - b.order)
  const bySubject: Collection[] = subjects
    .map((s) => ({
      id: s.slug,
      name: s.name,
      kind: 'subject' as const,
      books: ordered.filter((b) => b.subject === s.slug).map((b) => b.slug)
    }))
    .filter((c) => c.books.length > 0)
  const seriesNames = [...new Set(ordered.flatMap((b) => (b.series ? [b.series.name] : [])))]
  const bySeries: Collection[] = seriesNames.map((name) => ({
    id: `series-${slugify(name)}`,
    name,
    kind: 'series',
    books: ordered
      .filter((b) => b.series?.name === name)
      .toSorted((a, b) => (a.series?.number ?? 0) - (b.series?.number ?? 0))
      .map((b) => b.slug)
  }))
  const picks = ordered.filter((b) => b.pick).map((b) => b.slug)
  const lists: Collection[] =
    picks.length > 0
      ? [{ id: 'if-you-read-one', name: 'If you read one', kind: 'list', books: picks }]
      : []
  return [...bySubject, ...bySeries, ...lists]
}

const fold = (text: string): string =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '').toLowerCase()

/** Library search: every word must appear in the title, author or subject. */
export function searchBooks<T extends Pick<KindleBook, 'title' | 'author' | 'subjectName'>>(
  books: readonly T[],
  query: string
): T[] {
  const words = fold(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  return books.filter((b) => {
    const hay = fold(`${b.title} ${b.author} ${b.subjectName}`)
    return words.every((w) => hay.includes(w))
  })
}

export const STATUS_LABEL: Record<KindleBook['status'], string> = {
  reading: 'Reading',
  rereading: 'Reading again',
  finished: 'Read',
  want: 'Not started'
}

export const MARK_LABEL: Record<KindleBook['marks'][number], string> = {
  favourite: 'A favourite',
  reread: 'Read more than once',
  solved: 'Every problem worked through'
}
