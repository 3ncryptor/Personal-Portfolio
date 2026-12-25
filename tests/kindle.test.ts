import { describe, expect, test } from 'vitest'

import { getKindleLibrary } from '@/features/shelf/queries'
import { ALL_TONES, contrast, designedCover, INK } from '@/features/shelf/kindle/cover'
import {
  clampPage,
  collectionsFrom,
  filterBooks,
  formatDuration,
  minutesLeft,
  pageItems,
  searchBooks,
  sortBooks,
  sortKey,
  typicalMinutes
} from '@/features/shelf/kindle/library'
import {
  buildChapters,
  nextProgressMode,
  percentRead,
  progressText
} from '@/features/shelf/kindle/reader'
import {
  current,
  initialState,
  kindleReducer,
  TURNS_PER_REFRESH
} from '@/features/shelf/kindle/state'
import type { KindleBook } from '@/features/shelf/kindle/types'

const book = (over: Partial<KindleBook>): KindleBook => ({
  slug: 'b',
  title: 'B',
  shortTitle: 'B',
  author: 'A. Writer',
  subject: 'mind',
  subjectName: 'Mind',
  status: 'finished',
  marks: [],
  series: undefined,
  pages: 288,
  published: undefined,
  cover: null,
  about: 'About.',
  aboutAuthor: 'Author.',
  note: undefined,
  pick: undefined,
  progress: undefined,
  order: 1,
  ...over
})

describe('reading time', () => {
  test('uses 275 words a page at 192 words a minute', () => {
    expect(typicalMinutes(288)).toBe(413)
  })

  test('formats like the device', () => {
    expect(formatDuration(45)).toBe('45 mins')
    expect(formatDuration(60)).toBe('1 hr')
    expect(formatDuration(61)).toBe('1 hr 1 min')
    expect(formatDuration(413)).toBe('6 hrs 53 mins')
    expect(formatDuration(0)).toBe('1 min')
  })

  test('time left follows progress', () => {
    expect(minutesLeft({ pages: 288, progress: 50 })).toBeCloseTo(206.5)
  })
})

describe('library', () => {
  const books = [
    book({ slug: 'the-zebra', title: 'The Zebra', author: 'Y. Adams', order: 1 }),
    book({ slug: 'apple', title: 'Apple', author: 'Z. Brown', status: 'reading', order: 2 }),
    book({ slug: 'mango', title: 'Mango', author: 'X. Clark', status: 'want', order: 3 })
  ]

  test('filters by status', () => {
    expect(filterBooks(books, 'reading').map((b) => b.slug)).toEqual(['apple'])
    expect(filterBooks(books, 'read').map((b) => b.slug)).toEqual(['the-zebra'])
    expect(filterBooks(books, 'unread').map((b) => b.slug)).toEqual(['mango'])
  })

  test('sorts by recent (reading first), title without articles, and surname', () => {
    expect(sortBooks(books, 'recent').map((b) => b.slug)).toEqual(['apple', 'the-zebra', 'mango'])
    expect(sortBooks(books, 'title').map((b) => b.slug)).toEqual(['apple', 'mango', 'the-zebra'])
    expect(sortBooks(books, 'author').map((b) => b.slug)).toEqual(['the-zebra', 'apple', 'mango'])
    expect(sortKey('The Art of War')).toBe('art of war')
  })

  test('pages and clamps', () => {
    expect(pageItems([1, 2, 3, 4, 5, 6, 7], 1, 6)).toEqual([7])
    expect(clampPage(9, 7, 6)).toBe(1)
  })

  test('searches title, author and subject, ignoring case, accents and apostrophes', () => {
    const found = searchBooks(
      [
        book({
          slug: 'hp',
          title: 'Harry Potter and the Philosopher’s Stone',
          author: 'J. K. Rowling'
        })
      ],
      'philosophers ROWLING'
    )
    expect(found).toHaveLength(1)
    expect(searchBooks(books, '   ')).toEqual([])
  })

  test('collections: subjects, then series in volume order, then the reading list', () => {
    const lib = [
      book({ slug: 'm', subject: 'mind', order: 1, pick: { why: undefined } }),
      book({
        slug: 'h2',
        subject: 'fiction',
        order: 3,
        series: { name: 'Harry Potter', number: 2 }
      }),
      book({
        slug: 'h1',
        subject: 'fiction',
        order: 2,
        series: { name: 'Harry Potter', number: 1 }
      })
    ]
    const c = collectionsFrom(lib, [
      { slug: 'mind', name: 'Mind' },
      { slug: 'physics', name: 'Physics' },
      { slug: 'fiction', name: 'Fiction' }
    ])
    expect(c.map((x) => x.id)).toEqual([
      'mind',
      'fiction',
      'series-harry-potter',
      'if-you-read-one'
    ])
    expect(c[2]?.books).toEqual(['h1', 'h2'])
  })
})

describe('designed covers', () => {
  test('are stable and readable', () => {
    expect(designedCover('x', 'physics')).toEqual(designedCover('x', 'physics'))
    for (const tone of ALL_TONES) {
      const best = Math.max(contrast(tone, INK.light), contrast(tone, INK.dark))
      expect(best, tone).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('reader', () => {
  test('builds the book’s own edition, with an honest empty notes page', () => {
    const chapters = buildChapters(book({ marks: ['reread'] }))
    expect(chapters.map((c) => c.id)).toEqual(['about', 'author', 'notes', 'details'])
    const empty = buildChapters(book({}))
    expect(empty[2]?.blocks[0]).toEqual({ kind: 'p', text: 'Nothing written here yet.' })
  })

  test('cycles progress modes and formats each', () => {
    expect(nextProgressMode('none')).toBe('page')
    const p = { page: 1, pages: 4, chapterEnd: 3, words: 800, chars: 5000 }
    expect(progressText('page', p)).toBe('Page 2 of 4')
    expect(progressText('chapter', p)).toBe('1 min left in chapter')
    expect(progressText('location', p)).toBe('Location 20 of 40')
    expect(progressText('none', p)).toBe('')
    expect(percentRead(1, 4)).toBe(50)
  })
})

describe('state', () => {
  test('starts asleep on Home and wakes with a full refresh', () => {
    const s = initialState()
    expect(s.power).toBe('asleep')
    const woke = kindleReducer(s, { type: 'power' })
    expect(woke.power).toBe('awake')
    expect(woke.flash).toBe(1)
  })

  test('flashes every sixth page turn, or every turn with Page Refresh', () => {
    let s = initialState()
    for (let i = 1; i <= TURNS_PER_REFRESH; i += 1) {
      s = kindleReducer(s, { type: 'read-page', slug: 'b', page: i })
    }
    expect(s.flash).toBe(1)
    const always = kindleReducer(initialState({ pageRefresh: true }), {
      type: 'read-page',
      slug: 'b',
      page: 1
    })
    expect(always.flash).toBe(1)
  })

  test('remembers the page in each book and toggles bookmarks', () => {
    let s = kindleReducer(initialState(), { type: 'read-page', slug: 'b', page: 3 })
    expect(s.positions.b).toBe(3)
    s = kindleReducer(s, { type: 'bookmark', slug: 'b', page: 3 })
    expect(s.bookmarks).toEqual(['b:3'])
    s = kindleReducer(s, { type: 'bookmark', slug: 'b', page: 3 })
    expect(s.bookmarks).toEqual([])
  })

  test('navigates with a back stack; tabs reset it; library changes reset the page', () => {
    let s = kindleReducer(initialState(), { type: 'go', screen: { kind: 'reader', slug: 'b' } })
    expect(current(s).kind).toBe('reader')
    s = kindleReducer(s, { type: 'back' })
    expect(current(s).kind).toBe('home')
    s = kindleReducer(s, { type: 'library-page', page: 2 })
    s = kindleReducer(s, { type: 'library', patch: { sort: 'title' } })
    expect(s.library.page).toBe(0)
  })
})

describe('the real library', () => {
  test('every book has text, a page count and either a cover or a designed one', async () => {
    const books = await getKindleLibrary()
    expect(books.length).toBeGreaterThanOrEqual(30)
    for (const b of books) {
      expect(b.about.length, b.slug).toBeGreaterThan(40)
      expect(b.aboutAuthor.length, b.slug).toBeGreaterThan(20)
      expect(b.pages, b.slug).toBeGreaterThan(0)
    }
    expect(books.filter((b) => b.cover).length).toBeGreaterThanOrEqual(24)
  })
})
