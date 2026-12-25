'use client'

import type { ReactNode } from 'react'
import { useEffect, useRef } from 'react'

/** Where on screen the trail's head sits: a little below the middle, where the eye reads. */
const ANCHOR = 0.62
/** How far past an entry's top the head must be before the entry counts as reached. */
const REACH_SLACK = 12

/**
 * The experience timeline grows as you scroll: the rail fills down to a head that carries the
 * year it has reached, and each entry brightens as the head passes it. Writes transforms straight
 * to the elements, at most once a frame, so scrolling never re-renders React. Without JavaScript
 * or with reduced motion, everything is simply shown.
 */
export function Trail({ children }: { readonly children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const lit = useRef<HTMLSpanElement>(null)
  const head = useRef<HTMLSpanElement>(null)
  const tag = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = root.current
    const list = el?.querySelector('ol')
    if (!el || !list) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.setAttribute('data-live', '')

    let frame = 0
    const update = () => {
      frame = 0
      const box = list.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, (window.innerHeight * ANCHOR - box.top) / box.height))
      const y = p * box.height
      if (lit.current) lit.current.style.transform = `scaleY(${p})`
      if (head.current) head.current.style.transform = `translateY(${y}px)`
      // Read the entries every time: a content refresh can swap them for new elements.
      const items = [...list.children] as HTMLElement[]
      let year = items[0]?.dataset.year ?? ''
      for (const li of items) {
        const reached = li.offsetTop <= y + REACH_SLACK
        li.toggleAttribute('data-reached', reached)
        if (reached) year = li.dataset.year ?? year
      }
      if (tag.current && tag.current.textContent !== year) tag.current.textContent = year
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      el.removeAttribute('data-live')
    }
  }, [])

  return (
    <div ref={root} className="trail">
      {children}
      <span ref={lit} className="trail-lit" aria-hidden="true" />
      <span ref={head} className="trail-head" aria-hidden="true">
        <span ref={tag} className="trail-tag" />
      </span>
    </div>
  )
}
