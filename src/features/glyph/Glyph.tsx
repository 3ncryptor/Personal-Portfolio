'use client'

import { useEffect, useRef, useState } from 'react'

const BLOCKS = '░▒▓'
const FRAME_MS = 400
const LINE_MS = 1100

function scramble(length: number): string {
  return Array.from({ length }, () => BLOCKS[Math.floor(Math.random() * BLOCKS.length)]).join('')
}

interface GlyphProps {
  readonly id: string
  readonly length: number
  readonly lines: readonly string[]
}

/**
 * A secret, not revealed yet (buildPlan §9.7). The real text never reaches the browser: this only
 * knows its length and the chat lines. Scrambles slowly while visible, stays still under reduced
 * motion, and plays its lines in a small bubble when pressed.
 */
export function Glyph({ id, length, lines }: GlyphProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const [text, setText] = useState(() => '░'.repeat(length))
  const [bubble, setBubble] = useState<string | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer: number | undefined
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer)
      if (entry?.isIntersecting)
        timer = window.setInterval(() => setText(scramble(length)), FRAME_MS)
    })
    observer.observe(el)
    return () => {
      observer.disconnect()
      window.clearInterval(timer)
    }
  }, [length])

  function play() {
    if (lines.length === 0) return
    lines.forEach((line, i) => window.setTimeout(() => setBubble(line), i * LINE_MS))
    window.setTimeout(() => setBubble(null), lines.length * LINE_MS + 600)
  }

  return (
    <button
      ref={ref}
      type="button"
      className="glyph pressable"
      data-cursor="Psst"
      data-glyph={id}
      aria-label="A secret, not revealed yet"
      onClick={play}
    >
      <span aria-hidden="true">{text}</span>
      <span className="glyph-bubble" role="status" data-on={bubble !== null}>
        {bubble}
      </span>
    </button>
  )
}
