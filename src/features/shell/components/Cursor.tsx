'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { chaiIsCold } from '@/features/easter/session'

import { CURSOR_CHANGE_EVENT, systemCursorChosen } from '../cursor'
import { moonPhase } from '../moon'
import { readSticker, type Sticker, stickerKey } from '../sticker'
import { CursorSticker } from './CursorSticker'

const DEFAULT_LABEL = 'You'
const COLD_CHAI_LABEL = "Chai's gone cold. You've been here a while."
const TEXT_INPUTS = 'input, textarea, select, [contenteditable="true"]'

interface CursorState {
  label: string
  action: boolean
  text: boolean
  sticker: Sticker | null
  /** The kulhad has stopped steaming: the visit has lasted a while (easter/session.ts). */
  cold?: boolean
}

const NONE = { action: false, text: false, sticker: null } as const

/** "7:42 pm" in a time zone, for the clock sticker's label. */
function timeIn(timeZone: string, at: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone
  })
    .format(at)
    .toLowerCase()
}

function labelFor(target: Element | null): CursorState {
  // events can target the document or window (not elements): no label there
  if (!(target instanceof Element)) return { label: DEFAULT_LABEL, ...NONE }
  if (target.closest(TEXT_INPUTS)) return { label: '', ...NONE, text: true }
  const labelled = target.closest<HTMLElement>('[data-cursor]')
  if (labelled?.dataset.cursor) {
    const sticker = readSticker(labelled)
    // something to look at (a phrase with a sticker) is not an action, unless it is also a link
    const action = !sticker || labelled.matches('a, button')
    if (sticker?.kind === 'icon' && sticker.name === 'chai' && chaiIsCold())
      return { label: COLD_CHAI_LABEL, action, text: false, sticker, cold: true }
    return { label: labelled.dataset.cursor, action, text: false, sticker }
  }
  return { label: DEFAULT_LABEL, ...NONE }
}

/**
 * The pointer (buildPlan §8.6, D41): a multiplayer-style arrow in the accent colour with a name tag
 * that reads "You" and turns into the label of whatever is under it ("DevStack · CLI", "Copy email").
 * Some things also hand it a sticker (sticker.ts): a steaming kulhad, a logo, a live clock, a
 * tool's mark. Rule: links say where they go, actions say what they do, and a sticker appears only
 * where there is something real to show.
 * The arrow sits exactly on the pointer (no lag). The tag's width follows its text, new labels
 * settle in with a short blur, and the tag presses in on click. Fine pointers only; hidden while
 * typing or using the keyboard; "Use system cursor" turns it off.
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null)
  const measure = useRef<HTMLSpanElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [state, setState] = useState<CursorState>({ label: DEFAULT_LABEL, ...NONE })
  // set only once a clock sticker shows, never during prerender
  const [now, setNow] = useState<Date | null>(null)
  const [width, setWidth] = useState<number | null>(null)
  const [pressed, setPressed] = useState(false)

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)')
    const forced = window.matchMedia('(forced-colors: active)')
    const update = () => setEnabled(fine.matches && !forced.matches && !systemCursorChosen())
    update()
    fine.addEventListener('change', update)
    window.addEventListener(CURSOR_CHANGE_EVENT, update)
    return () => {
      fine.removeEventListener('change', update)
      window.removeEventListener(CURSOR_CHANGE_EVENT, update)
    }
  }, [])

  useEffect(() => {
    const html = document.documentElement
    if (!enabled) {
      html.removeAttribute('data-custom-cursor')
      return
    }
    html.setAttribute('data-custom-cursor', '')
    let last = ''
    // labels are re-read on every move (cheap, and only applied when they change), so elements
    // whose label changes while the pointer is inside them, like the post rail, stay in sync
    const update = (target: EventTarget | null) => {
      const next = labelFor(target as Element | null)
      const key = `${next.label}|${String(next.action)}|${String(next.text)}|${stickerKey(next.sticker)}`
      if (key === last) return
      last = key
      setState(next)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (root.current)
        root.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
      setVisible(true)
      update(e.target)
    }
    const onOver = (e: PointerEvent) => update(e.target)
    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Tab' && setVisible(false)
    const onLeave = () => setVisible(false)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    window.addEventListener('keydown', onKey)
    html.addEventListener('pointerleave', onLeave)
    return () => {
      html.removeAttribute('data-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('keydown', onKey)
      html.removeEventListener('pointerleave', onLeave)
    }
  }, [enabled])

  // live stickers (a clock, the moon) keep their label current while they are shown
  const live = state.sticker?.kind === 'clock' || state.sticker?.kind === 'moon'
  useEffect(() => {
    if (!live) return
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [live])
  let label = state.label
  if (now && state.sticker?.kind === 'clock')
    label = `${timeIn(state.sticker.timeZone, now)} in ${state.label}`
  if (now && state.sticker?.kind === 'moon') {
    const moon = moonPhase(now)
    label = `${moon.name} · ${Math.round(moon.lit * 100)}% lit`
  }

  // the tag's width follows its text, so a label change is a smooth stretch instead of a jump
  useLayoutEffect(() => {
    if (measure.current) setWidth(measure.current.offsetWidth)
  }, [label, enabled])

  if (!enabled) return null
  return (
    <div
      ref={root}
      className="cursor"
      aria-hidden="true"
      data-visible={visible && !state.text}
      data-action={state.action}
      data-pressed={pressed}
    >
      <svg className="cursor-arrow" width="22" height="22" viewBox="0 0 18 18">
        <path d="M2 1.5 16 7.6c.7.3.6 1.2-.1 1.4l-5.6 1.5-2.2 5.2c-.3.7-1.2.6-1.4-.1L1.1 2.4c-.2-.6.3-1.1.9-.9Z" />
      </svg>
      {state.sticker && (
        <span
          key={stickerKey(state.sticker)}
          className="cursor-sticker"
          data-kind={state.sticker.kind}
          data-cold={state.cold ? '' : undefined}
        >
          <CursorSticker sticker={state.sticker} now={now} />
        </span>
      )}
      <span className="cursor-tag" style={width === null ? undefined : { width }}>
        <span key={state.label} className="cursor-text">
          {label}
        </span>
      </span>
      <span ref={measure} className="cursor-tag cursor-measure">
        {label}
      </span>
    </div>
  )
}
