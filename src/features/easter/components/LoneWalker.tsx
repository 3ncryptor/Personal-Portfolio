'use client'

import { useEffect, useRef, useState } from 'react'

import { planWalk, type Pose, type Step } from '../walk'
import { WalkerFigure } from './WalkerFigure'

/** He is around most of the time: in soon after the page opens, back after a short break. */
const FIRST_WALK_MS = 4000
const NEXT_WALK_MIN_MS = 10_000
const NEXT_WALK_SPREAD_MS = 15_000
/** His size: a little smaller on phones. Height is twice the width. */
const DESKTOP_WIDTH = 60
const PHONE_WIDTH = 48
const PHONE_BREAKPOINT = 640
/** Walking pace, in figure widths per second, so the stride matches at any size. */
const PACE_PER_WIDTH = 1
const HOP_MS = 480
const HOP_HEIGHT = 22
/** The soles sit this far above the bottom of the drawing (4 of its 200 units). */
const SOLE_OFFSET = 0.02
/** How close the pointer has to come before he stops and raises his kulhad. */
const NOTICE_RADIUS = 90
const CHEERS_MS = 1500
const CHEERS_COOLDOWN_MS = 8000

/**
 * The lone walker keeps the page company: earbuds in, a kulhad of chai in hand, he walks along
 * the bottom of the screen, jumps up onto the dock, sometimes sits on its end with his legs
 * swinging over the edge for a few sips, and jumps down the far side. If your pointer comes close
 * he stops and raises his kulhad at you. A short break, and he is back. Never with reduced motion,
 * never in a hidden tab, and he ignores clicks.
 * Positions are written straight to the element once a frame; React only mounts and unmounts him.
 */
export function LoneWalker() {
  const ref = useRef<HTMLDivElement>(null)
  const [walking, setWalking] = useState(false)
  const [width, setWidth] = useState(DESKTOP_WIDTH)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer = 0
    const schedule = (ms: number) => {
      timer = window.setTimeout(() => {
        if (document.hidden) schedule(10_000)
        else {
          setWidth(window.innerWidth < PHONE_BREAKPOINT ? PHONE_WIDTH : DESKTOP_WIDTH)
          setWalking(true)
        }
      }, ms)
    }
    schedule(FIRST_WALK_MS)
    const onDone = () => schedule(NEXT_WALK_MIN_MS + Math.random() * NEXT_WALK_SPREAD_MS)
    window.addEventListener('walker:done', onDone)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('walker:done', onDone)
    }
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!walking || !el) return
    const dock = document.querySelector('.dock')?.getBoundingClientRect() ?? null
    const steps: Step[] = planWalk({
      viewport: window.innerWidth,
      figure: width,
      // standing on the dock: feet on its top edge
      dock:
        dock && dock.width > 0
          ? {
              left: dock.left,
              right: dock.right,
              lift: window.innerHeight - dock.top - 4 - width * 2 * SOLE_OFFSET
            }
          : null,
      random: Math.random
    })

    let x = -width
    let lift = 0
    let pointer: { x: number; y: number } | null = null
    let lastCheers = -Infinity
    let frame = 0
    let step = 0
    let stepStart = performance.now()
    let from = { x, lift }
    let last = performance.now()

    const setPose = (pose: Pose) => {
      if (el.dataset.pose !== pose) el.dataset.pose = pose
    }
    const place = () => {
      el.style.transform = `translate(${x}px, ${-lift}px)`
    }
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') pointer = { x: e.clientX, y: e.clientY }
    }
    const near = () => {
      if (!pointer) return false
      const cx = x + width / 2
      const cy = window.innerHeight - 4 - lift - width
      return Math.hypot(pointer.x - cx, pointer.y - cy) < NOTICE_RADIUS
    }

    const tick = (now: number) => {
      const current = steps[step]
      if (!current) {
        window.dispatchEvent(new Event('walker:done'))
        setWalking(false)
        return
      }
      const elapsed = now - stepStart
      let done = false

      if (current.kind === 'walk') {
        if (near() && now - lastCheers > CHEERS_COOLDOWN_MS) {
          lastCheers = now
          steps.splice(step, 0, { kind: 'pause', pose: 'cheers', ms: CHEERS_MS })
          stepStart = now
          last = now
          frame = requestAnimationFrame(tick)
          return
        }
        setPose('walk')
        const dir = Math.sign(current.to - x) || 1
        x += dir * width * PACE_PER_WIDTH * Math.min(0.05, (now - last) / 1000)
        if ((dir > 0 && x >= current.to) || (dir < 0 && x <= current.to)) {
          x = current.to
          done = true
        }
      } else if (current.kind === 'hop') {
        setPose('jump')
        const t = Math.min(1, elapsed / HOP_MS)
        x = from.x + (current.to - from.x) * t
        lift = from.lift + (current.lift - from.lift) * t + Math.sin(Math.PI * t) * HOP_HEIGHT
        done = t >= 1
      } else {
        setPose(current.pose)
        done = elapsed >= current.ms
      }

      last = now
      place()
      if (done) {
        step += 1
        stepStart = now
        from = { x, lift }
      }
      frame = requestAnimationFrame(tick)
    }

    place()
    window.addEventListener('pointermove', onPointer, { passive: true })
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [walking, width])

  if (!walking) return null
  return (
    <div ref={ref} className="walker" data-pose="walk" aria-hidden="true">
      <WalkerFigure width={width} />
    </div>
  )
}
