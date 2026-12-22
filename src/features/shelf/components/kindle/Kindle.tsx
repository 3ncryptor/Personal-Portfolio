'use client'

/*
 * A Kindle Paperwhite–style e-reader as the Shelf (buildPlan §8.0.9.1). Proportions follow the
 * 12th-generation Paperwhite (127.6 × 176.7 mm body, 7-inch 3:4 screen, deeper bottom bezel,
 * power button and USB-C on the bottom edge). Behaviour follows the device's current firmware:
 * lock screen with the book's cover, Home and Library tabs, quick settings, Aa, Go to, page
 * refresh every sixth turn. No Amazon branding: the real device's front carries none either.
 */
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import { useEffect, useMemo, useReducer, useRef } from 'react'

import { clampPage, filterBooks, isReading, pageCount, searchBooks } from '../../kindle/library'
import { current, initialState, kindleReducer, MAX_LIGHT } from '../../kindle/state'
import type { Collection, KindleBook } from '../../kindle/types'
import { KindleContext, type KindleContextValue, useKindle } from './context'
import { HomeScreen } from './HomeScreen'
import {
  CollectionScreen,
  CollectionsScreen,
  LibraryScreen,
  PER_PAGE,
  SearchScreen
} from './LibraryScreen'
import { ReaderScreen } from './ReaderScreen'
import { AaSheet, AboutSheet, BookMenu, LibraryOptions, MenuSheet, QuickSettings } from './Sheets'
import { LockScreen, SettingsScreen } from './SystemScreens'

/** The device sleeps after five idle minutes, as the Kindle does by default. */
const IDLE_MS = 5 * 60 * 1000
/** Pointer tilt either way, and the resting angle that shows the bottom edge: kept small. */
const TILT_DEG = 2
const REST_TILT_X = 7
/** Wheel distance for one page turn, and the pause between turns from one gesture. */
const WHEEL_STEP = 60
const WHEEL_COOLDOWN_MS = 320
const WHEEL_IDLE_MS = 200
/** How dark the lowest frontlight setting gets, and how amber full warmth is. */
const MIN_LIGHT_SHADE = 0.42
const FULL_WARMTH = 0.32
/** Swipe down from the top edge (as a share of screen height) to open quick settings. */
const SWIPE_ZONE = 0.08
const SWIPE_PX = 40

interface KindleProps {
  readonly books: readonly KindleBook[]
  readonly collections: readonly Collection[]
  readonly deviceName: string
}

function Screen() {
  const ctx = useContextScreen()
  switch (ctx) {
    case 'home':
      return <HomeScreen />
    case 'library':
      return <LibraryScreen />
    case 'collections':
      return <CollectionsScreen />
    case 'collection':
      return <CollectionScreen />
    case 'search':
      return <SearchScreen />
    case 'reader':
      return <ReaderScreen />
    case 'settings':
      return <SettingsScreen />
  }
}

function useContextScreen() {
  return current(useKindle().state).kind
}

export function Kindle({ books, collections, deviceName }: KindleProps) {
  const [state, dispatch] = useReducer(kindleReducer, undefined, () => initialState())
  const turnRef = useRef<((by: 1 | -1) => void) | null>(null)
  const device = useRef<HTMLDivElement>(null)
  const tilt = useRef<HTMLDivElement>(null)

  const bySlug = useMemo(() => new Map(books.map((b) => [b.slug, b])), [books])
  const readingNow = books.find(isReading)
  const screen = current(state)
  const { settings, sheet, power } = state

  const ctx: KindleContextValue = {
    state,
    dispatch,
    books,
    bySlug,
    collections,
    deviceName,
    readingNow,
    turnRef
  }

  // Auto-sleep after five idle minutes.
  useEffect(() => {
    if (power !== 'awake') return
    const el = device.current
    let t = window.setTimeout(() => dispatch({ type: 'sleep' }), IDLE_MS)
    const reset = () => {
      window.clearTimeout(t)
      t = window.setTimeout(() => dispatch({ type: 'sleep' }), IDLE_MS)
    }
    el?.addEventListener('pointerdown', reset)
    el?.addEventListener('keydown', reset)
    return () => {
      window.clearTimeout(t)
      el?.removeEventListener('pointerdown', reset)
      el?.removeEventListener('keydown', reset)
    }
  }, [power])

  /** Page turns on paged screens other than the reader (which registers its own). */
  const pagedTurn = (by: 1 | -1) => {
    if (screen.kind === 'library' || screen.kind === 'collections') {
      const total =
        screen.kind === 'collections' || state.library.view === 'collections'
          ? collections.length
          : filterBooks(books, state.library.filter).length
      const per =
        screen.kind === 'collections' ? PER_PAGE.collections : PER_PAGE[state.library.view]
      dispatch({ type: 'library-page', page: clampPage(state.library.page + by, total, per) })
    } else if (screen.kind === 'collection') {
      const n = collections.find((c) => c.id === screen.id)?.books.length ?? 0
      const page = Math.max(0, Math.min(pageCount(n, PER_PAGE.grid) - 1, screen.page + by))
      dispatch({ type: 'replace', screen: { ...screen, page } })
    } else if (screen.kind === 'search') {
      const n = searchBooks(books, screen.query).length
      const page = Math.max(0, Math.min(pageCount(n, PER_PAGE.list) - 1, screen.page + by))
      dispatch({ type: 'replace', screen: { ...screen, page } })
    }
  }

  const turn = (by: 1 | -1) => {
    if (power !== 'awake') return
    if (turnRef.current) turnRef.current(by)
    else pagedTurn(by)
  }

  // While awake, the wheel works the device, not the page: paged screens turn a page per
  // gesture, and scrollable panels scroll inside the device (overscroll stays contained).
  const latest = useRef({ turn, power })
  latest.current = { turn, power }
  useEffect(() => {
    const el = device.current
    if (!el) return
    let acc = 0
    let lastTurn = 0
    let lastEvent = 0
    const onWheel = (e: WheelEvent) => {
      if (latest.current.power !== 'awake') return
      const panel = (e.target as Element).closest('.k-sheet-full, .k-sheet-bottom, .k-settings')
      if (panel && panel.scrollHeight > panel.clientHeight) return
      e.preventDefault()
      const now = performance.now()
      if (now - lastEvent > WHEEL_IDLE_MS) acc = 0
      lastEvent = now
      acc += Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (Math.abs(acc) >= WHEEL_STEP && now - lastTurn > WHEEL_COOLDOWN_MS) {
        latest.current.turn(acc > 0 ? 1 : -1)
        acc = 0
        lastTurn = now
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const typing = (e.target as HTMLElement).closest('input, textarea')
    if (e.key === 'Escape') {
      if (sheet) dispatch({ type: 'sheet', sheet: null })
      else if (power === 'awake') dispatch({ type: 'back' })
      return
    }
    if (typing) return
    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault()
      turn(1)
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault()
      turn(-1)
    } else if (e.key === 'p' || e.key === 'P') {
      dispatch({ type: 'power' })
    }
  }

  const swipeFrom = useRef<number | null>(null)
  const onScreenDown = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    swipeFrom.current =
      power === 'awake' && e.clientY - r.top < r.height * SWIPE_ZONE ? e.clientY : null
  }
  const onScreenUp = (e: PointerEvent<HTMLDivElement>) => {
    if (swipeFrom.current !== null && e.clientY - swipeFrom.current > SWIPE_PX) {
      dispatch({ type: 'sheet', sheet: { kind: 'quick' } })
    }
    swipeFrom.current = null
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !tilt.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    tilt.current.style.setProperty('--tilt-x', `${(REST_TILT_X - y * TILT_DEG).toFixed(2)}deg`)
    tilt.current.style.setProperty('--tilt-y', `${(x * TILT_DEG - 1).toFixed(2)}deg`)
  }

  const light = {
    '--k-shade': ((1 - settings.brightness / MAX_LIGHT) * MIN_LIGHT_SHADE).toFixed(3),
    '--k-warm': ((settings.warmth / MAX_LIGHT) * FULL_WARMTH).toFixed(3)
  } as CSSProperties

  const overlay =
    sheet?.kind === 'quick' ? (
      <QuickSettings />
    ) : sheet?.kind === 'menu' ? (
      <MenuSheet />
    ) : sheet?.kind === 'book-menu' ? (
      <BookMenu slug={sheet.slug} />
    ) : sheet?.kind === 'about' ? (
      <AboutSheet slug={sheet.slug} />
    ) : sheet?.kind === 'library-options' ? (
      <LibraryOptions />
    ) : sheet?.kind === 'aa' ? (
      <AaSheet />
    ) : null
  const scrim = sheet && sheet.kind !== 'toolbar' && sheet.kind !== 'about' && sheet.kind !== 'goto'

  return (
    <KindleContext value={ctx}>
      <div className="kindle-stage" onPointerMove={onPointerMove}>
        <div ref={tilt} className="kindle-tilt">
          <div ref={device} className="kindle" onKeyDown={onKeyDown}>
            <div className="kindle-front">
              <div
                className="kindle-screen"
                role="region"
                aria-label={`${deviceName}: ${power === 'asleep' ? 'asleep' : 'awake'}`}
                aria-roledescription="e-reader"
                data-dark={settings.dark || undefined}
                style={light}
                onPointerDown={onScreenDown}
                onPointerUp={onScreenUp}
              >
                {power === 'asleep' ? (
                  <>
                    <LockScreen />
                    <button
                      type="button"
                      className="k-wake"
                      aria-label="Wake the Kindle"
                      onClick={() => dispatch({ type: 'power' })}
                    />
                  </>
                ) : (
                  <>
                    <Screen />
                    {scrim && (
                      <button
                        type="button"
                        className="k-scrim"
                        aria-label="Close"
                        tabIndex={-1}
                        onClick={() => dispatch({ type: 'sheet', sheet: null })}
                      />
                    )}
                    {overlay}
                  </>
                )}
                <span className="k-warmth" aria-hidden="true" />
                <span className="k-shade" aria-hidden="true" />
                {state.flash > 0 && (
                  <span key={state.flash} className="k-flash" aria-hidden="true" />
                )}
              </div>
            </div>
            {/* The real button is a thin strip on the bottom edge, as on the device; this larger,
                invisible target on the bezel just above it makes it easy to press. */}
            <button
              type="button"
              className="kindle-power-hit"
              tabIndex={-1}
              aria-hidden="true"
              data-cursor="Power"
              onClick={() => dispatch({ type: 'power' })}
            />
            <div className="kindle-edge kindle-edge-bottom">
              <span className="kindle-usb" aria-hidden="true" />
              <button
                type="button"
                className="kindle-power"
                data-cursor="Power"
                aria-label={
                  power === 'asleep' ? 'Power: wake the Kindle' : 'Power: put the Kindle to sleep'
                }
                onClick={() => dispatch({ type: 'power' })}
              />
            </div>
            <div className="kindle-edge kindle-edge-right" aria-hidden="true" />
            <div className="kindle-edge kindle-edge-left" aria-hidden="true" />
          </div>
        </div>
        <p className="kindle-hint" aria-hidden={power === 'awake'}>
          {power === 'asleep'
            ? 'Press the power button on the bottom edge, or tap the screen, to wake it.'
            : 'Tap a book to open it. Swipe down from the top, or use ⌄, for quick settings.'}
        </p>
      </div>
    </KindleContext>
  )
}
