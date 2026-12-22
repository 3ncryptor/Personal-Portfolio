'use client'

import { useSyncExternalStore } from 'react'

import {
  hourOf,
  isMode,
  type Mode,
  MODE_STORAGE_KEY,
  type Phase,
  phaseFromHour,
  resolveScene,
  themeForScene
} from './sky'

export interface ThemeState {
  mode: Mode
  phase: Phase
  scene: Phase
}

const root = () => document.documentElement

function read(): string {
  const d = root().dataset
  return `${d.mode ?? 'auto'}|${d.phase ?? 'day'}|${d.scene ?? 'day'}`
}

function parse(snapshot: string): ThemeState {
  const [mode, phase, scene] = snapshot.split('|') as [Mode, Phase, Phase]
  return { mode, phase, scene }
}

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange)
  observer.observe(root(), { attributes: true, attributeFilter: ['data-mode', 'data-scene'] })
  return () => observer.disconnect()
}

/** Current theme from <html> (set before paint by the inline script). Null during SSR. */
export function useThemeState(): ThemeState | null {
  const snapshot = useSyncExternalStore(subscribe, read, () => null)
  return snapshot === null ? null : parse(snapshot)
}

export function storedMode(): Mode {
  try {
    const value = localStorage.getItem(MODE_STORAGE_KEY)
    return isMode(value) ? value : 'auto'
  } catch {
    return 'auto'
  }
}

/** Recompute from the clock and write <html> data attributes (and the stored mode). */
export function applyTheme(mode: Mode, now: Date = new Date()): void {
  const phase = phaseFromHour(hourOf(now))
  const scene = resolveScene(mode, phase)
  const d = root().dataset
  d.mode = mode
  d.phase = phase
  d.scene = scene
  d.theme = themeForScene(scene)
  try {
    localStorage.setItem(MODE_STORAGE_KEY, mode)
  } catch {
    // storage blocked (private mode): the choice lasts for this page only
  }
}
