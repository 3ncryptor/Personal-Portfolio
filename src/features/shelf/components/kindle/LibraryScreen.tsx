'use client'

import type { KindleBook } from '../../kindle/types'
import {
  clampPage,
  filterBooks,
  isReading,
  type LibraryFilter,
  pageCount,
  pageItems,
  searchBooks,
  sortBooks,
  STATUS_LABEL
} from '../../kindle/library'
import { current } from '../../kindle/state'
import { BookButton } from './BookButton'
import { BottomNav, ScreenHeader, StatusBar, TopBar } from './Chrome'
import { useKindle } from './context'
import { Cover } from './Cover'
import { ChevronDown, ChevronLeft, ChevronRight } from './icons'

export const PER_PAGE = { grid: 8, list: 6, collections: 6 } as const

const FILTERS: readonly { key: LibraryFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'reading', label: 'Reading' },
  { key: 'read', label: 'Read' }
]
const SORT_LABEL = { recent: 'Recent', title: 'Title', author: 'Author' } as const

/** Page indicator with arrows and the draggable scrubber of the 2021 library. */
export function Pager({
  page,
  pages,
  onPage
}: {
  readonly page: number
  readonly pages: number
  readonly onPage: (page: number) => void
}) {
  if (pages <= 1) return <div className="k-pager k-pager-empty" />
  return (
    <div className="k-pager">
      <button
        type="button"
        className="k-tool"
        aria-label="Previous page"
        disabled={page === 0}
        onClick={() => onPage(page - 1)}
      >
        <ChevronLeft />
      </button>
      <input
        type="range"
        className="k-scrub"
        min={0}
        max={pages - 1}
        value={page}
        aria-label="Page"
        aria-valuetext={`Page ${page + 1} of ${pages}`}
        onChange={(e) => onPage(Number(e.target.value))}
      />
      <span className="k-pager-text">
        {page + 1} of {pages}
      </span>
      <button
        type="button"
        className="k-tool"
        aria-label="Next page"
        disabled={page >= pages - 1}
        onClick={() => onPage(page + 1)}
      >
        <ChevronRight />
      </button>
    </div>
  )
}

function Grid({ books }: { readonly books: readonly KindleBook[] }) {
  return (
    <ul className="k-grid">
      {books.map((b) => (
        <li key={b.slug}>
          <BookButton book={b}>
            <Cover book={b} />
            {isReading(b) && (
              <span className="k-progress k-progress-thin" aria-hidden="true">
                <span style={{ width: `${b.progress ?? 8}%` }} />
              </span>
            )}
            {b.status === 'want' && <span className="k-badge">New</span>}
          </BookButton>
        </li>
      ))}
    </ul>
  )
}

function List({ books }: { readonly books: readonly KindleBook[] }) {
  return (
    <ul className="k-list">
      {books.map((b) => (
        <li key={b.slug}>
          <BookButton book={b} className="k-list-row">
            <Cover book={b} className="k-thumb" />
            <span className="k-list-text">
              <span className="k-list-title">{b.title}</span>
              <span className="k-muted">{b.author}</span>
            </span>
            <span className="k-list-state">
              {b.progress !== undefined ? `${b.progress}%` : STATUS_LABEL[b.status]}
            </span>
          </BookButton>
        </li>
      ))}
    </ul>
  )
}

function CollectionTiles({ page }: { readonly page: number }) {
  const { collections, bySlug, dispatch } = useKindle()
  return (
    <ul className="k-coll-grid">
      {pageItems(collections, page, PER_PAGE.collections).map((c) => (
        <li key={c.id}>
          <button
            type="button"
            className="k-tile"
            onClick={() =>
              dispatch({ type: 'go', screen: { kind: 'collection', id: c.id, page: 0 } })
            }
          >
            <span className="k-tile-stack" aria-hidden="true">
              {c.books.slice(0, 3).map((s) => {
                const b = bySlug.get(s)
                return b ? <Cover key={s} book={b} /> : null
              })}
            </span>
            <span className="k-tile-name">{c.name}</span>
            <span className="k-small">
              {c.kind === 'series' ? 'Series · ' : ''}
              {c.books.length} books
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export function LibraryScreen() {
  const { books, collections, state, dispatch } = useKindle()
  const { filter, sort, view, page } = state.library
  const shown = sortBooks(filterBooks(books, filter), sort)
  const per = PER_PAGE[view]
  const total = view === 'collections' ? collections.length : shown.length
  const p = clampPage(page, total, per)

  return (
    <div className="k-page">
      <StatusBar />
      <TopBar />
      <div className="k-lib-bar">
        {view === 'collections' ? (
          <span className="k-lib-count">{collections.length} collections</span>
        ) : (
          <div className="k-seg" role="group" aria-label="Show">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                onClick={() => dispatch({ type: 'library', patch: { filter: f.key } })}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          className="k-dropdown"
          aria-haspopup="dialog"
          onClick={() => dispatch({ type: 'sheet', sheet: { kind: 'library-options' } })}
        >
          {view === 'collections' ? 'Collections' : SORT_LABEL[sort]} <ChevronDown />
        </button>
      </div>
      <div className="k-lib-body">
        {view === 'collections' ? (
          <CollectionTiles page={p} />
        ) : shown.length === 0 ? (
          <p className="k-empty">No books here yet.</p>
        ) : view === 'grid' ? (
          <Grid books={pageItems(shown, p, per)} />
        ) : (
          <List books={pageItems(shown, p, per)} />
        )}
      </div>
      <Pager
        page={p}
        pages={pageCount(total, per)}
        onPage={(n) => dispatch({ type: 'library-page', page: n })}
      />
      <BottomNav />
    </div>
  )
}

export function CollectionsScreen() {
  const { collections, state, dispatch } = useKindle()
  const screen = current(state)
  const page = screen.kind === 'collections' ? state.library.page : 0
  const p = clampPage(page, collections.length, PER_PAGE.collections)
  return (
    <div className="k-page">
      <StatusBar />
      <ScreenHeader title="Collections" aside={String(collections.length)} />
      <div className="k-lib-body">
        <CollectionTiles page={p} />
      </div>
      <Pager
        page={p}
        pages={pageCount(collections.length, PER_PAGE.collections)}
        onPage={(n) => dispatch({ type: 'library-page', page: n })}
      />
      <BottomNav />
    </div>
  )
}

export function CollectionScreen() {
  const { collections, bySlug, state, dispatch } = useKindle()
  const screen = current(state)
  if (screen.kind !== 'collection') return null
  const c = collections.find((x) => x.id === screen.id)
  if (!c) return null
  const books = c.books.flatMap((s) => bySlug.get(s) ?? [])
  const p = clampPage(screen.page, books.length, PER_PAGE.grid)
  return (
    <div className="k-page">
      <StatusBar />
      <ScreenHeader title={c.name} aside={`${books.length} books`} />
      <div className="k-lib-body">
        <Grid books={pageItems(books, p, PER_PAGE.grid)} />
      </div>
      <Pager
        page={p}
        pages={pageCount(books.length, PER_PAGE.grid)}
        onPage={(n) => dispatch({ type: 'replace', screen: { ...screen, page: n } })}
      />
      <BottomNav />
    </div>
  )
}

export function SearchScreen() {
  const { books, state, dispatch } = useKindle()
  const screen = current(state)
  if (screen.kind !== 'search') return null
  const found = searchBooks(books, screen.query)
  const p = clampPage(screen.page, found.length, PER_PAGE.list)
  return (
    <div className="k-page">
      <StatusBar />
      <TopBar key={screen.query} />
      <p className="k-results-head">
        In your library <span className="k-muted">({found.length})</span>
      </p>
      <div className="k-lib-body">
        {found.length === 0 ? (
          <p className="k-empty">No results for “{screen.query}” in your library.</p>
        ) : (
          <List books={pageItems(found, p, PER_PAGE.list)} />
        )}
      </div>
      <Pager
        page={p}
        pages={pageCount(found.length, PER_PAGE.list)}
        onPage={(n) => dispatch({ type: 'replace', screen: { ...screen, page: n } })}
      />
      <BottomNav />
    </div>
  )
}
