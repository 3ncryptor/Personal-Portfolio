'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import { DESK_HOTSPOTS, type Hotspot, isDeskPhase, WALK_HOTSPOTS } from '../scene-hotspots'
import type { Phase } from '../sky'

/** The painting's natural size, and how .foot img places it (object-position 50% 70%, scale 1.09 at 50% 60%). */
const IMG_W = 2496
const IMG_H = 1664
const POS_Y = 0.7
const ZOOM = 1.09
const ORIGIN_Y = 0.6

/** Where the painting lands inside the footer, after object-fit: cover and the zoom. */
function paintedRect(w: number, h: number) {
  const s = Math.max(w / IMG_W, h / IMG_H)
  const dw = IMG_W * s
  const dh = IMG_H * s
  const x = (w - dw) * 0.5
  const y = (h - dh) * POS_Y
  return {
    left: w * 0.5 + (x - w * 0.5) * ZOOM,
    top: h * ORIGIN_Y + (y - h * ORIGIN_Y) * ZOOM,
    width: dw * ZOOM,
    height: dh * ZOOM
  }
}

interface SceneHotspotsProps {
  readonly phase: Phase
  /** What is being read now, named on the book in the walk painting. */
  readonly reading: string | null
}

/**
 * Invisible boxes over the objects in the footer painting: the cursor names what is under it and
 * sometimes carries a sticker. Mouse only, wide screens only (the phone crop is different).
 * Decorative, so hidden from assistive tech; the bookshelf repeats the Shelf link in the nav.
 */
export function SceneHotspots({ phase, reading }: SceneHotspotsProps) {
  const box = useRef<HTMLDivElement>(null)
  const [rect, setRect] = useState<ReturnType<typeof paintedRect> | null>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 641px)')
    const update = () => setEnabled(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const el = box.current
    if (!el || !enabled) return
    const measure = () => setRect(paintedRect(el.clientWidth, el.clientHeight))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [enabled])

  const spots = (isDeskPhase(phase) ? DESK_HOTSPOTS : WALK_HOTSPOTS).filter(
    (h) => !h.phases || h.phases.includes(phase)
  )
  const labelOf = (h: Hotspot) =>
    h.label === 'BOOK' ? (reading ? `Reading ${reading}` : 'A book') : h.label

  return (
    <div ref={box} className="foot-spots" aria-hidden="true">
      {enabled && rect && (
        <div className="foot-spots-painting" style={rect}>
          {spots.map((h) => {
            const style = {
              left: `${h.box[0]}%`,
              top: `${h.box[1]}%`,
              width: `${h.box[2]}%`,
              height: `${h.box[3]}%`
            }
            return h.href ? (
              <Link
                key={h.label}
                href={h.href}
                className="foot-spot"
                style={style}
                tabIndex={-1}
                data-cursor={labelOf(h)}
              />
            ) : (
              <span
                key={h.label}
                className="foot-spot"
                style={style}
                data-cursor={labelOf(h)}
                data-cursor-sticker={h.sticker}
                data-cursor-glyph={h.glyph?.path}
                data-cursor-glyph-color={h.glyph ? `#${h.glyph.hex}` : undefined}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
