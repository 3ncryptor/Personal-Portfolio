'use client'

import { useEffect, useRef, useState } from 'react'

/** The tools strip (S1.1): a slow linear marquee that pauses on hover and when off-screen. */
export function ToolsMarquee({ tools }: { readonly tools: readonly string[] }) {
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
          <li key={`${t}-${i}`} aria-hidden={i >= tools.length}>
            {t}
          </li>
        ))}
      </ul>
    </div>
  )
}
