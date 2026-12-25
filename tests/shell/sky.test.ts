import { describe, expect, test } from 'vitest'

import { isMode, phaseFromHour, resolveScene, themeForScene } from '../../src/features/shell/sky'

describe('phaseFromHour (buildPlan §7.2 boundaries)', () => {
  test.each([
    [4.99, 'night'],
    [5, 'dawn'],
    [6.99, 'dawn'],
    [7, 'day'],
    [16.99, 'day'],
    [17, 'golden'],
    [17.99, 'golden'],
    [18, 'dusk'],
    [18.99, 'dusk'],
    [19, 'night'],
    [0, 'night'],
    [23.99, 'night']
  ])('%s → %s', (hour, phase) => {
    expect(phaseFromHour(hour)).toBe(phase)
  })
})

describe('resolveScene: the mode switch overrides the clock', () => {
  test('auto follows the clock', () => {
    expect(resolveScene('auto', 'golden')).toBe('golden')
    expect(resolveScene('auto', 'night')).toBe('night')
  })
  test('day keeps the current walk phase, and shows day when the clock says dusk or night', () => {
    expect(resolveScene('day', 'dawn')).toBe('dawn')
    expect(resolveScene('day', 'dusk')).toBe('day')
    expect(resolveScene('day', 'night')).toBe('day')
  })
  test('night always shows 2 am', () => {
    expect(resolveScene('night', 'day')).toBe('night')
  })
})

test('walk scenes are light, desk scenes are dark', () => {
  expect(themeForScene('dawn')).toBe('light')
  expect(themeForScene('golden')).toBe('light')
  expect(themeForScene('dusk')).toBe('dark')
  expect(themeForScene('night')).toBe('dark')
})

test('isMode accepts only the three modes', () => {
  expect(isMode('auto')).toBe(true)
  expect(isMode('night')).toBe(true)
  expect(isMode('evening')).toBe(false)
  expect(isMode(null)).toBe(false)
})
