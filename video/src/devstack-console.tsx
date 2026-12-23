import { useCurrentFrame } from 'remotion'

import { C, MONO } from './theme'

/**
 * DevStack's console: one real run of `create-devstack-app`, shown in the poster's terminal tile. Lines are copied from real runs (Dec 2026): the pre-flight
 * checks from `doctor`, which the wizard runs first (git identity left out), and the rest from the
 * backend preset: 15 modules, 51 files, pnpm, then each check. Time is compressed; nothing invented.
 */
type Tone = 'cmd' | 'out' | 'ok' | 'dim' | 'head' | 'add'

interface Line {
  readonly at: number
  readonly text: string
  readonly tone: Tone
}

const COMMAND = 'npx create-devstack-app api --preset backend'
const TYPE_FROM = 8
const CHARS_PER_FRAME = 1.5
const ENTER = TYPE_FROM + Math.ceil(COMMAND.length / CHARS_PER_FRAME) + 6

const FILES = [
  'src/app.ts',
  'src/config/env.ts',
  'src/lib/readiness.ts',
  'src/lib/shutdown.ts',
  'src/middlewares/rate-limit.ts',
  'src/middlewares/helmet.ts',
  'prisma/schema.prisma'
]

const CHECKS = ['lint', 'format', 'typecheck', 'test', 'build', 'booting it']

function script(): Line[] {
  const lines: Line[] = []
  let t = ENTER
  const add = (text: string, tone: Tone, gap: number) => {
    t += gap
    lines.push({ at: t, text, tone })
  }
  add('Loading modules...', 'dim', 4)
  add('✔ Node.js: v22.23.3', 'ok', 8)
  add('✔ pnpm: v12.6.0', 'ok', 5)
  add('✔ git: v2.47.0', 'ok', 5)
  add('Plan for api (pnpm)', 'head', 12)
  add(
    'Modules (15): framework-express, orm-prisma, database-postgres, security-helmet, security-rate-limit …',
    'out',
    6
  )
  add('Files (51):', 'head', 14)
  FILES.forEach((f) => add(`  + ${f}  new`, 'add', 3))
  add('  … 44 more', 'dim', 3)
  add('Installing with pnpm...', 'out', 12)
  add('Done in 12.2s using pnpm v12.6.0', 'out', 16)
  add('Install git hooks...', 'out', 6)
  add('✔ Generated Prisma Client (7.10.1)', 'ok', 6)
  CHECKS.forEach((c, i) => add(`Checking the project: ${c}...`, 'out', i === 0 ? 12 : 9))
  add('Project api is ready', 'head', 14)
  add('  Verified ✓ (lint, format, typecheck, test, build, boot: app)', 'ok', 4)
  add('Next steps:', 'out', 8)
  add('  cd api', 'cmd', 3)
  add('  pnpm run dev', 'cmd', 3)
  return lines
}

export const LINES = script()
const last = LINES[LINES.length - 1]
/** Total length: the run, then a hold on the result. */
export const DEVSTACK_FRAMES = (last?.at ?? 300) + 60

const atText = (prefix: string) => LINES.find((l) => l.text.startsWith(prefix))?.at ?? 0
const DONE_AT = atText('Project api is ready')

const COLOR: Record<Tone, string> = {
  cmd: C.termText,
  out: '#c9c1b5',
  ok: C.termOk,
  dim: '#8a8279',
  head: '#f3ede4',
  add: '#9ccba9'
}

/** The run's text only (no window), for poster tiles. `at` freezes it on one frame for stills. */
export function ConsoleScreen({
  at,
  font = 19,
  visible = 17
}: {
  readonly at?: number | undefined
  readonly font?: number
  readonly visible?: number
}) {
  const now = useCurrentFrame()
  const frame = at ?? now
  const typed = COMMAND.slice(0, Math.max(0, Math.floor((frame - TYPE_FROM) * CHARS_PER_FRAME)))
  const shown = LINES.filter((l) => frame >= l.at)
  const tail = shown.slice(-visible + 1)
  const blink = Math.floor(now / 14) % 2 === 0
  return (
    <div style={{ fontFamily: MONO, fontSize: font, lineHeight: 1.6, whiteSpace: 'pre' }}>
      {shown.length < visible && (
        <div style={{ color: C.termText }}>
          <span style={{ color: C.termPrompt }}>$ </span>
          {typed}
          <span style={{ color: C.termPrompt, opacity: frame < ENTER && blink ? 1 : 0 }}>▍</span>
        </div>
      )}
      {tail.map((l, i) => (
        <div
          key={`${l.at}-${l.text}`}
          style={{
            color: COLOR[l.tone],
            fontWeight: l.tone === 'head' ? 600 : 400,
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}
        >
          {l.text}
          {i === tail.length - 1 && frame >= DONE_AT && (
            <span style={{ color: C.termPrompt, opacity: blink ? 1 : 0 }}>▍</span>
          )}
        </div>
      ))}
    </div>
  )
}

/** The last frame of the run: everything verified, next steps shown. */
export const CONSOLE_DONE = DEVSTACK_FRAMES - 1
