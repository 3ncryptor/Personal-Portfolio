/**
 * Time of day (buildPlan §7.2, §8.8). Pure and dependency-free so the inline theme script,
 * the client components and the tests all share the same rules.
 */
export const PHASES = ['dawn', 'day', 'golden', 'dusk', 'night'] as const
export type Phase = (typeof PHASES)[number]

export const MODES = ['auto', 'day', 'night'] as const
export type Mode = (typeof MODES)[number]

export type Theme = 'light' | 'dark'

/** Walk paintings by day, desk paintings from dusk. */
export const WALK_PHASES: readonly Phase[] = ['dawn', 'day', 'golden']

export const MODE_STORAGE_KEY = 'mode'

/** Re-check the clock this often so the scene changes at phase boundaries. */
export const PHASE_RECHECK_MS = 60_000

export function phaseFromHour(hour: number): Phase {
  if (hour >= 5 && hour < 7) return 'dawn'
  if (hour >= 7 && hour < 17) return 'day'
  if (hour >= 17 && hour < 18) return 'golden'
  if (hour >= 18 && hour < 19) return 'dusk'
  return 'night'
}

export function hourOf(date: Date): number {
  return date.getHours() + date.getMinutes() / 60
}

/** The mode switch overrides the clock: Day keeps the current walk scene (or day), Night is 2 am. */
export function resolveScene(mode: Mode, clockPhase: Phase): Phase {
  if (mode === 'night') return 'night'
  if (mode === 'day') return WALK_PHASES.includes(clockPhase) ? clockPhase : 'day'
  return clockPhase
}

export function themeForScene(scene: Phase): Theme {
  return WALK_PHASES.includes(scene) ? 'light' : 'dark'
}

export function isMode(value: unknown): value is Mode {
  return typeof value === 'string' && (MODES as readonly string[]).includes(value)
}
