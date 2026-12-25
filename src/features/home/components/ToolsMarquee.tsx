'use client'

import { useEffect, useRef, useState } from 'react'

import { dropTools } from '@/features/easter/gravity'
import { GRAVITY_EVENT } from '@/features/easter/keys'

import type { ToolMark } from '../tool-marks'

/**
 * The tools strip (S1.1): a slow linear marquee that pauses on hover and when off-screen. Over a
 * tool, it lifts and the cursor shows the tool's logo and name. Press `g` and it lets go (gravity.ts).
 */
export function ToolsMarquee({ tools }: { readonly tools: readonly ToolMark[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  const [falling, setFalling] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el || !visible || falling) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const onGravity = () => {
      setFalling(true)
      const items = [...el.querySelectorAll<HTMLElement>('li')]
      void dropTools(el, items).then(() => setFalling(false))
    }
    window.addEventListener(GRAVITY_EVENT, onGravity)
    return () => window.removeEventListener(GRAVITY_EVENT, onGravity)
  }, [visible, falling])

  return (
    <div
      ref={ref}
      className="tools"
      data-running={visible && !falling}
      data-falling={falling || undefined}
      aria-label="Tools I use"
    >
      <ul className="tools-track">
        {[...tools, ...tools].map((t, i) => (
          <li
            key={`${t.name}-${i}`}
            aria-hidden={i >= tools.length}
            data-cursor={t.label}
            data-cursor-glyph={t.path}
            data-cursor-glyph-color={t.color}
          >
            {t.name}
          </li>
        ))}
      </ul>
    </div>
  )
}
