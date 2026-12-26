/** The lone walker's route for one trip across the screen (LoneWalker.tsx). Pure, so it is tested. */

export type Pose =
  | 'walk'
  | 'stand'
  | 'sip'
  | 'cheers'
  | 'sit'
  | 'sit-sip'
  | 'sit-doze'
  | 'sit-wake'
  | 'crouch'
  | 'jump'

export type Step =
  | { readonly kind: 'walk'; readonly to: number }
  | { readonly kind: 'hop'; readonly to: number; readonly lift: number }
  | { readonly kind: 'pause'; readonly pose: Pose; readonly ms: number }

export interface WalkInput {
  readonly viewport: number
  readonly figure: number
  /** The dock's edges, and how high its top is above where he normally walks. */
  readonly dock: { readonly left: number; readonly right: number; readonly lift: number } | null
  readonly random: () => number
  /** The page has been left alone: he sits on the dock and nods off until someone moves. */
  readonly doze?: boolean
}

/** How often he sits on the end of the dock for a few sips instead of just crossing it. */
const SIT_CHANCE = 0.6
const SIP_MS = 1300
const HOP_REACH = 22
/** Knees bend before the spring, and again to take the landing. */
const CROUCH_MS = 200
const LAND_MS = 170
/**
 * Sitting, his knees are this far (in figure widths) from his left edge. He sits so the knees are
 * this many px inside the dock's right end, over its rounded end, with the boots hanging off it.
 */
const KNEE_REACH = 0.97
const KNEE_INSET = 8
/** Asleep until woken: LoneWalker ends this pause on the next input, not on a timer. */
export const UNTIL_WOKEN = Number.POSITIVE_INFINITY
const WAKE_MS = 650

/** Crouch, spring, land: one jump, up onto the dock or back down. */
function jump(to: number, lift: number): Step[] {
  return [
    { kind: 'pause', pose: 'crouch', ms: CROUCH_MS },
    { kind: 'hop', to, lift },
    { kind: 'pause', pose: 'crouch', ms: LAND_MS }
  ]
}

/**
 * Left to right, always. Without a dock (or a dock too narrow to stand on) he walks across and
 * stops once for a sip. With one, he jumps up at its left end, walks along it, sometimes sits on
 * its right end with his legs over the edge for a few sips, and jumps down past it. When `doze`
 * is set he always sits, and falls asleep there until woken.
 */
export function planWalk({ viewport, figure, dock, random, doze = false }: WalkInput): Step[] {
  const exit = viewport + figure
  if (!dock || dock.right - dock.left < figure * 3) {
    const stop = viewport * (0.3 + random() * 0.4)
    return [
      { kind: 'walk', to: stop },
      { kind: 'pause', pose: 'sip', ms: SIP_MS },
      { kind: 'walk', to: exit }
    ]
  }
  const up = dock.left - figure - HOP_REACH / 2
  const onLeft = dock.left - figure / 4
  const onRight = dock.right - figure * 0.75
  const edge = dock.right - KNEE_INSET - figure * KNEE_REACH
  const down = dock.right + HOP_REACH / 2
  const nap: Step[] = [
    { kind: 'pause', pose: 'sit-sip', ms: SIP_MS },
    { kind: 'pause', pose: 'sit', ms: 1400 },
    { kind: 'pause', pose: 'sit-doze', ms: UNTIL_WOKEN },
    { kind: 'pause', pose: 'sit-wake', ms: WAKE_MS },
    { kind: 'pause', pose: 'sit', ms: 700 },
    { kind: 'pause', pose: 'sit-sip', ms: SIP_MS },
    { kind: 'pause', pose: 'stand', ms: 450 }
  ]
  const visit: Step[] = doze
    ? [{ kind: 'walk', to: edge }, ...nap]
    : random() < SIT_CHANCE
      ? [
          { kind: 'walk', to: edge },
          { kind: 'pause', pose: 'sit', ms: 1600 },
          { kind: 'pause', pose: 'sit-sip', ms: SIP_MS },
          { kind: 'pause', pose: 'sit', ms: 2200 },
          { kind: 'pause', pose: 'sit-sip', ms: SIP_MS },
          { kind: 'pause', pose: 'sit', ms: 1200 },
          { kind: 'pause', pose: 'stand', ms: 450 }
        ]
      : []
  return [
    { kind: 'walk', to: up },
    ...jump(onLeft, dock.lift),
    ...visit,
    { kind: 'walk', to: onRight },
    ...jump(down, 0),
    { kind: 'walk', to: exit }
  ]
}
