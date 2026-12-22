import { Composition } from 'remotion'

import data from './data.json'
import { Reel } from './Reel'
import { FPS, HEIGHT, WIDTH } from './theme'
import { totalFrames } from './timeline'
import type { ReelData } from './types'

const reels = data as ReelData[]

export function Root() {
  return (
    <>
      {reels.map((reel) => (
        <Composition
          key={reel.slug}
          id={reel.slug}
          component={Reel}
          durationInFrames={totalFrames(reel)}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          defaultProps={{ reel }}
        />
      ))}
    </>
  )
}
