import { linearTiming, TransitionSeries } from '@remotion/transitions'
import { fade } from '@remotion/transitions/fade'
import type { ReactNode } from 'react'
import { AbsoluteFill } from 'remotion'

import { Background, Progress } from './parts'
import {
  NumbersScene,
  OutroScene,
  ProblemScene,
  SiteDemo,
  StackScene,
  StepsScene,
  TerminalDemo,
  TitleScene
} from './scenes'
import { C, SANS } from './theme'
import { type SceneKind, scenesFor, TRANSITION } from './timeline'
import type { ReelData } from './types'

export type ReelProps = { readonly reel: ReelData }

function scene(kind: SceneKind, reel: ReelData): ReactNode {
  switch (kind) {
    case 'title':
      return <TitleScene reel={reel} />
    case 'problem':
      return <ProblemScene reel={reel} />
    case 'demo':
      if (reel.demo?.kind === 'site') return <SiteDemo {...reel.demo} />
      if (reel.demo?.kind === 'terminal') return <TerminalDemo lines={reel.demo.lines} />
      return null
    case 'steps':
      return <StepsScene reel={reel} />
    case 'numbers':
      return <NumbersScene reel={reel} />
    case 'stack':
      return <StackScene reel={reel} />
    case 'outro':
      return <OutroScene reel={reel} />
  }
}

/** A 10–15 second brand reel for one project, built only from its page's own facts. */
export function Reel({ reel }: ReelProps) {
  const children: ReactNode[] = []
  scenesFor(reel).forEach((s, i) => {
    if (i > 0) {
      children.push(
        <TransitionSeries.Transition
          key={`t${i}`}
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION })}
        />
      )
    }
    children.push(
      <TransitionSeries.Sequence key={s.kind} durationInFrames={s.frames} premountFor={15}>
        {scene(s.kind, reel)}
      </TransitionSeries.Sequence>
    )
  })
  return (
    <AbsoluteFill style={{ fontFamily: SANS, color: C.text }}>
      <Background />
      <TransitionSeries>{children}</TransitionSeries>
      <Progress />
    </AbsoluteFill>
  )
}
