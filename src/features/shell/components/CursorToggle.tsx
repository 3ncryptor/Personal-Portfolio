'use client'

import { useEffect, useState } from 'react'

import { CURSOR_CHANGE_EVENT, CURSOR_STORAGE_KEY, systemCursorChosen } from '../cursor'

/** Colophon switch: "Use system cursor" turns the custom cursor off for good (buildPlan §8.6). */
export function CursorToggle() {
  const [system, setSystem] = useState(false)
  useEffect(() => setSystem(systemCursorChosen()), [])

  function toggle() {
    const next = !system
    try {
      if (next) localStorage.setItem(CURSOR_STORAGE_KEY, 'system')
      else localStorage.removeItem(CURSOR_STORAGE_KEY)
    } catch {
      // storage blocked: the choice lasts for this page only
    }
    setSystem(next)
    window.dispatchEvent(new Event(CURSOR_CHANGE_EVENT))
  }

  return (
    <button type="button" className="link-button" aria-pressed={system} onClick={toggle}>
      {system ? 'Use custom cursor' : 'Use system cursor'}
    </button>
  )
}
