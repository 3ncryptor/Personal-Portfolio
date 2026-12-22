'use client'

/**
 * Proximity rail for a post's sections (S5, D41). Adapted from DevClub UI's ProximitySidebar
 * (devclub-nstru/component_library, MIT): dashes swell as the pointer comes near (spring), the
 * active section glows in the accent, and the cursor tag names the section nearest the pointer.
 * The whole rail is the click target (nearest section), so thin lines are never hard to hit.
 * Keyboard and screen readers use the equivalent Contents list (WCAG 2.5.8 "equivalent").
 */
import {
  motion,
  type MotionValue,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform
} from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'

export interface RailSection {
  id: string
  label: string
  /** 2 = chapter (##), 3 = section (###) */
  depth: 2 | 3
}

const RADIUS = 44
const MAX_WIDTH = 72
const PRESET = {
  2: { base: 30, bump: 42, thickness: 1.75 },
  3: { base: 16, bump: 42, thickness: 1.25 }
} as const
const ANCHOR_Y = 120
const IDLE_RESET_MS = 90

interface DashProps {
  readonly section: RailSection
  readonly active: boolean
  readonly mouseY: MotionValue<number>
  readonly register: (id: string, node: HTMLSpanElement | null) => void
}

function Dash({ section, active, mouseY, register }: DashProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const center = useRef<number | null>(null)
  const reduce = useReducedMotion()
  const preset = PRESET[section.depth]

  useEffect(() => {
    register(section.id, ref.current)
    return () => register(section.id, null)
  }, [register, section.id])

  useEffect(() => {
    const invalidate = () => {
      center.current = null
    }
    window.addEventListener('resize', invalidate, { passive: true })
    window.addEventListener('scroll', invalidate, { passive: true })
    return () => {
      window.removeEventListener('resize', invalidate)
      window.removeEventListener('scroll', invalidate)
    }
  }, [])

  const target = useTransform(mouseY, (y) => {
    if (!ref.current || y === Infinity) return preset.base / MAX_WIDTH
    if (center.current === null) {
      const r = ref.current.getBoundingClientRect()
      center.current = r.top + r.height / 2
    }
    const dist = Math.abs(y - center.current)
    if (dist >= RADIUS) return preset.base / MAX_WIDTH
    const factor = Math.cos((dist / RADIUS) * (Math.PI / 2))
    return Math.min(1, (preset.base + preset.bump * factor) / MAX_WIDTH)
  })
  const spring = useSpring(target, { stiffness: 350, damping: 32, mass: 0.6 })

  return (
    <span ref={ref} className="prox-dash" data-active={active} data-depth={section.depth}>
      <motion.span
        className="prox-line"
        style={{
          height: preset.thickness,
          scaleX: reduce ? target : spring,
          transformOrigin: 'left center'
        }}
      />
    </span>
  )
}

export function ProximityRail({ sections }: { readonly sections: readonly RailSection[] }) {
  const mouseY = useMotionValue(Infinity)
  const reduce = useReducedMotion()
  const dashes = useRef(new Map<string, HTMLSpanElement>())
  const pointerInside = useRef(false)
  const resetTimer = useRef<number | null>(null)
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '')
  const activeRef = useRef(activeId)
  const [hovered, setHovered] = useState<string | null>(null)
  // the section the cursor tag is naming: a click always goes exactly there
  const hoveredId = useRef<string | null>(null)

  const register = useCallback((id: string, node: HTMLSpanElement | null) => {
    if (node) dashes.current.set(id, node)
    else dashes.current.delete(id)
  }, [])

  const nearest = (y: number): string | null => {
    let best: string | null = null
    let bestDist = Infinity
    for (const [id, node] of dashes.current) {
      const r = node.getBoundingClientRect()
      const d = Math.abs(r.top + r.height / 2 - y)
      if (d < bestDist) {
        bestDist = d
        best = id
      }
    }
    return best
  }

  // while scrolling, briefly "touch" the active dash so it swells, then let it settle
  const pulse = useCallback(
    (id: string) => {
      const node = dashes.current.get(id)
      if (!node || pointerInside.current) return
      const r = node.getBoundingClientRect()
      mouseY.set(r.top + r.height / 2)
      if (resetTimer.current) window.clearTimeout(resetTimer.current)
      resetTimer.current = window.setTimeout(() => mouseY.set(Infinity), IDLE_RESET_MS)
    },
    [mouseY]
  )

  const select = useCallback(
    (id: string) => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
      window.history.replaceState(null, '', `#${id}`)
      activeRef.current = id
      setActiveId(id)
      pulse(id)
    },
    [pulse, reduce]
  )

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      let next = sections[0]?.id ?? ''
      const atEnd =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 15
      if (atEnd) next = sections.at(-1)?.id ?? next
      else
        for (const s of sections) {
          const el = document.getElementById(s.id)
          if (el && el.getBoundingClientRect().top <= ANCHOR_Y) next = s.id
        }
      if (activeRef.current !== next) {
        activeRef.current = next
        setActiveId(next)
        pulse(next)
      }
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      if (resetTimer.current) window.clearTimeout(resetTimer.current)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [sections, pulse])

  return (
    <>
      <nav className="prox-contents" aria-label="Contents">
        <ol>
          {sections.map((s) => (
            <li key={s.id} data-depth={s.depth}>
              <a
                href={`#${s.id}`}
                aria-current={s.id === activeId ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  select(s.id)
                }}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="prox" aria-hidden="true">
        <div
          className="prox-group"
          data-cursor={hovered ?? undefined}
          onClick={(e) => {
            const id = hoveredId.current ?? nearest(e.clientY)
            if (id) select(id)
          }}
          onPointerEnter={(e) => {
            pointerInside.current = true
            mouseY.set(e.clientY)
          }}
          onPointerMove={(e) => {
            mouseY.set(e.clientY)
            const id = nearest(e.clientY)
            hoveredId.current = id
            const label = sections.find((s) => s.id === id)?.label ?? ''
            // set the attribute now, so the cursor (listening on window) reads the fresh label
            e.currentTarget.dataset.cursor = label
            setHovered(label || null)
          }}
          onPointerLeave={() => {
            pointerInside.current = false
            mouseY.set(Infinity)
            hoveredId.current = null
            setHovered(null)
          }}
        >
          {sections.map((s) => (
            <Dash
              key={s.id}
              section={s}
              active={s.id === activeId}
              mouseY={mouseY}
              register={register}
            />
          ))}
        </div>
      </div>
    </>
  )
}
