'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { CURSOR_CHANGE_EVENT, systemCursorChosen } from '../cursor'

const DEFAULT_LABEL = 'You'
const TEXT_INPUTS = 'input, textarea, select, [contenteditable="true"]'

function labelFor(target: Element | null): { label: string; action: boolean; text: boolean } {
  // events can target the document or window (not elements): no label there
  if (!(target instanceof Element)) return { label: DEFAULT_LABEL, action: false, text: false }
  if (target?.closest(TEXT_INPUTS)) return { label: '', action: false, text: true }
  const labelled = target?.closest<HTMLElement>('[data-cursor]')
  if (labelled?.dataset.cursor) return { label: labelled.dataset.cursor, action: true, text: false }
  return { label: DEFAULT_LABEL, action: false, text: false }
}

/**
 * The pointer (buildPlan §8.6, D41): a multiplayer-style arrow in the accent colour with a name tag
 * that reads "You" and turns into the label of whatever is under it ("Case study", "Copy email").
 * The arrow sits exactly on the pointer (no lag). The tag's width follows its text, new labels
 * settle in with a short blur, and the tag presses in on click. Fine pointers only; hidden while
 * typing or using the keyboard; "Use system cursor" turns it off.
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null)
  const measure = useRef<HTMLSpanElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [state, setState] = useState({ label: DEFAULT_LABEL, action: false, text: false })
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
      const key = `${next.label}|${String(next.action)}|${String(next.text)}`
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

  // the tag's width follows its text, so a label change is a smooth stretch instead of a jump
  useLayoutEffect(() => {
    if (measure.current) setWidth(measure.current.offsetWidth)
  }, [state.label, enabled])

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
      <span className="cursor-tag" style={width === null ? undefined : { width }}>
        <span key={state.label} className="cursor-text">
          {state.label}
        </span>
      </span>
      <span ref={measure} className="cursor-tag cursor-measure">
        {state.label}
      </span>
    </div>
  )
}
