import { afterEach, describe, expect, test, vi } from 'vitest'

import { replyFor } from '../src/features/easter/components/FakeLogin'
import { lateNightLine, pushLetter } from '../src/features/easter/keys'
import { planWalk, UNTIL_WOKEN } from '../src/features/easter/walk'
import { isEggToast } from '../src/features/easter/toast'
import { CHAI_COLD_AFTER_MS, chaiIsCold, markArrival } from '../src/features/easter/session'

describe('sudo typed anywhere', () => {
  const type = (text: string) => {
    let buffer = ''
    let matched = false
    for (const key of text) {
      const next = pushLetter(buffer, key)
      buffer = next.buffer
      matched ||= next.matched
    }
    return matched
  }

  test('fires on the word, even after other letters', () => {
    expect(type('sudo')).toBe(true)
    expect(type('hello sudo')).toBe(true)
    expect(type('SUDO')).toBe(true)
  })

  test('does not fire on near misses', () => {
    expect(type('sud')).toBe(false)
    expect(type('suxdo')).toBe(false)
  })

  test('a non-letter key such as Shift resets the buffer', () => {
    expect(pushLetter('sud', 'Shift')).toEqual({ buffer: '', matched: false })
  })
})

describe('the 2 am line', () => {
  const at = (hour: number) => new Date(2026, 11, 25, hour, 30)

  test('shows between 1 and 4 am with the real hour', () => {
    expect(lateNightLine(at(1))).toBe("It's 1 am. Same. Go to sleep.")
    expect(lateNightLine(at(3))).toBe("It's 3 am. Same. Go to sleep.")
  })

  test('stays quiet the rest of the day', () => {
    expect(lateNightLine(at(0))).toBeNull()
    expect(lateNightLine(at(4))).toBeNull()
    expect(lateNightLine(at(14))).toBeNull()
  })
})

describe('the fake login', () => {
  test('calls out the obvious usernames', () => {
    expect(replyFor(1, ' Admin ').text).toBe('"Admin"? On a pen tester\'s site? Be serious.')
  })

  test('escalates, then says exactly where to type sudo', () => {
    expect(replyFor(1, 'aryan').text).toBe('Nice try. I read login forms for a living.')
    expect(replyFor(2, 'aryan').text).toContain("isn't WordPress")
    expect(replyFor(5, 'aryan').text).toContain('not in a box')
  })

  test('sudo typed into a field is redirected to the page', () => {
    expect(replyFor(1, 'sudo').text).toContain('Click anywhere on the page')
    expect(replyFor(1, 'me', 'sudo su').text).toContain('Click anywhere on the page')
  })

  test.each([
    ["' OR 1=1 --", 'x'],
    ["admin'--", 'x'],
    ['x', "' or '1'='1"],
    ['x', '1; DROP TABLE users'],
    ['x', "' UNION SELECT password FROM users"],
    ['x', "1' AND SLEEP(5)"]
  ])('SQL injection %s gets let in, then not', (user, pass) => {
    const r = replyFor(1, user, pass)
    expect(r.text).toBe('Welcome back, admin.')
    expect(r.then).toContain('no database')
  })

  test('XSS and path traversal get replies in kind', () => {
    expect(replyFor(1, '<script>alert(1)</script>').text).toContain('plain text')
    expect(replyFor(1, '../../etc/passwd').then).toContain('No file system')
  })

  test('ordinary passwords with symbols are not mistaken for attacks', () => {
    expect(replyFor(1, 'aryan', 'p#ss;word-1').text).toBe(
      'Nice try. I read login forms for a living.'
    )
  })
})

describe('the chai that goes cold', () => {
  afterEach(() => vi.unstubAllGlobals())

  const stubStorage = () => {
    const store = new Map<string, string>()
    vi.stubGlobal('sessionStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v)
    })
  }

  test('is hot on arrival and cold after fifteen minutes', () => {
    stubStorage()
    markArrival()
    expect(chaiIsCold()).toBe(false)
    expect(chaiIsCold(Date.now() + CHAI_COLD_AFTER_MS + 1000)).toBe(true)
  })

  test('stays hot when storage is blocked', () => {
    vi.stubGlobal('sessionStorage', {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      }
    })
    expect(() => markArrival()).not.toThrow()
    expect(chaiIsCold()).toBe(false)
  })
})

describe('the lone walker', () => {
  const base = { viewport: 1440, figure: 34 }
  const dock = { left: 560, right: 880, lift: 70 }

  test('without a dock he walks across with one sip', () => {
    const steps = planWalk({ ...base, dock: null, random: () => 0.5 })
    expect(steps.map((s) => s.kind)).toEqual(['walk', 'pause', 'walk'])
    expect(steps.at(-1)).toEqual({ kind: 'walk', to: 1474 })
  })

  test('he climbs onto the dock and back down, ending off screen', () => {
    const steps = planWalk({ ...base, dock, random: () => 0.9 })
    const hops = steps.filter((s) => s.kind === 'hop')
    expect(hops).toEqual([
      expect.objectContaining({ lift: 70 }),
      expect.objectContaining({ lift: 0 })
    ])
    expect(steps.some((s) => s.kind === 'pause' && s.pose.startsWith('sit'))).toBe(false)
    expect(steps.at(-1)).toEqual({ kind: 'walk', to: 1474 })
  })

  test('every jump is a crouch, a spring and a landing', () => {
    const steps = planWalk({ ...base, dock, random: () => 0.9 })
    steps.forEach((s, i) => {
      if (s.kind !== 'hop') return
      expect(steps[i - 1]).toEqual(expect.objectContaining({ kind: 'pause', pose: 'crouch' }))
      expect(steps[i + 1]).toEqual(expect.objectContaining({ kind: 'pause', pose: 'crouch' }))
    })
  })

  test('he sits on the end of the dock, knees over its edge', () => {
    const steps = planWalk({ ...base, dock, random: () => 0.1 })
    const sitAt = steps.findIndex((s) => s.kind === 'pause' && s.pose === 'sit')
    const before = steps[sitAt - 1]
    expect(before?.kind).toBe('walk')
    // knees sit KNEE_REACH widths from his left edge: just inside the dock's right end
    const knees = (before as { to: number }).to + 34 * 0.97
    expect(knees).toBeGreaterThan(dock.right - 20)
    expect(knees).toBeLessThan(dock.right)
  })

  test('sometimes he sits on the dock for a few sips', () => {
    const steps = planWalk({ ...base, dock, random: () => 0.1 })
    const poses = steps.flatMap((s) => (s.kind === 'pause' ? [s.pose] : []))
    expect(poses).toContain('sit')
    expect(poses).toContain('sit-sip')
  })

  test('a dock too narrow to stand on is ignored', () => {
    const steps = planWalk({
      ...base,
      dock: { left: 600, right: 650, lift: 70 },
      random: () => 0.5
    })
    expect(steps.some((s) => s.kind === 'hop')).toBe(false)
  })

  test('left alone, he always sits and sleeps until woken', () => {
    const steps = planWalk({ ...base, dock, random: () => 0.99, doze: true })
    const poses = steps.flatMap((s) => (s.kind === 'pause' ? [s.pose] : []))
    const doze = steps.find((s) => s.kind === 'pause' && s.pose === 'sit-doze')
    expect(doze).toEqual({ kind: 'pause', pose: 'sit-doze', ms: UNTIL_WOKEN })
    expect(poses.indexOf('sit-wake')).toBe(poses.indexOf('sit-doze') + 1)
    expect(steps.at(-1)).toEqual({ kind: 'walk', to: 1474 })
  })

  test('without a dock to sit on he does not nap', () => {
    const steps = planWalk({ ...base, dock: null, random: () => 0.5, doze: true })
    expect(steps.some((s) => s.kind === 'pause' && s.pose === 'sit-doze')).toBe(false)
  })
})

describe('the egg toast', () => {
  test('accepts a line with an optional aside', () => {
    expect(isEggToast({ line: 'Wish noted.' })).toBe(true)
    expect(isEggToast({ line: 'Wish noted.', aside: 'No promises.' })).toBe(true)
  })

  test('rejects anything else sent on the event', () => {
    expect(isEggToast(null)).toBe(false)
    expect(isEggToast('Wish noted.')).toBe(false)
    expect(isEggToast({ line: 1 })).toBe(false)
    expect(isEggToast({ line: 'x', aside: {} })).toBe(false)
  })
})
