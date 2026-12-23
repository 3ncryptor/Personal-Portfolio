'use client'

import { useEffect, useRef, useState } from 'react'

import type { ToolMark } from '../tool-marks'

/**
 * The tools strip (S1.1): a slow linear marquee that pauses on hover and when off-screen. Over a
 * tool, it lifts and the cursor shows the tool's logo and how many of the projects use it.
 */
export function ToolsMarquee({ tools }: { readonly tools: readonly ToolMark[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className="tools" data-running={visible} aria-label="Tools I use">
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
