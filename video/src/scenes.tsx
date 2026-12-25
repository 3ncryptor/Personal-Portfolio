import { Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { Eyebrow, rise, Stage, useEnter, useRamp } from './parts'
import { C, MONO, SANS } from './theme'
import type { ReelData, ReelMetric, ReelStep } from './types'

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const

/* ---------- 1. title: kind, name letter by letter, tagline word by word ---------- */

function Letter({ ch, i }: { readonly ch: string; readonly i: number }) {
  const p = useEnter(6 + i * 1.2, 16)
  return <span style={{ display: 'inline-block', whiteSpace: 'pre', ...rise(p, 42) }}>{ch}</span>
}

function Word({ word, delay }: { readonly word: string; readonly delay: number }) {
  const p = useRamp(delay, 10)
  return (
    <span
      style={{
        display: 'inline-block',
        marginRight: '0.28em',
        opacity: p,
        filter: `blur(${(1 - p) * 4}px)`
      }}
    >
      {word}
    </span>
  )
}

export function TitleScene({ reel }: { readonly reel: ReelData }) {
  const size = Math.min(112, Math.floor(1900 / Math.max(reel.name.length, 8)))
  const words = reel.tagline.split(' ')
  return (
    <Stage>
      <Eyebrow>{reel.kind}</Eyebrow>
      <div style={{ fontSize: size, fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.02 }}>
        {[...reel.name].map((ch, i) => (
          <Letter key={i} ch={ch} i={i} />
        ))}
      </div>
      <div
        style={{ marginTop: 30, maxWidth: 1000, fontSize: 38, lineHeight: 1.35, color: C.muted }}
      >
        {words.map((w, i) => (
          <Word key={i} word={w} delay={22 + i * 1.6} />
        ))}
      </div>
    </Stage>
  )
}

/* ---------- 2. the problem: one sentence that brightens word by word ---------- */

export function ProblemScene({ reel }: { readonly reel: ReelData }) {
  const frame = useCurrentFrame()
  const words = reel.problem.split(' ')
  const size = reel.problem.length > 100 ? 50 : 60
  return (
    <Stage>
      <Eyebrow>The problem</Eyebrow>
      <div
        style={{
          maxWidth: 1060,
          fontSize: size,
          fontWeight: 500,
          lineHeight: 1.24,
          letterSpacing: '-0.015em'
        }}
      >
        {words.map((w, i) => {
          const start = 6 + (i / words.length) * 46
          const p = interpolate(frame, [start, start + 8], [0.16, 1], clamp)
          return (
            <span key={i} style={{ opacity: p }}>
              {w}{' '}
            </span>
          )
        })}
      </div>
    </Stage>
  )
}

/* ---------- 3a. demo: the live site scrolling inside a browser frame ---------- */

const FRAME_W = 980
const FRAME_H = 560
const BAR_H = 44

function Dots({ dark = false }: { readonly dark?: boolean }) {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            width: 12,
            height: 12,
            borderRadius: 6,
            background: dark ? '#3a342e' : 'rgba(31,29,26,0.2)'
          }}
        />
      ))}
    </div>
  )
}

function useCard() {
  const p = useEnter(0)
  return {
    opacity: p,
    transform: `perspective(1400px) rotateX(${(1 - p) * 10}deg) scale(${0.94 + p * 0.06})`,
    boxShadow: '0 30px 70px rgba(31,29,26,0.18), 0 0 0 1px rgba(31,29,26,0.08)',
    borderRadius: 18,
    overflow: 'hidden' as const
  }
}

export function SiteDemo({
  image,
  url,
  ratio
}: {
  readonly image: string
  readonly url: string
  readonly ratio: number
}) {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  const card = useCard()
  const shotH = FRAME_W * ratio
  const travel = Math.max(0, Math.min(shotH - (FRAME_H - BAR_H), 1700))
  const y = interpolate(frame, [18, durationInFrames - 8], [0, -travel], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic)
  })
  const typed = Math.floor(interpolate(frame, [6, 6 + url.length * 0.7], [0, url.length], clamp))
  return (
    <Stage center>
      <div style={{ ...card, width: FRAME_W, height: FRAME_H, background: '#0c0c0c' }}>
        <div
          style={{
            height: BAR_H,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '0 18px',
            background: '#ebe8e2'
          }}
        >
          <Dots />
          <div
            style={{
              flex: 1,
              padding: '6px 16px',
              borderRadius: 999,
              background: C.surface,
              fontFamily: MONO,
              fontSize: 16,
              color: C.muted
            }}
          >
            {url.slice(0, typed)}
            <span style={{ opacity: typed < url.length ? 1 : 0 }}>▍</span>
          </div>
        </div>
        <div style={{ height: FRAME_H - BAR_H, overflow: 'hidden' }}>
          <Img
            src={staticFile(image)}
            style={{ width: FRAME_W, display: 'block', transform: `translateY(${y}px)` }}
          />
        </div>
      </div>
    </Stage>
  )
}

/* ---------- 3b. demo: the README's commands typed into a terminal ---------- */

const CHARS_PER_FRAME = 1.4

export function TerminalDemo({ lines }: { readonly lines: readonly string[] }) {
  const frame = useCurrentFrame()
  const card = useCard()
  const size = lines.length <= 2 ? 30 : 21
  // Commands type out one after another; output lines appear at once, 6 frames after.
  let cursor = 12
  const timed = lines.map((line) => {
    const command = line.startsWith('$ ')
    const text = command ? line.slice(2) : line
    const start = cursor
    const length = command ? Math.ceil(text.length / CHARS_PER_FRAME) : 1
    cursor += length + (command ? 10 : 6)
    return { command, text, start, length }
  })
  const blink = Math.floor(frame / 14) % 2 === 0
  const active = timed.findIndex((t) => frame < t.start + t.length)
  return (
    <Stage center>
      <div
        style={{
          ...card,
          width: FRAME_W,
          minHeight: lines.length <= 2 ? 250 : 360,
          background: C.term
        }}
      >
        <div
          style={{
            height: BAR_H,
            display: 'flex',
            alignItems: 'center',
            padding: '0 18px',
            background: C.termBar
          }}
        >
          <Dots dark />
        </div>
        <div
          style={{
            padding: '30px 36px 40px',
            fontFamily: MONO,
            fontSize: size,
            lineHeight: 1.6,
            color: C.termText
          }}
        >
          {timed.map((t, i) => {
            if (frame < t.start) return null
            const shown = t.command
              ? t.text.slice(0, Math.floor((frame - t.start) * CHARS_PER_FRAME))
              : t.text
            const caret = (i === active || (active === -1 && i === timed.length - 1)) && blink
            return (
              <div
                key={i}
                style={{ overflowWrap: 'anywhere', color: t.command ? C.termText : C.termOk }}
              >
                {t.command && <span style={{ color: C.termPrompt }}>$ </span>}
                {shown}
                <span style={{ color: C.termPrompt, opacity: caret ? 1 : 0 }}>▍</span>
              </div>
            )
          })}
        </div>
      </div>
    </Stage>
  )
}

/* ---------- 4. how it works: the write-up's flow, step by step ---------- */

function StepCard({
  step,
  i,
  width
}: {
  readonly step: ReelStep
  readonly i: number
  readonly width: number
}) {
  const p = useEnter(10 + i * 9)
  return (
    <div
      style={{
        ...rise(p, 26),
        width,
        padding: '22px 18px',
        borderRadius: 16,
        background: step.ok ? C.okBg : C.surface,
        boxShadow: `0 0 0 1px ${step.ok ? '#cfe0cf' : C.line}, 0 10px 24px rgba(31,29,26,0.06)`
      }}
    >
      <div
        style={{
          fontFamily: MONO,
          fontSize: 17,
          color: step.ok ? C.ok : C.accent,
          marginBottom: 12
        }}
      >
        {String(i + 1).padStart(2, '0')}
      </div>
      <div
        style={{ fontSize: 28, fontWeight: 600, lineHeight: 1.15, color: step.ok ? C.ok : C.text }}
      >
        {step.label}
      </div>
      {step.note && (
        <div
          style={{ marginTop: 10, fontFamily: MONO, fontSize: 17, lineHeight: 1.4, color: C.muted }}
        >
          {step.note}
        </div>
      )}
    </div>
  )
}

function Arrow({ i }: { readonly i: number }) {
  const p = useRamp(16 + i * 9, 8)
  return (
    <div style={{ width: 34, alignSelf: 'center', display: 'flex', alignItems: 'center' }}>
      <div
        style={{
          height: 2,
          flex: 1,
          background: C.accent,
          transformOrigin: 'left',
          transform: `scaleX(${p})`
        }}
      />
      <div
        style={{
          width: 0,
          height: 0,
          borderTop: '6px solid transparent',
          borderBottom: '6px solid transparent',
          borderLeft: `9px solid ${C.accent}`,
          opacity: p
        }}
      />
    </div>
  )
}

export function StepsScene({ reel }: { readonly reel: ReelData }) {
  const n = reel.steps.length
  const width = Math.floor((1088 - 34 * (n - 1)) / n)
  return (
    <Stage>
      <Eyebrow>How it works</Eyebrow>
      <div style={{ display: 'flex', alignItems: 'stretch' }}>
        {reel.steps.flatMap((step, i) => [
          ...(i > 0 ? [<Arrow key={`a${i}`} i={i - 1} />] : []),
          <StepCard key={`s${i}`} step={step} i={i} width={width} />
        ])}
      </div>
    </Stage>
  )
}

/* ---------- 5. key numbers, counting up ---------- */

function countTo(value: string, p: number): string {
  const m = value.match(/^([^\d]*)([\d,]*\.?\d+)(.*)$/)
  if (!m) return value
  const [, pre = '', num = '0', post = ''] = m
  const target = Number(num.replace(/,/g, ''))
  const decimals = num.includes('.') ? (num.split('.')[1]?.length ?? 0) : 0
  const current = target * p
  const text = num.includes(',')
    ? Math.round(current).toLocaleString('en-US')
    : current.toFixed(decimals)
  return `${pre}${text}${post}`
}

function Metric({
  metric,
  i,
  size
}: {
  readonly metric: ReelMetric
  readonly i: number
  readonly size: number
}) {
  const frame = useCurrentFrame()
  const enter = useEnter(8 + i * 7)
  const count = interpolate(frame, [8 + i * 7, 40 + i * 7], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic)
  })
  return (
    <div style={{ ...rise(enter, 22), flex: 1, minWidth: 0 }}>
      <div
        style={{
          fontSize: size,
          fontWeight: 600,
          letterSpacing: '-0.03em',
          lineHeight: 1,
          fontVariantNumeric: 'tabular-nums'
        }}
      >
        {countTo(metric.value, count)}
      </div>
      <div style={{ marginTop: 14, fontSize: 27, lineHeight: 1.3, color: C.muted, maxWidth: 280 }}>
        {metric.label}
      </div>
    </div>
  )
}

const ROW = 1088
const GAP = 40
/** Average width of a tabular IBM Plex digit, in em. */
const DIGIT_EM = 0.6

export function NumbersScene({ reel }: { readonly reel: ReelData }) {
  // Fit the widest value in its column, so a long number never runs into the next one.
  const n = reel.metrics.length
  const column = (ROW - GAP * (n - 1)) / n
  const longest = Math.max(...reel.metrics.map((m) => m.value.length))
  const size = Math.min(92, Math.floor(column / (longest * DIGIT_EM)))
  return (
    <Stage>
      <Eyebrow>In numbers</Eyebrow>
      <div
        style={{
          display: 'flex',
          gap: 40,
          width: 1088,
          paddingTop: 28,
          borderTop: `1px solid ${C.line}`
        }}
      >
        {reel.metrics.map((m, i) => (
          <Metric key={i} metric={m} i={i} size={size} />
        ))}
      </div>
    </Stage>
  )
}

/* ---------- 5b. when there are no numbers: what it is built with ---------- */

function Chip({ label, i }: { readonly label: string; readonly i: number }) {
  const p = useEnter(8 + i * 5)
  return (
    <div
      style={{
        ...rise(p, 16),
        padding: '14px 26px',
        borderRadius: 999,
        background: C.surface,
        boxShadow: `0 0 0 1px ${C.line}`,
        fontFamily: MONO,
        fontSize: 30
      }}
    >
      {label}
    </div>
  )
}

export function StackScene({ reel }: { readonly reel: ReelData }) {
  return (
    <Stage>
      <Eyebrow>Built with</Eyebrow>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, maxWidth: 1088 }}>
        {reel.stack.map((s, i) => (
          <Chip key={s} label={s} i={i} />
        ))}
      </div>
    </Stage>
  )
}

/* ---------- 6. close: name and where to find it; fades out so the loop restarts cleanly ---------- */

export function OutroScene({ reel }: { readonly reel: ReelData }) {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  const name = useEnter(4)
  const link = useEnter(14)
  const out = interpolate(frame, [durationInFrames - 14, durationInFrames - 2], [1, 0], clamp)
  return (
    <Stage center>
      <div style={{ opacity: out, textAlign: 'center', fontFamily: SANS }}>
        <div style={{ ...rise(name, 20), fontSize: 76, fontWeight: 600, letterSpacing: '-0.03em' }}>
          {reel.name}
        </div>
        {reel.link && (
          <div
            style={{
              ...rise(link, 12),
              marginTop: 24,
              fontFamily: MONO,
              fontSize: 24,
              color: C.accent
            }}
          >
            {reel.link} ↗
          </div>
        )}
      </div>
    </Stage>
  )
}
