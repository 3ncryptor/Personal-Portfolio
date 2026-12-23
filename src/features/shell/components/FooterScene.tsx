'use client'

import { useEffect, useState } from 'react'

import type { ScenePicture } from '../scenes'
import type { Phase } from '../sky'
import { useThemeState } from '../theme'
import { SceneHotspots } from './SceneHotspots'

function Picture({ picture }: { readonly picture: ScenePicture }) {
  return (
    <picture>
      <source media="(max-width: 640px)" srcSet={picture.phoneSrcSet} sizes="100vw" />
      <img
        src={picture.src}
        srcSet={picture.desktopSrcSet}
        sizes="100vw"
        width={picture.width}
        height={picture.height}
        alt={picture.alt}
        loading="lazy"
        decoding="async"
      />
    </picture>
  )
}

/**
 * The time-of-day painting (buildPlan §8.8). Two stacked layers: the new scene fades in over the
 * old one (1.5 s, ambient). Only the current scene is ever requested. Things in it can be hovered.
 */
export function FooterScene({
  pictures,
  reading
}: {
  readonly pictures: Record<Phase, ScenePicture>
  readonly reading: string | null
}) {
  const state = useThemeState()
  const [layers, setLayers] = useState<{ current: Phase; previous: Phase | null } | null>(null)

  useEffect(() => {
    if (!state) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setLayers((prev) =>
      prev?.current === state.scene
        ? prev
        : { current: state.scene, previous: prev && !reduce ? prev.current : null }
    )
  }, [state])

  // drop the old painting once its fade-out ends, so only one image stays in the page
  const dropPrevious = () => setLayers((prev) => (prev ? { ...prev, previous: null } : prev))

  if (!layers) return <div className="foot-art" />
  return (
    <div className="foot-art">
      {layers.previous && (
        <div
          key={`prev-${layers.previous}`}
          className="foot-layer"
          data-leaving="true"
          onAnimationEnd={dropPrevious}
        >
          <Picture picture={pictures[layers.previous]} />
        </div>
      )}
      <div key={layers.current} className="foot-layer foot-current">
        <Picture picture={pictures[layers.current]} />
      </div>
      <SceneHotspots phase={layers.current} reading={reading} />
    </div>
  )
}
