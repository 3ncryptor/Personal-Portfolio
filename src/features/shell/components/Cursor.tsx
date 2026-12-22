'use client'

import { useEffect, useRef, useState } from 'react'

import { CURSOR_CHANGE_EVENT, systemCursorChosen } from '../cursor'

type Variant = 'dot' | 'ring' | 'pill' | 'hidden'
const STIFFNESS = 0.22
const TEXT_INPUTS = 'input, textarea, select, [contenteditable="true"]'

function variantFor(target: Element | null): { variant: Variant; label: string } {
  const labelled = target?.closest<HTMLElement>('[data-cursor]')
  if (labelled?.dataset.cursor) return { variant: 'pill', label: labelled.dataset.cursor }
  if (target?.closest(TEXT_INPUTS)) return { variant: 'hidden', label: '' }
  if (target?.closest('a, button, [role="button"], summary, label'))
    return { variant: 'ring', label: '' }
  return { variant: 'dot', label: '' }
}

/**
 * Labelled cursor (buildPlan §8.6): fine pointers only, one delegated listener, transform-only,
 * spring follow (snaps under reduced motion). Hidden while typing or using the keyboard.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [state, setState] = useState<{ variant: Variant; label: string }>({
    variant: 'dot',
    label: ''
  })
  const [visible, setVisible] = useState(false)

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
    const root = document.documentElement
    if (!enabled) {
      root.removeAttribute('data-custom-cursor')
      return
    }
    root.setAttribute('data-custom-cursor', '')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const target = { x: -100, y: -100 }
    const pos = { x: -100, y: -100 }
    let frame = 0

    const loop = () => {
      pos.x += (target.x - pos.x) * (reduce ? 1 : STIFFNESS)
      pos.y += (target.y - pos.y) * (reduce ? 1 : STIFFNESS)
      if (ref.current) ref.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      frame =
        Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.1
          ? requestAnimationFrame(loop)
          : 0
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      target.x = e.clientX
      target.y = e.clientY
      setVisible(true)
      if (!frame) frame = requestAnimationFrame(loop)
    }
    const onOver = (e: PointerEvent) => setState(variantFor(e.target as Element))
    const onKey = (e: KeyboardEvent) => e.key === 'Tab' && setVisible(false)
    const onLeave = () => setVisible(false)

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver, { passive: true })
    window.addEventListener('keydown', onKey)
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      root.removeAttribute('data-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      window.removeEventListener('keydown', onKey)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div
      ref={ref}
      className="cursor"
      aria-hidden="true"
      data-variant={state.variant}
      data-visible={visible}
    >
      <span className="cursor-body">{state.label}</span>
    </div>
  )
}
