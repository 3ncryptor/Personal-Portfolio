import type { ReelData } from './types'

/** Scene order and lengths (frames at 30 fps). Scenes with nothing true to show are left out. */
export type SceneKind = 'title' | 'problem' | 'demo' | 'steps' | 'numbers' | 'stack' | 'outro'

export const TRANSITION = 12

const LENGTH: Record<SceneKind, number> = {
  title: 78,
  problem: 84,
  demo: 105,
  steps: 99,
  numbers: 84,
  stack: 66,
  outro: 66
}

export function scenesFor(reel: ReelData): { kind: SceneKind; frames: number }[] {
  const kinds: SceneKind[] = ['title']
  if (reel.problem) kinds.push('problem')
  if (reel.demo) kinds.push('demo')
  if (reel.steps.length >= 2) kinds.push('steps')
  kinds.push(reel.metrics.length > 0 ? 'numbers' : 'stack')
  kinds.push('outro')
  return kinds.map((kind) => ({ kind, frames: LENGTH[kind] }))
}

export function totalFrames(reel: ReelData): number {
  const scenes = scenesFor(reel)
  return scenes.reduce((sum, s) => sum + s.frames, 0) - TRANSITION * (scenes.length - 1)
}
