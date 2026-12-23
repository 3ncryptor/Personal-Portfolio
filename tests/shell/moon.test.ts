import { describe, expect, test } from 'vitest'

import { moonPhase } from '@/features/shell/moon'

describe('moon phase', () => {
  test('a known full moon is full and almost entirely lit', () => {
    // full moon: 13 Jan 2025, 22:27 UTC
    const p = moonPhase(new Date(Date.UTC(2025, 0, 13, 22, 27)))
    expect(p.name).toBe('Full moon')
    expect(p.lit).toBeGreaterThan(0.98)
  })

  test('a known new moon is new and dark', () => {
    // new moon: 29 Jan 2025, 12:36 UTC
    const p = moonPhase(new Date(Date.UTC(2025, 0, 29, 12, 36)))
    expect(p.name).toBe('New moon')
    expect(p.lit).toBeLessThan(0.02)
  })

  test('a first quarter is half lit and waxing', () => {
    // first quarter: 6 Jan 2025, 23:56 UTC
    const p = moonPhase(new Date(Date.UTC(2025, 0, 6, 23, 56)))
    expect(p.name).toBe('First quarter')
    expect(p.waxing).toBe(true)
    expect(p.lit).toBeGreaterThan(0.4)
    expect(p.lit).toBeLessThan(0.6)
  })
})
