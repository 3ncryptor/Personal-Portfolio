'use client'

import { type LucideIcon, Moon, SunMedium, SunMoon } from 'lucide-react'
import { type MouseEvent, useEffect, useRef } from 'react'

import { applyTheme, storedMode, useThemeState } from '../theme'
import { type Mode, PHASE_RECHECK_MS } from '../sky'
import { useIndicator } from '../use-indicator'

const OPTIONS = [
  { mode: 'auto', Icon: SunMoon, label: 'Follow my time of day' },
  { mode: 'day', Icon: SunMedium, label: 'Day' },
  { mode: 'night', Icon: Moon, label: 'Night' }
] as const satisfies readonly { mode: Mode; Icon: LucideIcon; label: string }[]

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Auto / Day / Night (buildPlan §7.2): a sliding knob, and a circular reveal from the click point. */
export function ModeSwitch() {
  const state = useThemeState()
  const track = useRef<HTMLDivElement>(null)
  const knob = useIndicator(track, state?.mode ?? null)

  // re-check the clock so the scene changes at phase boundaries
  useEffect(() => {
    const id = window.setInterval(() => applyTheme(storedMode()), PHASE_RECHECK_MS)
    return () => window.clearInterval(id)
  }, [])

  function choose(mode: Mode, event: MouseEvent<HTMLButtonElement>) {
    if (state?.mode === mode) return
    const change = () => applyTheme(mode)
    if (!document.startViewTransition || prefersReducedMotion()) return change()
    const root = document.documentElement
    root.style.setProperty('--vt-x', `${event.clientX}px`)
    root.style.setProperty('--vt-y', `${event.clientY}px`)
    document.startViewTransition(change)
  }

  return (
    <div ref={track} className="nav-track mode" role="group" aria-label="Theme">
      <span
        className="nav-indicator"
        aria-hidden="true"
        data-ready={knob.ready}
        style={{ width: knob.width, transform: `translateX(${knob.x}px)` }}
      />
      {OPTIONS.map(({ mode, Icon, label }) => (
        <button
          key={mode}
          data-key={mode}
          type="button"
          className="mode-btn"
          aria-pressed={state?.mode === mode}
          aria-label={label}
          data-cursor={label === 'Follow my time of day' ? 'Auto' : label}
          onClick={(e) => choose(mode, e)}
        >
          <Icon size={15} strokeWidth={2} aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}
