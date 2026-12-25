import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

import { C, MONO } from './theme'

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const

/** 0 → 1 over [start, start + frames]. */
export function useRamp(start: number, frames: number): number {
  return interpolate(useCurrentFrame(), [start, start + frames], [0, 1], clamp)
}

/** A settled spring from `delay` frames: no bounce, for calm entrances. */
export function useEnter(delay: number, damping = 200): number {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return spring({ frame: frame - delay, fps, config: { damping } })
}

export function rise(p: number, distance = 18): CSSProperties {
  return { opacity: p, transform: `translateY(${(1 - p) * distance}px)` }
}

/** Paper background with two slow fog and kulhad washes, echoing the site's header. */
export function Background() {
  const frame = useCurrentFrame()
  const t = frame / 30
  const fogX = 18 + Math.sin(t * 0.35) * 6
  const warmX = 82 + Math.cos(t * 0.3) * 5
  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        backgroundImage: [
          `radial-gradient(ellipse 60% 55% at ${fogX}% 12%, ${C.fog} 0%, transparent 70%)`,
          `radial-gradient(ellipse 55% 60% at ${warmX}% 95%, ${C.kulhad} 0%, transparent 70%)`
        ].join(', ')
      }}
    />
  )
}

/** Thin accent bar along the bottom: how far through the reel we are. */
export function Progress() {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  return (
    <div
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, background: C.line }}
    >
      <div
        style={{
          height: '100%',
          width: '100%',
          background: C.accent,
          transformOrigin: 'left',
          transform: `scaleX(${frame / (durationInFrames - 1)})`
        }}
      />
    </div>
  )
}

/** Small uppercase label above a scene, in the accent colour. */
export function Eyebrow({
  children,
  delay = 0
}: {
  readonly children: ReactNode
  readonly delay?: number
}) {
  const p = useEnter(delay)
  return (
    <div
      style={{
        ...rise(p, 10),
        fontFamily: MONO,
        fontSize: 21,
        fontWeight: 500,
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: C.accent,
        marginBottom: 22
      }}
    >
      {children}
    </div>
  )
}

/** Padding shared by every scene. */
export function Stage({
  children,
  center = false
}: {
  readonly children: ReactNode
  readonly center?: boolean
}) {
  return (
    <AbsoluteFill
      style={{
        padding: '0 96px',
        justifyContent: 'center',
        alignItems: center ? 'center' : 'flex-start'
      }}
    >
      {children}
    </AbsoluteFill>
  )
}
