'use client'

import { useEffect, useRef } from 'react'

const STAR_COUNT = 220
const SEED = 7
/** How close the pointer must be (px) for a star to notice it. */
const REACH = 90

interface Star {
  x: number
  y: number
  r: number
  a: number
}

/**
 * Night sky: a fixed, seeded field of stars. No animation loop; stars near the pointer brighten
 * and swell a little, redrawn at most once a frame while the pointer moves over the sky.
 */
export function Stars() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let stars: Star[] = []
    let pointer: { x: number; y: number } | null = null
    let frame = 0

    const place = () => {
      const dpr = window.devicePixelRatio || 1
      canvas.width = canvas.clientWidth * dpr
      canvas.height = canvas.clientHeight * dpr
      let s = SEED
      const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
      stars = Array.from({ length: STAR_COUNT }, () => ({
        a: 0,
        x: rand() * canvas.width,
        y: rand() * canvas.height * 0.8,
        r: 0
      })).map((star) => ({ ...star, a: 0.3 + rand() * 0.7, r: (rand() * 1.2 + 0.3) * dpr }))
    }

    const draw = () => {
      frame = 0
      const dpr = window.devicePixelRatio || 1
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#fff'
      for (const star of stars) {
        let near = 0
        if (pointer) {
          const d = Math.hypot(star.x - pointer.x * dpr, star.y - pointer.y * dpr) / dpr
          near = Math.max(0, 1 - d / REACH)
        }
        ctx.globalAlpha = Math.min(1, star.a + near * 0.6)
        ctx.shadowBlur = near > 0 ? near * 10 * dpr : 0
        ctx.shadowColor = '#fff'
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.r * (1 + near * 1.4), 0, 7)
        ctx.fill()
      }
      ctx.shadowBlur = 0
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const box = canvas.getBoundingClientRect()
      const inside = e.clientY >= box.top && e.clientY <= box.bottom
      const next = inside ? { x: e.clientX - box.left, y: e.clientY - box.top } : null
      if (!next && !pointer) return
      pointer = next
      schedule()
    }
    const onResize = () => {
      place()
      schedule()
    }

    place()
    draw()
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" />
}
