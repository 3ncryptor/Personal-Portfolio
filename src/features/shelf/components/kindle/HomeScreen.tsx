'use client'

import { formatDuration, minutesLeft, sortBooks } from '../../kindle/library'
import { BookButton } from './BookButton'
import { BottomNav, StatusBar, TopBar } from './Chrome'
import { useKindle } from './context'
import { Cover } from './Cover'
import { ChevronRight } from './icons'

const LIBRARY_ROW = 6
const COLLECTION_TILES = 2

/** Home (2021 Kindle UI): continue reading, your library, reading lists, collections. */
export function HomeScreen() {
  const { books, readingNow, collections, bySlug, dispatch } = useKindle()
  const recent = sortBooks(books, 'recent')
  const hero = readingNow ?? recent[0]
  const side = recent.filter((b) => b.slug !== hero?.slug).slice(0, 2)
  const row = recent.filter((b) => b.slug !== hero?.slug && !side.includes(b)).slice(0, LIBRARY_ROW)
  const list = collections.find((c) => c.kind === 'list')
  const tiles = collections.filter((c) => c.kind !== 'list').slice(0, COLLECTION_TILES)

  return (
    <div className="k-page">
      <StatusBar />
      <TopBar />
      <div className="k-home">
        {hero && (
          <section className="k-hero" aria-label="Continue reading">
            <BookButton book={hero} className="k-hero-main">
              <Cover book={hero} eager />
            </BookButton>
            <div className="k-hero-side">
              {side.map((b) => (
                <BookButton key={b.slug} book={b}>
                  <Cover book={b} />
                </BookButton>
              ))}
            </div>
            <div className="k-hero-text">
              <p className="k-kicker">
                {hero.status === 'finished' ? 'Recently read' : 'Continue reading'}
              </p>
              <p className="k-hero-title">{hero.title}</p>
              <p className="k-muted">{hero.author}</p>
              {hero.progress !== undefined ? (
                <>
                  <span className="k-progress" aria-hidden="true">
                    <span style={{ width: `${hero.progress}%` }} />
                  </span>
                  <p className="k-small">
                    {hero.progress}% · {formatDuration(minutesLeft(hero))} left in book
                  </p>
                </>
              ) : (
                <p className="k-small">Reading now</p>
              )}
            </div>
          </section>
        )}

        <section className="k-section" aria-labelledby="k-your-library">
          <header className="k-section-head">
            <h3 id="k-your-library">Your library</h3>
            <button
              type="button"
              className="k-link"
              onClick={() => dispatch({ type: 'tab', screen: { kind: 'library' } })}
            >
              View all <ChevronRight />
            </button>
          </header>
          <div className="k-row">
            {row.map((b) => (
              <BookButton key={b.slug} book={b}>
                <Cover book={b} />
              </BookButton>
            ))}
          </div>
        </section>

        <div className="k-home-split">
          {list && (
            <section className="k-section" aria-labelledby="k-lists">
              <header className="k-section-head">
                <h3 id="k-lists">Reading lists</h3>
              </header>
              <button
                type="button"
                className="k-tile"
                onClick={() =>
                  dispatch({ type: 'go', screen: { kind: 'collection', id: list.id, page: 0 } })
                }
              >
                <span className="k-tile-stack" aria-hidden="true">
                  {list.books.slice(0, 2).map((s) => {
                    const b = bySlug.get(s)
                    return b ? <Cover key={s} book={b} /> : null
                  })}
                </span>
                <span className="k-tile-name">{list.name}</span>
                <span className="k-small">{list.books.length} books</span>
              </button>
            </section>
          )}
          <section className="k-section" aria-labelledby="k-collections">
            <header className="k-section-head">
              <h3 id="k-collections">Collections</h3>
              <button
                type="button"
                className="k-link"
                onClick={() => dispatch({ type: 'go', screen: { kind: 'collections' } })}
              >
                All <ChevronRight />
              </button>
            </header>
            <ul className="k-coll-mini">
              {tiles.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ type: 'go', screen: { kind: 'collection', id: c.id, page: 0 } })
                    }
                  >
                    <span>{c.name}</span>
                    <span className="k-small">{c.books.length}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
