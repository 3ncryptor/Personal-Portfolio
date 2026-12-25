import { Composition, Still } from 'remotion'

import { DEVSTACK_FRAMES } from './devstack-console'
import {
  AlgoLedgerPoster,
  AqiPoster,
  BlackBoxPoster,
  DevStackPoster,
  KestrelPoster,
  MailSenderPoster,
  POSTER_H,
  POSTER_W,
  type PosterProps,
  RishihoodPoster,
  RishiParikshaPoster
} from './posters'

import data from './data.json'
import { Reel } from './Reel'
import { FPS, HEIGHT, WIDTH } from './theme'
import { totalFrames } from './timeline'
import type { ReelData } from './types'

const reels = data as ReelData[]

/** Selected-work posters; a clip plays the poster's own screen (none until there is footage). */
const POSTERS: {
  slug: string
  component: React.ComponentType<PosterProps>
  clipFrames?: number
}[] = [
  { slug: 'devstack', component: DevStackPoster, clipFrames: DEVSTACK_FRAMES },
  { slug: 'kestrel', component: KestrelPoster, clipFrames: 266 },
  { slug: 'rishihood-website', component: RishihoodPoster, clipFrames: 245 },
  { slug: 'rishi-pariksha', component: RishiParikshaPoster },
  { slug: 'algoledger', component: AlgoLedgerPoster },
  { slug: 'blackbox', component: BlackBoxPoster },
  { slug: 'mailsender', component: MailSenderPoster },
  { slug: 'india-aqi-forecasting', component: AqiPoster }
]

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
      {POSTERS.map((p) => (
        <Still
          key={`cover-${p.slug}`}
          id={`cover-${p.slug}`}
          component={p.component}
          width={POSTER_W}
          height={POSTER_H}
          defaultProps={{ live: false }}
        />
      ))}
      {POSTERS.flatMap((p) =>
        p.clipFrames
          ? [
              <Composition
                key={`clip-${p.slug}`}
                id={`clip-${p.slug}`}
                component={p.component}
                durationInFrames={p.clipFrames}
                fps={FPS}
                width={POSTER_W}
                height={POSTER_H}
                defaultProps={{ live: true }}
              />
            ]
          : []
      )}
    </>
  )
}
