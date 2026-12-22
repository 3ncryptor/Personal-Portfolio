'use client'

import { useEffect, useRef } from 'react'

const STAR_COUNT = 220
const SEED = 7

/** Night sky: a fixed, seeded field of stars (no animation loop; buildPlan §7.3 limits loops). */
export function Stars() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const draw = () => {
      const dpr = window.devicePixelRatio || 1
      canvas.width = canvas.clientWidth * dpr
      canvas.height = canvas.clientHeight * dpr
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      let s = SEED
      const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
      ctx.fillStyle = '#fff'
      for (let i = 0; i < STAR_COUNT; i++) {
        ctx.globalAlpha = 0.3 + rand() * 0.7
        ctx.beginPath()
        ctx.arc(
          rand() * canvas.width,
          rand() * canvas.height * 0.8,
          (rand() * 1.2 + 0.3) * dpr,
          0,
          7
        )
        ctx.fill()
      }
    }
    draw()
    window.addEventListener('resize', draw)
    return () => window.removeEventListener('resize', draw)
  }, [])

  return <canvas ref={ref} aria-hidden="true" />
}
