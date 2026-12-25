'use client'

import { useEffect, useRef, useState } from 'react'

import { INTRO_SEEN_KEY } from '../intro-script'
import type { Pose } from '../walk'
import { WalkerFigure } from './WalkerFigure'

const FIGURE_WIDTH = 84
/** He walks in this far; with the 0.7 s stride in walker.css he stops mid-step, feet together. */
const WALK_DISTANCE = 138
const WALK_MS = 1225
/** Raises his kulhad, holds it a moment. */
const CHEERS_MS = 650
/** However slow the network, the page is shown by then. */
const MAX_WAIT_MS = 2600
const LEAVE_MS = 650
const REDUCED_HOLD_MS = 500

type Phase = 'playing' | 'leaving' | 'done'

/** Resolves when fonts are in and the page has loaded, or at the cap, whichever is first. */
function pageReady(): Promise<void> {
  const loaded = new Promise<void>((resolve) => {
    if (document.readyState === 'complete') resolve()
    else window.addEventListener('load', () => resolve(), { once: true })
  })
  const capped = new Promise<void>((resolve) => window.setTimeout(resolve, MAX_WAIT_MS))
  return Promise.race([Promise.all([loaded, document.fonts.ready]).then(() => undefined), capped])
}

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

/**
 * The first thing on a first visit: the lone walker strolls in with his kulhad, stops, raises it
 * to you, and the page lifts into view behind him. Once per visit (see intro-script.ts), over in
 * about two seconds, and any click, key or scroll skips it. Reduced motion gets him standing
 * still and a fade. Without JavaScript the overlay never shows (it needs `html.js`).
 */
export function IntroWalk() {
  const [phase, setPhase] = useState<Phase>('playing')
  const [pose, setPose] = useState<Pose>('walk')
  const walker = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (document.documentElement.hasAttribute('data-intro-seen')) {
      setPhase('done')
      return
    }
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1')
    } catch {
      // storage blocked: it simply plays again next time
    }
    let cancelled = false
    const leave = () => {
      if (cancelled) return
      cancelled = true
      setPhase('leaving')
      window.setTimeout(() => setPhase('done'), LEAVE_MS)
    }
    const skipEvents = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const
    skipEvents.forEach((type) =>
      window.addEventListener(type, leave, { once: true, passive: true })
    )

    const ready = pageReady()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const run = async () => {
      if (reduced) {
        setPose('stand')
        await Promise.all([ready, wait(REDUCED_HOLD_MS)])
        leave()
        return
      }
      walker.current?.animate(
        [
          { transform: `translateX(${-WALK_DISTANCE}px)`, opacity: 0 },
          { opacity: 1, offset: 0.3 },
          { transform: 'translateX(0)', opacity: 1 }
        ],
        { duration: WALK_MS, fill: 'forwards' }
      )
      await wait(WALK_MS)
      if (cancelled) return
      setPose('cheers')
      await Promise.all([ready, wait(CHEERS_MS)])
      leave()
    }
    void run()

    return () => {
      cancelled = true
      skipEvents.forEach((type) => window.removeEventListener(type, leave))
    }
  }, [])

  if (phase === 'done') return null
  return (
    <div className="opening" data-phase={phase} aria-hidden="true">
      <div className="opening-stage">
        <div className="opening-ground" />
        <div ref={walker} className="opening-walker" data-pose={pose}>
          <WalkerFigure width={FIGURE_WIDTH} />
        </div>
      </div>
    </div>
  )
}
