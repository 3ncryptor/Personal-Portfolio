'use client'

import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'

import { formatDuration, MARK_LABEL, STATUS_LABEL, typicalMinutes } from '../../kindle/library'
import type { LibrarySort, LibraryView } from '../../kindle/library'
import type { ProgressMode } from '../../kindle/reader'
import { MAX_LIGHT, type Settings } from '../../kindle/state'
import { useKindle } from './context'
import { Cover } from './Cover'
import {
  AirplaneIcon,
  ChevronUp,
  CloseIcon,
  GearIcon,
  GridIcon,
  ListIcon,
  LibraryIcon,
  MoonIcon,
  SunLarge,
  SunSmall,
  SyncIcon
} from './icons'

const SYNC_MS = 1400

function Toggle({
  label,
  on,
  icon,
  onToggle,
  disabled = false
}: {
  readonly label: string
  readonly on: boolean
  readonly icon: ReactNode
  readonly onToggle: () => void
  readonly disabled?: boolean
}) {
  return (
    <button
      type="button"
      className="k-qs-tile"
      aria-pressed={on}
      disabled={disabled}
      onClick={onToggle}
    >
      <span className="k-qs-icon">{icon}</span>
      <span>{label}</span>
    </button>
  )
}

function LightSlider({
  label,
  value,
  low,
  high,
  onChange
}: {
  readonly label: string
  readonly value: number
  readonly low: ReactNode
  readonly high: ReactNode
  readonly onChange: (v: number) => void
}) {
  return (
    <div className="k-slider">
      <span className="k-slider-label">
        {label} <span className="k-muted">{value}</span>
      </span>
      <div className="k-slider-row">
        <button
          type="button"
          className="k-tool"
          aria-label={`Less ${label.toLowerCase()}`}
          onClick={() => onChange(Math.max(0, value - 1))}
        >
          {low}
        </button>
        <input
          type="range"
          min={0}
          max={MAX_LIGHT}
          value={value}
          aria-label={label}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <button
          type="button"
          className="k-tool"
          aria-label={`More ${label.toLowerCase()}`}
          onClick={() => onChange(Math.min(MAX_LIGHT, value + 1))}
        >
          {high}
        </button>
      </div>
    </div>
  )
}

/** Swipe-down quick settings, as on the 2021+ firmware. */
export function QuickSettings() {
  const { state, dispatch } = useKindle()
  const { settings, sync } = state
  const set = (patch: Partial<Settings>) => dispatch({ type: 'settings', patch })

  useEffect(() => {
    if (sync !== 'syncing') return
    const t = window.setTimeout(() => dispatch({ type: 'sync', to: 'synced' }), SYNC_MS)
    return () => window.clearTimeout(t)
  }, [sync, dispatch])

  return (
    <div className="k-sheet k-sheet-top" role="dialog" aria-label="Quick settings">
      <div className="k-qs-tiles">
        <Toggle
          label="Airplane Mode"
          on={settings.airplane}
          icon={<AirplaneIcon />}
          onToggle={() => set({ airplane: !settings.airplane })}
        />
        <Toggle
          label="Dark Mode"
          on={settings.dark}
          icon={<MoonIcon />}
          onToggle={() => set({ dark: !settings.dark })}
        />
        <Toggle
          label={sync === 'syncing' ? 'Syncing…' : 'Sync'}
          on={sync === 'syncing'}
          disabled={settings.airplane}
          icon={<SyncIcon />}
          onToggle={() => dispatch({ type: 'sync', to: 'syncing' })}
        />
        <Toggle
          label="All Settings"
          on={false}
          icon={<GearIcon />}
          onToggle={() => dispatch({ type: 'go', screen: { kind: 'settings' } })}
        />
      </div>
      {settings.airplane && <p className="k-qs-note">Turn off Airplane Mode to sync.</p>}
      {!settings.airplane && sync === 'synced' && <p className="k-qs-note">Synced just now.</p>}
      <LightSlider
        label="Brightness"
        value={settings.brightness}
        low={<SunSmall />}
        high={<SunLarge />}
        onChange={(v) => set({ brightness: v })}
      />
      <LightSlider
        label="Warmth"
        value={settings.warmth}
        low={<span className="k-warm-dot" data-level="low" />}
        high={<span className="k-warm-dot" data-level="high" />}
        onChange={(v) => set({ warmth: v })}
      />
      <button
        type="button"
        className="k-sheet-close"
        aria-label="Close quick settings"
        onClick={() => dispatch({ type: 'sheet', sheet: null })}
      >
        <ChevronUp />
      </button>
    </div>
  )
}

/** The ⋮ menu on Home and Library. */
export function MenuSheet() {
  const { dispatch } = useKindle()
  return (
    <div className="k-menu" role="menu" aria-label="Menu">
      <button
        type="button"
        role="menuitem"
        onClick={() => dispatch({ type: 'go', screen: { kind: 'settings' } })}
      >
        Settings
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => dispatch({ type: 'go', screen: { kind: 'collections' } })}
      >
        Collections
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          dispatch({ type: 'sync', to: 'syncing' })
          dispatch({ type: 'sheet', sheet: { kind: 'quick' } })
        }}
      >
        Sync Your Kindle
      </button>
      <button type="button" role="menuitem" onClick={() => dispatch({ type: 'sleep' })}>
        Sleep
      </button>
    </div>
  )
}

/** Long-press menu on a book. */
export function BookMenu({ slug }: { readonly slug: string }) {
  const { bySlug, collections, dispatch } = useKindle()
  const book = bySlug.get(slug)
  if (!book) return null
  const home = collections.find((c) => c.kind === 'subject' && c.books.includes(slug))
  const series = collections.find((c) => c.kind === 'series' && c.books.includes(slug))
  return (
    <div className="k-menu k-menu-center" role="menu" aria-label={book.title}>
      <p className="k-menu-title">{book.title}</p>
      <button
        type="button"
        role="menuitem"
        onClick={() => dispatch({ type: 'go', screen: { kind: 'reader', slug } })}
      >
        Open book
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => dispatch({ type: 'sheet', sheet: { kind: 'about', slug } })}
      >
        About this book
      </button>
      {home && (
        <button
          type="button"
          role="menuitem"
          onClick={() =>
            dispatch({ type: 'go', screen: { kind: 'collection', id: home.id, page: 0 } })
          }
        >
          Show in {home.name}
        </button>
      )}
      {series && (
        <button
          type="button"
          role="menuitem"
          onClick={() =>
            dispatch({ type: 'go', screen: { kind: 'collection', id: series.id, page: 0 } })
          }
        >
          Show the {series.name} series
        </button>
      )}
    </div>
  )
}

/** About this book: the details page. */
export function AboutSheet({ slug }: { readonly slug: string }) {
  const { bySlug, dispatch } = useKindle()
  const book = bySlug.get(slug)
  if (!book) return null
  const marks = book.marks.map((m) => MARK_LABEL[m])
  return (
    <div className="k-sheet k-sheet-full" role="dialog" aria-label={`About ${book.title}`}>
      <header className="k-about-head">
        <button
          type="button"
          className="k-tool"
          aria-label="Close"
          onClick={() => dispatch({ type: 'sheet', sheet: null })}
        >
          <CloseIcon />
        </button>
        <h3>About this book</h3>
      </header>
      <div className="k-about">
        <div className="k-about-top">
          <Cover book={book} />
          <div>
            <p className="k-about-title">{book.title}</p>
            <p className="k-muted">{book.author}</p>
            {book.series && (
              <p className="k-small">
                Book {book.series.number} of the {book.series.name} series
              </p>
            )}
            <button
              type="button"
              className="k-btn k-btn-solid"
              onClick={() => dispatch({ type: 'go', screen: { kind: 'reader', slug } })}
            >
              {book.status === 'finished' ? 'Read again' : 'Continue reading'}
            </button>
          </div>
        </div>
        <dl className="k-facts">
          <div>
            <dt>Typical time to read</dt>
            <dd>{formatDuration(typicalMinutes(book.pages))}</dd>
          </div>
          <div>
            <dt>Length</dt>
            <dd>{book.pages.toLocaleString('en-IN')} pages</dd>
          </div>
          {book.published && (
            <div>
              <dt>First published</dt>
              <dd>{book.published}</dd>
            </div>
          )}
          <div>
            <dt>Status</dt>
            <dd>{STATUS_LABEL[book.status]}</dd>
          </div>
        </dl>
        <h4>About the book</h4>
        <p>{book.about}</p>
        <h4>About the author</h4>
        <p>{book.aboutAuthor}</p>
        {(Boolean(book.note) || marks.length > 0 || Boolean(book.pick)) && (
          <>
            <h4>My notes</h4>
            {book.note && <p>{book.note}</p>}
            {marks.length > 0 && <p className="k-muted">{marks.join(' · ')}</p>}
            {book.pick && (
              <p className="k-muted">
                One I’d hand to a stranger{book.pick.why ? `: ${book.pick.why}` : '.'}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}

const SORTS: readonly { key: LibrarySort; label: string }[] = [
  { key: 'recent', label: 'Recent' },
  { key: 'title', label: 'Title' },
  { key: 'author', label: 'Author' }
]
const VIEWS: readonly { key: LibraryView; label: string; icon: ReactNode }[] = [
  { key: 'grid', label: 'Grid', icon: <GridIcon /> },
  { key: 'list', label: 'List', icon: <ListIcon /> },
  { key: 'collections', label: 'Collections', icon: <LibraryIcon /> }
]

/** Library sort and view options. */
export function LibraryOptions() {
  const { state, dispatch } = useKindle()
  const { sort, view } = state.library
  return (
    <div className="k-menu k-menu-right" role="dialog" aria-label="Sort and view">
      <p className="k-menu-label">Sort by</p>
      {SORTS.map((s) => (
        <button
          key={s.key}
          type="button"
          aria-pressed={sort === s.key}
          onClick={() =>
            dispatch({
              type: 'library',
              patch: { sort: s.key, view: view === 'collections' ? 'grid' : view }
            })
          }
        >
          {s.label}
        </button>
      ))}
      <p className="k-menu-label">View</p>
      <div className="k-view-row">
        {VIEWS.map((v) => (
          <button
            key={v.key}
            type="button"
            aria-pressed={view === v.key}
            onClick={() => dispatch({ type: 'library', patch: { view: v.key } })}
          >
            {v.icon}
            <span>{v.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

const THEMES: readonly { name: string; patch: Partial<Settings> }[] = [
  { name: 'Standard', patch: { size: 3, margins: 'normal', spacing: 'normal', font: 'serif' } },
  { name: 'Compact', patch: { size: 2, margins: 'narrow', spacing: 'small', font: 'serif' } },
  { name: 'Large', patch: { size: 5, margins: 'normal', spacing: 'large', font: 'serif' } }
]
const PROGRESS: readonly { key: ProgressMode; label: string }[] = [
  { key: 'page', label: 'Page in book' },
  { key: 'chapter', label: 'Time left in chapter' },
  { key: 'book', label: 'Time left in book' },
  { key: 'location', label: 'Location in book' },
  { key: 'none', label: 'None' }
]
type AaTab = 'themes' | 'font' | 'layout' | 'more'

/** The Aa display settings: Themes, Font, Layout, More. */
export function AaSheet() {
  const { state, dispatch } = useKindle()
  const s = state.settings
  const set = (patch: Partial<Settings>) => dispatch({ type: 'settings', patch })
  const [tab, setTab] = useState<AaTab>('themes')
  const tabs: readonly [AaTab, string][] = [
    ['themes', 'Themes'],
    ['font', 'Font'],
    ['layout', 'Layout'],
    ['more', 'More']
  ]
  return (
    <div className="k-sheet k-sheet-bottom" role="dialog" aria-label="Display settings">
      <div className="k-aa-tabs" role="tablist">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'themes' && (
        <div className="k-aa-themes">
          {THEMES.map((t) => {
            const on = Object.entries(t.patch).every(([k, v]) => s[k as keyof Settings] === v)
            return (
              <button key={t.name} type="button" aria-pressed={on} onClick={() => set(t.patch)}>
                <span className="k-aa-sample" data-theme={t.name}>
                  Aa
                </span>
                {t.name}
              </button>
            )
          })}
        </div>
      )}
      {tab === 'font' && (
        <div className="k-aa-font">
          <div className="k-aa-fonts">
            <button
              type="button"
              aria-pressed={s.font === 'serif'}
              onClick={() => set({ font: 'serif' })}
              className="k-font-serif"
            >
              Serif
            </button>
            <button
              type="button"
              aria-pressed={s.font === 'sans'}
              onClick={() => set({ font: 'sans' })}
              className="k-font-sans"
            >
              Sans
            </button>
          </div>
          <div className="k-aa-size">
            <button
              type="button"
              className="k-tool"
              aria-label="Smaller text"
              disabled={s.size <= 1}
              onClick={() => set({ size: s.size - 1 })}
            >
              <span className="k-aa-small">Aa</span>
            </button>
            <span className="k-aa-dots" aria-label={`Size ${s.size} of 7`}>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`Size ${n}`}
                  aria-pressed={s.size === n}
                  onClick={() => set({ size: n })}
                />
              ))}
            </span>
            <button
              type="button"
              className="k-tool"
              aria-label="Larger text"
              disabled={s.size >= 7}
              onClick={() => set({ size: s.size + 1 })}
            >
              <span className="k-aa-large">Aa</span>
            </button>
          </div>
        </div>
      )}
      {tab === 'layout' && (
        <div className="k-aa-layout">
          <p className="k-menu-label">Margins</p>
          <div className="k-seg">
            {(['narrow', 'normal', 'wide'] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={s.margins === m}
                onClick={() => set({ margins: m })}
              >
                {m[0]?.toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
          <p className="k-menu-label">Spacing</p>
          <div className="k-seg">
            {(['small', 'normal', 'large'] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={s.spacing === m}
                onClick={() => set({ spacing: m })}
              >
                {m[0]?.toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
          <p className="k-menu-label">Alignment</p>
          <div className="k-seg">
            <button type="button" aria-pressed={!s.justify} onClick={() => set({ justify: false })}>
              Left
            </button>
            <button type="button" aria-pressed={s.justify} onClick={() => set({ justify: true })}>
              Justified
            </button>
          </div>
        </div>
      )}
      {tab === 'more' && (
        <div className="k-aa-more">
          <p className="k-menu-label">Reading progress</p>
          {PROGRESS.map((p) => (
            <button
              key={p.key}
              type="button"
              className="k-radio"
              aria-pressed={s.progressMode === p.key}
              onClick={() => set({ progressMode: p.key })}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
