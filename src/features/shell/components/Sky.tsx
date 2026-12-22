'use client'

import type { ScenePicture } from '../scenes'
import { type Phase, WALK_PHASES } from '../sky'
import { useThemeState } from '../theme'
import { Stars } from './Stars'

/** Top band (buildPlan §7.2): the sky of the current walk painting by day, stars and moon by night. */
export function Sky({ pictures }: { readonly pictures: Record<Phase, ScenePicture> }) {
  const state = useThemeState()
  if (!state) return <div className="sky" aria-hidden="true" />
  const isWalk = WALK_PHASES.includes(state.scene)
  const picture = pictures[state.scene]

  return (
    <div className="sky" aria-hidden="true">
      <div className="sky-layer sky-day" data-on={isWalk}>
        {isWalk && <img src={picture.src} srcSet={picture.desktopSrcSet} sizes="100vw" alt="" />}
      </div>
      <div className="sky-layer sky-night" data-on={!isWalk}>
        {!isWalk && (
          <>
            <Stars />
            <div className="moon" />
          </>
        )}
      </div>
    </div>
  )
}
