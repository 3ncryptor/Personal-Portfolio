import { useId } from 'react'

/**
 * The lone walker, drawn after the man on the bench in the footer painting: short dark hair,
 * a black jacket with its collar up, dark jeans, brown hiking boots, wired earbuds, a kulhad.
 *
 * It is rigged like a Blender armature. Every bone is a group that rotates about its joint, and
 * children ride on their parents:
 *   root (bob, sit) → legs: hip → knee → ankle → toe
 *                   → lean (torso) → neck → head
 *                                  → shoulder → elbow → wrist (both arms)
 *                                  → earphone wire (follow-through)
 * The poses (walk, stand, sip, cheers, sit) are only rotations of those bones, set in walker.css
 * from `data-pose`. Colours are CSS variables, so night can relight him. `.w-tap` is an invisible
 * hit area over his upper body; only the bottom walker turns it on (easter.css).
 * Coordinates are in a 100 × 200 box, facing right; the soles stand on y = 196.
 */
export function WalkerFigure({ width }: { readonly width: number }) {
  const uid = useId().replace(/:/g, '')
  const ids: Ids = {
    jacket: `${uid}-jacket`,
    jeans: `${uid}-jeans`,
    skin: `${uid}-skin`,
    boot: `${uid}-boot`,
    clay: `${uid}-clay`,
    shadow: `${uid}-shadow`,
    glow: `${uid}-glow`
  }
  const far: Ids = {
    ...ids,
    jacket: `${ids.jacket}-far`,
    jeans: `${ids.jeans}-far`,
    skin: `${ids.skin}-far`,
    boot: `${ids.boot}-far`
  }
  return (
    <svg
      className="w-figure"
      viewBox="0 0 100 200"
      width={width}
      height={width * 2}
      aria-hidden="true"
    >
      <Gradients ids={ids} />
      <Gradients ids={far} far />
      <ellipse className="w-ground" cx="55" cy="196.6" rx="17" ry="2.4" fill={url(ids.shadow)} />
      <g className="w-whole">
        <Leg ids={far} side="back" />
        <g className="w-lean">
          <FarArm ids={far} />
        </g>
        <Leg ids={ids} side="front" />
        <g className="w-lean">
          <Torso ids={ids} />
          <NearArm ids={ids} />
          {/* asleep on the dock (sit-doze only) */}
          <g className="w-zzz">
            <text x="66" y="12">
              z
            </text>
            <text x="72" y="5">
              z
            </text>
            <text x="79" y="-3">
              z
            </text>
          </g>
          {/* head, torso and kulhad answer a tap (the bottom walker only); the legs never do,
              so the dock's buttons under his boots stay usable */}
          <rect className="w-tap" x="36" y="2" width="52" height="98" fill="transparent" />
        </g>
      </g>
    </svg>
  )
}

interface Ids {
  readonly jacket: string
  readonly jeans: string
  readonly skin: string
  readonly boot: string
  readonly clay: string
  readonly shadow: string
  readonly glow: string
}

const url = (id: string) => `url(#${id})`

/**
 * Light comes from the front and above: the back of every form is the darker side. The far-side
 * set (`far`) is the same materials in shadow, for the far arm and leg.
 */
function Gradients({ ids, far = false }: { readonly ids: Ids; readonly far?: boolean }) {
  return (
    <defs className={far ? 'w-far-grads' : undefined}>
      <linearGradient id={ids.jacket} x1="40" x2="63" y1="0" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" className="w-s-jacket-lo" />
        <stop offset="0.55" className="w-s-jacket-mid" />
        <stop offset="1" className="w-s-jacket-hi" />
      </linearGradient>
      <linearGradient id={ids.jeans} x1="43" x2="61" y1="0" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" className="w-s-jeans-lo" />
        <stop offset="0.5" className="w-s-jeans-mid" />
        <stop offset="1" className="w-s-jeans-hi" />
      </linearGradient>
      <linearGradient id={ids.skin} x1="42" x2="66" y1="0" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" className="w-s-skin-lo" />
        <stop offset="1" className="w-s-skin-hi" />
      </linearGradient>
      <linearGradient id={ids.boot} x1="0" x2="0" y1="182" y2="196" gradientUnits="userSpaceOnUse">
        <stop offset="0" className="w-s-boot-hi" />
        <stop offset="1" className="w-s-boot-lo" />
      </linearGradient>
      {!far && (
        <>
          <linearGradient
            id={ids.clay}
            x1="68"
            x2="85"
            y1="0"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" className="w-s-clay-lo" />
            <stop offset="0.62" className="w-s-clay-hi" />
            <stop offset="1" className="w-s-clay-lo" />
          </linearGradient>
          <radialGradient id={ids.shadow}>
            <stop offset="0" className="w-s-shadow" stopOpacity="0.28" />
            <stop offset="1" className="w-s-shadow" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={ids.glow}>
            <stop offset="0" className="w-s-glow" stopOpacity="0.5" />
            <stop offset="1" className="w-s-glow" stopOpacity="0" />
          </radialGradient>
        </>
      )}
    </defs>
  )
}

/** Hip → knee → ankle → toe. The far leg is the same leg, drawn with the far-side gradients. */
function Leg({ ids, side }: { readonly ids: Ids; readonly side: 'front' | 'back' }) {
  return (
    <g className={`w-leg w-leg-${side}`}>
      <path
        fill={url(ids.jeans)}
        d="M42.8 95 C42.6 110 44.6 128 46.2 145 L57.6 145 C58.4 128 60.6 112 60.4 95 Z"
      />
      <path className="w-thread" d="M51.6 101 C51.6 116 52 132 52.2 144" />
      <path className="w-jeans-crease" d="M56 98.4 C57.6 101.6 59.4 102.6 60.4 102.8" />
      <g className="w-shin">
        <circle fill={url(ids.jeans)} cx="51.9" cy="145" r="5.8" />
        <path
          fill={url(ids.jeans)}
          d="M46.2 144 C44.6 152 44.8 161 46.2 169 C47 175 47.4 180 47.2 184.6 L56.4 184.6 C56.6 176 57 166 57.6 156 C57.8 151 57.8 147 57.6 144 Z"
        />
        <path className="w-jeans-fold" d="M53.8 141 C55.4 142 56.6 143.4 57.2 145.4" />
        <path className="w-jeans-crease" d="M46.8 147.4 C48 146.6 49.4 146.6 50.6 147.4" />
        <path className="w-thread" d="M52 147 C52.2 160 51.8 172 51.6 180" />
        <path className="w-jeans-hem" d="M46.6 179 L56.8 179 L57.4 185.6 L46.2 185.6 Z" />
        <path className="w-jeans-fold" d="M47.4 181.6 C50 180.8 53 181.4 56.6 180.8" />
        <g className="w-foot">
          <path
            fill={url(ids.boot)}
            d="M46.2 182 L56.6 182 L57.6 187 C59 188 59.6 189 59.6 190 L59.6 196 L45.4 196 C44.8 190.6 45.2 186 46.2 182 Z"
          />
          <path className="w-boot-collar" d="M46 182.2 L56.8 182.2 L56.9 184.6 L45.8 184.6 Z" />
          <path className="w-sole" d="M45.3 193.4 L60 193.4 L60 196.3 L45.4 196.3 Z" />
          <path
            className="w-lace"
            d="M56.2 185 L58.2 184.4 M56.8 186.6 L58.9 186 M57.6 188.2 L59.6 187.6"
          />
          <g className="w-toe">
            <path
              fill={url(ids.boot)}
              d="M57.8 187 C61 188 65 188.6 67.4 190 C68.8 190.8 69 192.6 68.6 194 L68.4 196 L58.6 196 L58.6 187.6 Z"
            />
            <path className="w-boot-seam" d="M62.6 188.6 C63.4 190.6 63.4 192.4 62.8 193.4" />
            <path className="w-boot-shine" d="M63.6 189 C65.6 189.4 67 190 67.8 191.2" />
            <path
              className="w-sole"
              d="M58.6 193.4 L68.8 193.4 C68.8 194.6 68.6 195.6 68.4 196.3 L58.6 196.3 Z"
            />
            <path
              className="w-tread"
              d="M60.4 196.3 L60.4 195.2 M62.6 196.3 L62.6 195.2 M64.8 196.3 L64.8 195.2 M67 196.3 L67 195.2"
            />
          </g>
        </g>
      </g>
    </g>
  )
}

/** The far arm swings free: shoulder → elbow → wrist, a loose fist at the end. */
function FarArm({ ids }: { readonly ids: Ids }) {
  return (
    <g className="w-arm-far">
      <path
        fill={url(ids.jacket)}
        d="M45.6 45 C44.4 55 45 66 46 76 L55 76 C56 66 57.2 55 56.6 45 Z"
      />
      <g className="w-forearm-far">
        <circle fill={url(ids.jacket)} cx="50.5" cy="75.4" r="4.6" />
        <path
          fill={url(ids.jacket)}
          d="M46.2 74 L54.8 74 C54.4 83 53.6 91 53 97 L47.4 97 C47.2 91 46.8 83 46.2 74 Z"
        />
        <path className="w-cuff" d="M47.2 94.4 L53.2 94.4 L53 98.6 L47.4 98.6 Z" />
        <g className="w-hand-far">
          <path
            fill={url(ids.skin)}
            d="M47.4 98 C46.6 101 46.8 105 48.4 107.4 C50 108.8 52.6 108.4 53.6 106.4 C54.4 103.6 54 100.4 53 98 Z"
          />
          <path fill={url(ids.skin)} d="M52.8 100 C55 100.6 55.6 103 54.4 104.8 L52.6 103.6 Z" />
          <path className="w-skin-line" d="M48 104.6 C49.6 105.4 51.4 105.4 52.8 104.6" />
        </g>
      </g>
    </g>
  )
}

/** Jacket, collar, neck, head and the earphone wire. */
function Torso({ ids }: { readonly ids: Ids }) {
  return (
    <g className="w-torso">
      <path
        fill={url(ids.jacket)}
        d="M43.4 38 C40.2 41.2 39 48 39.8 56 C39.8 70 40.4 86 41.4 100.6 L61.6 100.6 C61.4 90 61.4 80 62 70 C62.8 60 63.4 50 60.4 41.6 C58.8 39.6 56 38.4 52 38 Z"
      />
      <path className="w-jacket-line" d="M48.6 52 C48 66 48.4 84 49.4 94" />
      <path className="w-jacket-line" d="M47 40.4 C47.4 44 47.8 46.4 48.6 48.4" />
      <path className="w-zip" d="M61 43 C62.4 52 62.2 64 61.4 76 C61 86 61.2 94 61.4 100" />
      <path className="w-jacket-line" d="M53.4 58.4 L59.6 56.6" />
      <path className="w-jacket-line" d="M49.6 82.4 L59.8 81.4" />
      <path className="w-jacket-line w-wrinkle" d="M43.6 88.4 C46.8 87.2 50 87.6 52.4 88.8" />
      <path className="w-hem" d="M41.2 94.8 L61.6 94.8 L61.7 100.8 L41.4 100.8 Z" />
      <path
        className="w-rib"
        d="M43 95.2 L43 100.4 M45 95.2 L45 100.4 M47 95.2 L47 100.4 M49 95.2 L49 100.4 M51 95.2 L51 100.4 M53 95.2 L53 100.4 M55 95.2 L55 100.4 M57 95.2 L57 100.4 M59 95.2 L59 100.4"
      />
      <path className="w-sheen" d="M49.6 41.4 C53.6 41.4 57.4 43 59.6 46.4" />
      <path className="w-sheen w-sheen-soft" d="M61 52 C61.8 60 61.6 68 61 74" />
      <path className="w-sheen w-sheen-soft" d="M41.4 50 C41 60 41.2 72 41.8 84" />
      <g className="w-head">
        <path fill={url(ids.skin)} d="M47 30 L56 30 L56.4 39 L46.8 39 Z" />
        <path
          fill={url(ids.skin)}
          d="M44 30 C40.5 24 41 13 48 9.5 C54 6.6 61 9.4 62.4 16.6 L62.8 19.6 C64 21.8 65.4 24 65.6 25.4 C65.6 26.4 64 26.8 62.8 27 C63.4 28 63.2 29 62.8 29.6 C63.2 30.4 63 31.4 62.2 32.2 C61.6 34.4 59.4 35.4 56.6 35.4 C53.4 35.4 50.4 34.6 48.4 33.6 Z"
        />
        <path className="w-skin-line w-jaw" d="M48.6 33.6 C52 35.2 57 35.6 60.6 34" />
        <path className="w-skin-line" d="M63.2 25.6 Q62.4 26.4 63 26.9" />
        <path className="w-skin-line" d="M61.4 30 L63 29.9" />
        <path
          className="w-ear"
          d="M48.2 20.4 C50.6 19.6 52.6 21.4 52.4 24.4 C52.2 27 50.4 28.6 48.6 27.8 C47.6 26 47.6 22.4 48.2 20.4 Z"
        />
        <path className="w-skin-line" d="M49.4 22 C50.8 22.4 51.2 24.4 50.4 25.8" />
        <path className="w-eye" d="M58.6 21.3 Q60 20.6 61.2 21.4" />
        <circle className="w-pupil" cx="60.2" cy="21.7" r="0.6" />
        <path className="w-brow" d="M57.4 18.6 Q60 17.3 62.2 18.4" />
        <path
          className="w-hair"
          d="M42.6 25 C40 17 42.6 9.4 49 7 C54.6 5 60.8 6.6 63.4 11.6 C64.2 13.4 63.8 15.4 62.6 16.4 C61 14.6 58.6 14.2 56.6 15.4 C55.4 13.8 53 13.4 51.6 14.8 C51 17.4 50.2 19.6 48.4 20.6 C47.8 22.6 46.8 24.6 45.2 26.2 Z"
        />
        <path
          className="w-hair"
          d="M45.4 9.6 C48.4 4.4 55.6 2.8 60.8 5.4 C64 7 65.6 10 64.8 13.2 C63.4 11.4 61 10.6 58.6 11.2 C56 9.6 52 9.4 49.4 10.8 Z"
        />
        <path className="w-hair-shine" d="M46.6 10.8 C50.6 8.6 55.8 8.6 59.6 10.8" />
        <path className="w-hair-shine" d="M49 6.8 C53 4.8 58 4.8 62 7" />
        <path className="w-hair-shine" d="M44.2 14.6 C45.4 12.8 47 11.8 48.8 11.4" />
        <path className="w-hair" d="M50.4 15.6 C50.6 17.4 50.8 18.8 51.4 20 L52.2 15.4 Z" />
        {/* a short beard along the jaw, a moustache, sideburns joining them */}
        <path className="w-beard" d="M52.6 19 C53.2 19 53.6 19.2 53.7 19.6 L53.5 27 L52.5 27.6 Z" />
        <path
          className="w-beard"
          d="M52 26.4 C52.4 30.4 54.6 33.8 57.4 35 C59.8 35.8 61.6 35 62.4 32.8 C62.9 31.8 62.9 30.8 62.5 30.4 L61.1 30.6 C60.1 31.9 58.6 32.4 57 32.1 C55.2 31.7 54 30.2 53.4 27.8 Z"
        />
        <path
          className="w-beard"
          d="M60.2 28.4 C61.2 27.7 62.8 27.9 63.6 28.6 L63.2 29.3 C62.2 29 61.3 29.1 60.6 29.5 Z"
        />
        <path
          className="w-beard-grain"
          d="M54.6 30.6 L55 31.4 M56.4 32.6 L56.8 33.4 M58.6 33.2 L58.8 34 M60.6 32.6 L60.8 33.4"
        />
        {/* the earbud, its stem, and the wire running down into the collar */}
        <circle className="w-bud" cx="50.4" cy="24.4" r="1.7" />
        <path className="w-wire" d="M50.6 25.8 L51.2 29.4 C52.2 32.4 53.6 34.4 55.6 36.4" />
        {/* night only: breath in the cold air */}
        <g className="w-breath">
          <circle cx="66.6" cy="28.6" r="1.6" />
          <circle cx="69.6" cy="27.6" r="2.3" />
          <circle cx="73.6" cy="26.8" r="3" />
        </g>
      </g>
      {/* collar up, round the neck */}
      <path
        fill={url(ids.jacket)}
        d="M43.4 33.8 C47.6 32.2 53.4 32.8 58.4 35.6 L59.4 42.4 C53.6 40.2 47.6 39.8 43 42 Z"
      />
      <path className="w-collar-edge" d="M44.2 34.6 C48 33.2 53 33.6 57.8 36.2" />
      {/* the mullet: long at the back, resting on the collar */}
      <g className="w-head">
        <path
          className="w-hair"
          d="M45.2 12.6 C41.8 16.4 40.8 22.4 41.4 28 C41.6 32 40.6 35.6 39 38.6 C40.8 38.4 42.2 37.8 43.2 36.8 C43.2 38.6 43.8 40 45 40.8 C45.4 38.8 46.2 37.2 47.4 36 C48 33.6 47.8 30.4 48 28.2 C47.2 25.4 47 22.4 47.6 19.8 Z"
        />
        <path className="w-hair-shine" d="M43.4 18 C42.4 22 42.4 27 43 31.4" />
        <path
          className="w-hair-shine w-strand"
          d="M44.6 31 C44.4 34 43.8 36.4 42.6 38.2 M46.4 31.6 C46.4 34.4 46 36.6 45.2 38.6"
        />
      </g>
      <path className="w-jacket-line" d="M43.2 41.4 C47.6 39.6 53.4 40 59.2 42.2" />
      {/* the wire comes out of the collar and down the front, into the pocket */}
      <g className="w-wire-swing">
        <path
          className="w-wire"
          d="M59.2 42.4 C62.8 50 63.6 60 62.4 70 C61.8 75 60.4 79 59.4 81.8"
        />
      </g>
    </g>
  )
}

/** The near arm holds the kulhad: shoulder → elbow → wrist; the wrist keeps it level. */
function NearArm({ ids }: { readonly ids: Ids }) {
  return (
    <g className="w-arm">
      <path
        fill={url(ids.jacket)}
        className="w-sleeve"
        d="M45.8 45 C45 55 45.4 66 46 76.4 L55.2 76.4 C56 66 57.4 55 56.8 45 Z"
      />
      <path className="w-sheen" d="M49 46.4 C52 46.2 54.6 47.4 56 49.6" />
      <path className="w-jacket-line w-wrinkle" d="M47.4 69.6 C49 70.6 51 70.6 52.8 69.8" />
      <path className="w-jacket-line w-wrinkle" d="M47 66.4 C48.6 67.2 50.2 67.2 51.6 66.6" />
      <g className="w-forearm">
        <circle fill={url(ids.jacket)} className="w-sleeve" cx="50.6" cy="75.4" r="4.7" />
        <path
          fill={url(ids.jacket)}
          className="w-sleeve"
          d="M48.7 71.3 C56 68.4 63 65.6 70.1 62.9 L72.7 68.7 C65.6 72.4 59 75.8 52.5 79.5 C49.4 79.6 47.6 75.6 48.7 71.3 Z"
        />
        <path className="w-sheen w-sheen-soft" d="M52 72 C57 70 62 68 67 66.2" />
        <path className="w-cuff" d="M67.3 64.2 L70.1 62.9 L72.7 68.7 L69.9 70 Z" />
        <g className="w-hand">
          {/* night only: the chai's warmth */}
          <circle className="w-glow" cx="76.5" cy="60" r="18" fill={url(ids.glow)} />
          <path fill={url(ids.skin)} d="M67 58.6 C66 62.6 66.8 66.8 69.4 69 L71.2 66 L70.2 58 Z" />
          <path
            fill={url(ids.clay)}
            d="M68.6 51.4 C68.4 57 69.6 64 71.4 69 C73.4 70.4 79.6 70.4 81.6 69 C83.4 64 84.6 57 84.4 51.4 Z"
          />
          <path className="w-clay-ridge" d="M69.2 56 C73 57 80 57 83.8 56" />
          <path className="w-clay-ridge" d="M70 62 C74 63 79 63 83 62" />
          <path className="w-clay-ridge" d="M71.6 68.4 C74 69.4 79 69.4 81.4 68.4" />
          <path className="w-clay-shine" d="M80.4 53.4 C81.4 57 81.2 62 80 66" />
          <ellipse className="w-clay-rim" cx="76.5" cy="51.4" rx="7.9" ry="1.5" />
          <ellipse className="w-chai" cx="76.5" cy="51.5" rx="6.5" ry="0.9" />
          {/* fingers round the near side of the cup, thumb over the rim */}
          <path
            className="w-finger-edge"
            d="M68.4 57.8 L74.4 57.4 M68.6 60.8 L75.2 60.6 M69 63.8 L75 63.8 M69.8 66.6 L73.8 66.8"
          />
          <path
            className="w-finger"
            d="M68.4 57.8 L74.4 57.4 M68.6 60.8 L75.2 60.6 M69 63.8 L75 63.8 M69.8 66.6 L73.8 66.8"
          />
          <path className="w-thumb" d="M69.4 55.8 C70.6 53.6 72.4 53 73.8 53.8" />
          <g className="w-steam">
            <path d="M73.4 48.6 C71.8 45.6 75 43 73.4 39.6 C72.2 37.4 74 35.6 73.4 33.4" />
            <path d="M76.8 48.6 C75.2 45.2 78.4 42.6 76.8 39 C75.6 36.6 77.4 34.6 76.8 32" />
            <path d="M80.2 48.6 C78.6 45.8 81.6 43.4 80.2 40.6 C79.2 38.6 80.6 37 80.2 35" />
          </g>
        </g>
      </g>
    </g>
  )
}
