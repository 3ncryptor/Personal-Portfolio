/** The moon's phase for a date, from the mean synodic month (accurate to well under a day). */
const SYNODIC_DAYS = 29.530588853
/** A known new moon: 6 Jan 2000, 18:14 UTC. */
const NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14)
const DAY_MS = 86_400_000

export interface MoonPhase {
  /** Days since the last new moon, 0 to 29.53. */
  readonly age: number
  /** Share of the disc that is lit, 0 to 1. */
  readonly lit: number
  /** True from new moon to full moon. */
  readonly waxing: boolean
  readonly name: string
}

const NAMES = [
  'New moon',
  'Waxing crescent',
  'First quarter',
  'Waxing gibbous',
  'Full moon',
  'Waning gibbous',
  'Last quarter',
  'Waning crescent'
] as const

export function moonPhase(at: Date): MoonPhase {
  const days = (at.getTime() - NEW_MOON_MS) / DAY_MS
  const age = ((days % SYNODIC_DAYS) + SYNODIC_DAYS) % SYNODIC_DAYS
  const lit = (1 - Math.cos((2 * Math.PI * age) / SYNODIC_DAYS)) / 2
  const index = Math.round((age / SYNODIC_DAYS) * 8) % 8
  return { age, lit, waxing: age < SYNODIC_DAYS / 2, name: NAMES[index] ?? 'New moon' }
}
