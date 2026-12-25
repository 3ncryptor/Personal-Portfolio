import { expect, test } from 'vitest'

import { MODES, phaseFromHour, resolveScene, themeForScene } from '../../src/features/shell/sky'
import { THEME_SCRIPT } from '../../src/features/shell/theme-script'

function runScript(storedMode: string | null, hour: number, minute: number) {
  const dataset: Record<string, string> = {}
  class FakeDate {
    getHours() {
      return hour
    }
    getMinutes() {
      return minute
    }
  }
  const localStorage = { getItem: () => storedMode }
  const document = { documentElement: { dataset } }
  // eslint-disable-next-line @typescript-eslint/no-implied-eval -- runs our own constant
  const run = new Function('localStorage', 'Date', 'document', THEME_SCRIPT) as (
    storage: typeof localStorage,
    date: typeof FakeDate,
    doc: typeof document
  ) => void
  run(localStorage, FakeDate, document)
  return dataset
}

test('the inline script matches sky.ts for every mode at every quarter hour', () => {
  for (const mode of MODES) {
    for (let q = 0; q < 96; q++) {
      const hour = Math.floor(q / 4)
      const minute = (q % 4) * 15
      const phase = phaseFromHour(hour + minute / 60)
      const scene = resolveScene(mode, phase)
      expect(runScript(mode, hour, minute)).toEqual({
        mode,
        phase,
        scene,
        theme: themeForScene(scene)
      })
    }
  }
})

test('an unknown stored value falls back to auto', () => {
  expect(runScript('sepia', 12, 0).mode).toBe('auto')
  expect(runScript(null, 12, 0).mode).toBe('auto')
})
