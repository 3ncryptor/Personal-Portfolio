'use client'

import type { CSSProperties, MouseEvent } from 'react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

import {
  buildChapters,
  chapterText,
  countWords,
  nextProgressMode,
  percentRead,
  progressText
} from '../../kindle/reader'
import { bookmarkKey, current } from '../../kindle/state'
import type { KindleBook } from '../../kindle/types'
import { StatusBar } from './Chrome'
import { useKindle } from './context'
import { AaIcon, BackIcon, BookmarkIcon, GoToIcon, HomeIcon, MoreIcon } from './icons'

/** Text sizes 1–7, in screen-width units, like the device's seven-step scale. */
const SIZES = [3.3, 3.7, 4.1, 4.6, 5.2, 5.9, 6.7] as const
const MARGINS = { narrow: 5, normal: 8, wide: 12 } as const
const SPACING = { small: 1.35, normal: 1.55, large: 1.85 } as const
/** Tap regions: top strip opens the toolbar, top-right corner bookmarks, left third goes back. */
const TOP_ZONE = 0.1
const CORNER_ZONE_X = 0.85
const BACK_ZONE = 1 / 3

interface Layout {
  readonly pages: number
  /** First page of each chapter. */
  readonly starts: readonly number[]
}

function BookFlow({ book }: { readonly book: KindleBook }) {
  const chapters = useMemo(() => buildChapters(book), [book])
  return (
    <>
      <section className="k-titlepage">
        <p className="k-tp-kicker">{book.subjectName}</p>
        <h1 className="k-tp-title">{book.title}</h1>
        <p className="k-tp-author">{book.author}</p>
        <span className="k-tp-rule" aria-hidden="true" />
        <p className="k-tp-foot">From the library of Aryan Vibhuti</p>
      </section>
      {chapters.map((c) => (
        <section key={c.id} className="k-chapter">
          <h2 data-chapter={c.id}>{c.title}</h2>
          {c.blocks.map((b, i) =>
            b.kind === 'p' ? (
              <p key={i}>{b.text}</p>
            ) : b.kind === 'list' ? (
              <ul key={i}>
                {b.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <dl key={i}>
                {b.rows.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )
          )}
        </section>
      ))}
    </>
  )
}

export function ReaderScreen() {
  const { state, dispatch, bySlug, turnRef } = useKindle()
  const screen = current(state)
  const slug = screen.kind === 'reader' ? screen.slug : ''
  const book = bySlug.get(slug)
  const { settings, sheet } = state
  const viewport = useRef<HTMLDivElement>(null)
  const flow = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState<Layout>({ pages: 1, starts: [] })
  const [step, setStep] = useState(0)
  const page = Math.min(state.positions[slug] ?? 0, layout.pages - 1)
  const fraction = useRef(0)
  fraction.current = layout.pages > 1 ? page / (layout.pages - 1) : 0

  const text = useMemo(() => {
    if (!book) return ''
    return [book.title, book.author, ...buildChapters(book).map(chapterText)].join(' ')
  }, [book])

  // Paginate: measure the column flow at the current size, font and layout.
  useLayoutEffect(() => {
    const vp = viewport.current
    const fl = flow.current
    if (!vp || !fl) return
    const measure = () => {
      const gap = parseFloat(getComputedStyle(fl).columnGap) || 0
      const width = vp.clientWidth
      const s = width + gap
      const pages = Math.max(1, Math.round((fl.scrollWidth + gap) / s))
      const starts = [...fl.querySelectorAll<HTMLElement>('[data-chapter]')].map((h) =>
        Math.floor((h.offsetLeft + 2) / s)
      )
      setStep(s)
      setLayout((prev) => {
        if (prev.pages !== pages && prev.pages > 1) {
          // Keep the reader at the same place in the book after a reflow.
          dispatch({ type: 'position', slug, page: Math.round(fraction.current * (pages - 1)) })
        }
        return { pages, starts }
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(vp)
    void document.fonts.ready.then(measure)
    return () => ro.disconnect()
  }, [
    dispatch,
    slug,
    settings.size,
    settings.font,
    settings.margins,
    settings.spacing,
    settings.justify
  ])

  const goTo = (n: number) => {
    const next = Math.max(0, Math.min(layout.pages - 1, n))
    if (next !== page) dispatch({ type: 'read-page', slug, page: next })
  }

  // Open with the toolbar showing (Home, Back, Aa, Go to), so the way out is visible;
  // the first tap on the page hides it, as on the device.
  useEffect(() => {
    dispatch({ type: 'sheet', sheet: { kind: 'toolbar' } })
  }, [dispatch, slug])

  useEffect(() => {
    turnRef.current = (by) => {
      const next = Math.max(0, Math.min(layout.pages - 1, page + by))
      if (next !== page) dispatch({ type: 'read-page', slug, page: next })
    }
    return () => {
      turnRef.current = null
    }
  }, [dispatch, layout.pages, page, slug, turnRef])

  if (!book) return null

  const chapterIndex = Math.max(
    0,
    layout.starts.findLastIndex((st) => st <= page)
  )
  const chapterEnd = layout.starts[chapterIndex + 1] ?? layout.pages
  const position = {
    page,
    pages: layout.pages,
    chapterEnd: page < (layout.starts[0] ?? 0) ? (layout.starts[0] ?? layout.pages) : chapterEnd,
    words: countWords(text),
    chars: text.length
  }
  const marked = state.bookmarks.includes(bookmarkKey(slug, page))
  const toolbar = sheet?.kind === 'toolbar'

  const onTap = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    if (sheet) {
      dispatch({ type: 'sheet', sheet: null })
      return
    }
    if (y < TOP_ZONE && x > CORNER_ZONE_X) dispatch({ type: 'bookmark', slug, page })
    else if (y < TOP_ZONE) dispatch({ type: 'sheet', sheet: { kind: 'toolbar' } })
    else goTo(x < BACK_ZONE ? page - 1 : page + 1)
  }

  const style = {
    '--read-size': `${SIZES[settings.size - 1] ?? SIZES[2]}cqw`,
    '--read-margin': `${MARGINS[settings.margins]}cqw`,
    '--read-leading': SPACING[settings.spacing],
    '--read-offset': `${-page * step}px`
  } as CSSProperties

  return (
    <div
      className="k-page k-reader"
      data-font={settings.font}
      data-justify={settings.justify}
      style={style}
    >
      <div className="k-read-area" onClick={onTap} role="presentation">
        <div ref={viewport} className="k-read-viewport">
          <div ref={flow} className="k-read-flow">
            <BookFlow book={book} />
          </div>
        </div>
        {marked && <span className="k-dogear" aria-label="Bookmarked page" />}
      </div>

      <footer className="k-read-foot">
        <button
          type="button"
          className="k-read-progress"
          aria-label="Change reading progress display"
          onClick={() =>
            dispatch({
              type: 'settings',
              patch: { progressMode: nextProgressMode(settings.progressMode) }
            })
          }
        >
          {progressText(settings.progressMode, position) || ' '}
        </button>
        <span className="k-read-pct">{percentRead(page, layout.pages)}%</span>
      </footer>
      <p className="k-live" aria-live="polite">
        {`Page ${page + 1} of ${layout.pages}`}
      </p>

      {toolbar && (
        <>
          <div className="k-read-toolbar">
            <StatusBar />
            <div className="k-read-tools">
              <button
                type="button"
                className="k-tool"
                aria-label="Home"
                onClick={() => dispatch({ type: 'tab', screen: { kind: 'home' } })}
              >
                <HomeIcon />
              </button>
              <button
                type="button"
                className="k-tool"
                aria-label="Back"
                onClick={() => dispatch({ type: 'back' })}
              >
                <BackIcon />
              </button>
              <p className="k-read-title">{book.title}</p>
              <button
                type="button"
                className="k-tool"
                aria-label="Display settings"
                onClick={() => dispatch({ type: 'sheet', sheet: { kind: 'aa' } })}
              >
                <AaIcon />
              </button>
              <button
                type="button"
                className="k-tool"
                aria-label="Go to"
                onClick={() => dispatch({ type: 'sheet', sheet: { kind: 'goto' } })}
              >
                <GoToIcon />
              </button>
              <button
                type="button"
                className="k-tool"
                aria-label={marked ? 'Remove bookmark' : 'Add bookmark'}
                aria-pressed={marked}
                onClick={() => dispatch({ type: 'bookmark', slug, page })}
              >
                <BookmarkIcon on={marked} />
              </button>
              <button
                type="button"
                className="k-tool"
                aria-label="Book menu"
                onClick={() => dispatch({ type: 'sheet', sheet: { kind: 'book-menu', slug } })}
              >
                <MoreIcon />
              </button>
            </div>
          </div>
          <div className="k-read-scrubbar">
            <input
              type="range"
              className="k-scrub"
              min={0}
              max={layout.pages - 1}
              value={page}
              aria-label="Page"
              aria-valuetext={`Page ${page + 1} of ${layout.pages}`}
              onChange={(e) => dispatch({ type: 'position', slug, page: Number(e.target.value) })}
            />
            <span>
              Page {page + 1} of {layout.pages} · {percentRead(page, layout.pages)}%
            </span>
          </div>
        </>
      )}

      {sheet?.kind === 'goto' && (
        <GoToSheet
          book={book}
          starts={layout.starts}
          pages={layout.pages}
          onGo={(n) => {
            dispatch({ type: 'position', slug, page: n })
            dispatch({ type: 'sheet', sheet: null })
          }}
        />
      )}
    </div>
  )
}

function GoToSheet({
  book,
  starts,
  pages,
  onGo
}: {
  readonly book: KindleBook
  readonly starts: readonly number[]
  readonly pages: number
  readonly onGo: (page: number) => void
}) {
  const chapters = useMemo(() => buildChapters(book), [book])
  const [value, setValue] = useState('')
  return (
    <div className="k-sheet k-sheet-bottom" role="dialog" aria-label="Go to">
      <h3 className="k-sheet-title">Go to</h3>
      <ul className="k-toc">
        <li>
          <button type="button" onClick={() => onGo(0)}>
            <span>Beginning</span>
            <span className="k-muted">1</span>
          </button>
        </li>
        {chapters.map((c, i) => (
          <li key={c.id}>
            <button type="button" onClick={() => onGo(starts[i] ?? 0)}>
              <span>{c.title}</span>
              <span className="k-muted">{(starts[i] ?? 0) + 1}</span>
            </button>
          </li>
        ))}
      </ul>
      <form
        className="k-goto-page"
        onSubmit={(e) => {
          e.preventDefault()
          const n = Number(value)
          if (Number.isFinite(n) && n >= 1) onGo(Math.min(pages, Math.round(n)) - 1)
        }}
      >
        <label>
          Page
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={pages}
            value={value}
            placeholder={`1–${pages}`}
            onChange={(e) => setValue(e.target.value)}
          />
        </label>
        <button type="submit" className="k-btn">
          Go
        </button>
      </form>
    </div>
  )
}
