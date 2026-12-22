'use client'

import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'

import { current } from '../../kindle/state'
import { useKindle } from './context'
import {
  AirplaneIcon,
  BatteryIcon,
  ChevronDown,
  HomeIcon,
  LibraryIcon,
  MoreIcon,
  SearchIcon,
  WifiIcon
} from './icons'

const CLOCK_MS = 20_000
/** A plausible, fixed charge: the site has no battery to read. */
export const BATTERY = 82

const clock = () =>
  new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date())

/** The visitor's local time, as the device shows its own. */
export function useClock(): string {
  const [time, setTime] = useState('')
  useEffect(() => {
    setTime(clock())
    const t = window.setInterval(() => setTime(clock()), CLOCK_MS)
    return () => window.clearInterval(t)
  }, [])
  return time
}

export function StatusBar() {
  const { state, deviceName } = useKindle()
  const time = useClock()
  return (
    <div className="k-status" aria-hidden="true">
      <span className="k-status-name">{deviceName}</span>
      <span className="k-status-time">{time}</span>
      <span className="k-status-right">
        {state.settings.airplane ? <AirplaneIcon /> : <WifiIcon />}
        <BatteryIcon level={BATTERY} />
      </span>
    </div>
  )
}

/** Home and Library header: search, quick settings, menu. */
export function TopBar() {
  const { state, dispatch } = useKindle()
  const screen = current(state)
  const initial = screen.kind === 'search' ? screen.query : ''
  const [query, setQuery] = useState(initial)

  const search = (e: FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    if (screen.kind === 'search')
      dispatch({ type: 'replace', screen: { kind: 'search', query: q, page: 0 } })
    else dispatch({ type: 'go', screen: { kind: 'search', query: q, page: 0 } })
  }

  return (
    <div className="k-topbar">
      {state.stack.length > 1 && (
        <button
          type="button"
          className="k-tool"
          aria-label="Back"
          onClick={() => dispatch({ type: 'back' })}
        >
          <span className="k-back-arrow" aria-hidden="true">
            ‹
          </span>
        </button>
      )}
      <form className="k-search" role="search" onSubmit={search}>
        <SearchIcon />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your library"
          aria-label="Search your library"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
        />
      </form>
      <button
        type="button"
        className="k-tool"
        aria-label="Quick settings"
        aria-expanded={state.sheet?.kind === 'quick'}
        onClick={() => dispatch({ type: 'sheet', sheet: { kind: 'quick' } })}
      >
        <ChevronDown />
      </button>
      <button
        type="button"
        className="k-tool"
        aria-label="Menu"
        aria-expanded={state.sheet?.kind === 'menu'}
        onClick={() => dispatch({ type: 'sheet', sheet: { kind: 'menu' } })}
      >
        <MoreIcon />
      </button>
    </div>
  )
}

export function BottomNav() {
  const { state, dispatch } = useKindle()
  const kind = state.stack[0]?.kind
  return (
    <nav className="k-nav" aria-label="Kindle">
      <button
        type="button"
        aria-current={kind === 'home' ? 'page' : undefined}
        onClick={() => dispatch({ type: 'tab', screen: { kind: 'home' } })}
      >
        <HomeIcon />
        <span>Home</span>
      </button>
      <button
        type="button"
        aria-current={kind === 'library' ? 'page' : undefined}
        onClick={() => dispatch({ type: 'tab', screen: { kind: 'library' } })}
      >
        <LibraryIcon />
        <span>Library</span>
      </button>
    </nav>
  )
}

/** A screen header with a back arrow (collections, search, settings). */
export function ScreenHeader({
  title,
  aside
}: {
  readonly title: string
  readonly aside?: string
}) {
  const { dispatch } = useKindle()
  return (
    <header className="k-screen-head">
      <button
        type="button"
        className="k-tool"
        aria-label="Back"
        onClick={() => dispatch({ type: 'back' })}
      >
        <span className="k-back-arrow" aria-hidden="true">
          ‹
        </span>
      </button>
      <h2 className="k-h">{title}</h2>
      {aside && <span className="k-head-aside">{aside}</span>}
    </header>
  )
}
