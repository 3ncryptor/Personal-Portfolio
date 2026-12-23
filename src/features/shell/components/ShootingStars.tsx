'use client'

import { useEffect, useRef } from 'react'

/** Wait between shooting stars, so they stay a small surprise rather than weather. */
const MIN_GAP_MS = 6000
const MAX_GAP_MS = 14000
const FIRST_MS = 2500
/** One crossing: quick, like the real thing. */
const MIN_FLIGHT_MS = 700
const MAX_FLIGHT_MS = 1100

const between = (a: number, b: number) => a + Math.random() * (b - a)

/**
 * Now and then a shooting star crosses the night sky: a thin streak with a bright head, launched
 * with the Web Animations API (transform and opacity only, off the main thread). One at a time;
 * none while the tab is hidden or with reduced motion.
 */
export function ShootingStars() {
  const layer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = layer.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer = 0

    const launch = () => {
      timer = window.setTimeout(launch, between(MIN_GAP_MS, MAX_GAP_MS))
      if (document.hidden) return
      const { width, height } = el.getBoundingClientRect()
      const star = document.createElement('span')
      star.className = 'shooting-star'
      // start in the upper part of the sky and fall down-left at a shallow angle
      const x = between(width * 0.35, width * 0.95)
      const y = between(height * 0.02, height * 0.35)
      const angle = between(18, 32)
      const distance = between(width * 0.22, width * 0.38)
      const rad = (angle * Math.PI) / 180
      const dx = -Math.cos(rad) * distance
      const dy = Math.sin(rad) * distance
      star.style.left = `${x}px`
      star.style.top = `${y}px`
      el.appendChild(star)
      const flight = star.animate(
        [
          { transform: `translate(0px, 0px) rotate(${-angle}deg) scaleX(0.3)`, opacity: 0 },
          { opacity: 1, offset: 0.15 },
          { opacity: 1, offset: 0.7 },
          {
            transform: `translate(${dx}px, ${dy}px) rotate(${-angle}deg) scaleX(1)`,
            opacity: 0
          }
        ],
        { duration: between(MIN_FLIGHT_MS, MAX_FLIGHT_MS), easing: 'cubic-bezier(0.3, 0, 0.6, 1)' }
      )
      flight.onfinish = () => star.remove()
    }

    timer = window.setTimeout(launch, FIRST_MS)
    return () => {
      window.clearTimeout(timer)
      el.replaceChildren()
    }
  }, [])

  return <div ref={layer} className="shooting-stars" aria-hidden="true" />
}
