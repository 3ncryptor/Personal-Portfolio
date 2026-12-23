import { loadVariableFont as loadArchivo } from '@remotion/google-fonts/Archivo'
import { loadFont as loadGeistMono } from '@remotion/google-fonts/GeistMono'
import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from 'remotion'

import { CONSOLE_DONE, ConsoleScreen } from './devstack-console'
import { SANS } from './theme'

/**
 * Selected-work posters (16:10, designed at 1600×1000, stills rendered at 1.5×). Each project gets
 * its own world, in the spirit of a product key visual: its own colours, its own composition,
 * real screens only. With `live`, the poster's screen plays (the hover clip); without, it is frozen.
 */
export const POSTER_W = 1600
export const POSTER_H = 1000

export type PosterProps = { readonly live: boolean }

const ARCHIVO = loadArchivo('normal', { subsets: ['latin'] }).fontFamily
const GEIST_MONO = loadGeistMono('normal', {
  weights: ['400', '500'],
  subsets: ['latin']
}).fontFamily

const fill: CSSProperties = { width: '100%', height: '100%', objectFit: 'cover', display: 'block' }

function Shot({
  src,
  video,
  style
}: {
  readonly src: string
  readonly video?: string | false
  readonly style?: CSSProperties
}) {
  return video ? (
    <OffthreadVideo src={staticFile(video)} muted style={{ ...fill, ...style }} />
  ) : (
    <Img src={staticFile(src)} style={{ ...fill, ...style }} />
  )
}

function Dots({
  colors = ['#ff5f57', '#febc2e', '#28c840']
}: {
  readonly colors?: readonly string[]
}) {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      {colors.map((c, i) => (
        <div key={i} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
      ))}
    </div>
  )
}

/* ---------------------------------------------------------------- DevStack ---------- */

const DS_GREEN = '#4ade80'
const DS_TILE: CSSProperties = {
  position: 'absolute',
  borderRadius: 20,
  background: '#0b0d0b',
  boxShadow: '0 0 0 1px #1d2620, 0 30px 60px rgba(0,0,0,0.5)',
  overflow: 'hidden'
}

const APP_TS = [
  ['k', 'export function '],
  ['f', 'createApp'],
  ['p', '(deps: AppDeps): Express {'],
  ['n', ''],
  ['p', '  const app = express()'],
  ['c', "  app.disable('x-powered-by')"],
  ['n', ''],
  ['m', '  // request id, logging, security, routes'],
  ['p', '  app.use(requestId(deps.logger))'],
  ['p', '  app.use(helmetMiddleware)'],
  ['p', '  app.use(corsMiddleware)'],
  ['p', '  app.use(apiRateLimiter)'],
  ['p', '  app.use(createHealthRouter(deps.readinessChecks))'],
  ['p', '}']
] as const

const CODE_COLOR = {
  k: '#c792ea',
  f: DS_GREEN,
  p: '#d6dbd6',
  c: '#d6dbd6',
  m: '#5f6b62',
  n: '#d6dbd6'
}

function CodeTile() {
  // the first two entries share a line: "export function createApp(...)"
  const lines: ReactNode[] = []
  lines.push(
    <div key="sig">
      <span style={{ color: CODE_COLOR.k }}>{APP_TS[0][1]}</span>
      <span style={{ color: CODE_COLOR.f }}>{APP_TS[1][1]}</span>
      <span style={{ color: CODE_COLOR.p }}>{APP_TS[2][1]}</span>
    </div>
  )
  APP_TS.slice(3).forEach(([tone, text], i) =>
    lines.push(
      <div key={i} style={{ color: CODE_COLOR[tone] }}>
        {text || ' '}
      </div>
    )
  )
  return (
    <div style={{ ...DS_TILE, left: 1018, top: 300, width: 502, height: 384 }}>
      <div
        style={{ padding: '18px 22px', fontFamily: GEIST_MONO, fontSize: 13.5, color: '#5f6b62' }}
      >
        apps/api/src/app.ts
      </div>
      <div
        style={{
          padding: '0 22px',
          fontFamily: GEIST_MONO,
          fontSize: 14.5,
          lineHeight: 1.62,
          whiteSpace: 'pre'
        }}
      >
        {lines}
      </div>
    </div>
  )
}

const CHECKS = ['lint', 'format', 'typecheck', 'test', 'build', 'boot + /health']

export function DevStackPoster({ live }: PosterProps) {
  return (
    <AbsoluteFill
      style={{
        background: '#040504',
        backgroundImage: [
          `radial-gradient(ellipse 60% 55% at 85% 105%, ${DS_GREEN}33 0%, transparent 70%)`,
          'linear-gradient(#ffffff08 1px, transparent 1px)',
          'linear-gradient(90deg, #ffffff08 1px, transparent 1px)'
        ].join(', '),
        backgroundSize: '100% 100%, 40px 40px, 40px 40px',
        fontFamily: SANS
      }}
    >
      {/* the project's own line, from its website */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          top: 74,
          fontFamily: ARCHIVO,
          fontVariationSettings: "'wdth' 125, 'wght' 900",
          fontSize: 76,
          lineHeight: 0.98,
          letterSpacing: '-0.01em',
          textTransform: 'uppercase',
          color: '#f2f5f2'
        }}
      >
        Every new project:
        <br />
        <span style={{ color: DS_GREEN }}>Hours</span> of wiring.
      </div>
      <div
        style={{
          position: 'absolute',
          right: 80,
          top: 84,
          fontFamily: GEIST_MONO,
          fontSize: 17,
          color: '#7d897f',
          textAlign: 'right',
          lineHeight: 1.6
        }}
      >
        npx create-devstack-app
        <br />
        <span style={{ color: DS_GREEN }}>one command</span>
      </div>

      {/* the run: plays in the clip */}
      <div
        style={{ ...DS_TILE, left: 80, top: 300, width: 912, height: 620, background: '#0a0c0a' }}
      >
        <div
          style={{
            height: 44,
            display: 'flex',
            alignItems: 'center',
            padding: '0 18px',
            background: '#111511'
          }}
        >
          <Dots />
          <div
            style={{
              flex: 1,
              textAlign: 'center',
              fontFamily: GEIST_MONO,
              fontSize: 14,
              color: '#6f7b71',
              marginRight: 52
            }}
          >
            zsh · ~/code
          </div>
        </div>
        <div style={{ padding: '18px 24px' }}>
          <ConsoleScreen at={live ? undefined : CONSOLE_DONE} font={16.5} visible={18} />
        </div>
      </div>

      <CodeTile />

      <div
        style={{
          ...DS_TILE,
          left: 1018,
          top: 708,
          width: 240,
          height: 212,
          padding: 24,
          boxSizing: 'border-box'
        }}
      >
        <div
          style={{
            fontFamily: ARCHIVO,
            fontVariationSettings: "'wdth' 125, 'wght' 900",
            fontSize: 88,
            lineHeight: 1,
            color: DS_GREEN
          }}
        >
          55
        </div>
        <div style={{ marginTop: 12, fontFamily: GEIST_MONO, fontSize: 15, color: '#9aa69c' }}>
          modules, one registry
        </div>
      </div>
      <div
        style={{
          ...DS_TILE,
          left: 1280,
          top: 708,
          width: 240,
          height: 212,
          padding: '20px 22px',
          boxSizing: 'border-box'
        }}
      >
        {CHECKS.map((c) => (
          <div
            key={c}
            style={{ fontFamily: GEIST_MONO, fontSize: 15.5, lineHeight: 1.72, color: '#d6dbd6' }}
          >
            <span style={{ color: DS_GREEN }}>✓ </span>
            {c}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  )
}

/* ---------------------------------------------------------------- Kestrel ---------- */

/** Kestrel's window inside its 1872×1270 still and its 1920-wide recording. */
const K_STILL = { x: 0, y: 0, w: 1872, h: 1270, sw: 1872, sh: 1270 }
const K_CLIP = { x: 325, y: 205, w: 1253, h: 850, sw: 1920, sh: 1074 }

export function KestrelPoster({ live }: PosterProps) {
  const crop = live ? K_CLIP : K_STILL
  const w = 1030
  const scale = w / crop.w
  const h = crop.h * scale
  return (
    <AbsoluteFill style={{ background: '#050506', overflow: 'hidden' }}>
      {/* the pixel wordmark from Kestrel's own site, filling the sky */}
      <Img
        src={staticFile('cards/kestrel-wordmark.png')}
        style={{ position: 'absolute', left: -40, top: -26, width: 1680, opacity: 0.95 }}
      />
      <AbsoluteFill
        style={{ background: 'linear-gradient(180deg, transparent 30%, #050506 78%)' }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            'radial-gradient(ellipse 50% 40% at 30% 92%, #a6e3a133 0%, transparent 70%), radial-gradient(ellipse 45% 40% at 78% 95%, #f5a8c833 0%, transparent 70%)'
        }}
      />
      <div style={{ position: 'absolute', left: (POSTER_W - w) / 2, top: 250, perspective: 1800 }}>
        <div
          style={{
            width: w,
            height: h,
            position: 'relative',
            overflow: 'hidden',
            borderRadius: 18,
            transform: 'rotateX(9deg)',
            transformOrigin: '50% 100%',
            boxShadow: '0 -2px 0 1px #ffffff14, 0 50px 120px rgba(0,0,0,0.85), 0 0 120px #b48cf233'
          }}
        >
          {live ? (
            <OffthreadVideo
              src={staticFile('cards/kestrel-clip.mp4')}
              muted
              style={{
                position: 'absolute',
                left: -crop.x * scale,
                top: -crop.y * scale,
                width: crop.sw * scale,
                height: crop.sh * scale,
                maxWidth: 'none'
              }}
            />
          ) : (
            <Img
              src={staticFile('cards/kestrel-shot.png')}
              style={{ width: '100%', height: '100%', display: 'block' }}
            />
          )}
        </div>
      </div>
    </AbsoluteFill>
  )
}

/* ---------------------------------------------------------------- Rishihood website ---------- */

const CRIMSON = '#c8102e'

export function RishihoodPoster({ live }: PosterProps) {
  const screenW = 1040
  const screenH = Math.round((screenW * 9) / 16)
  return (
    <AbsoluteFill style={{ background: '#1a0508', overflow: 'hidden' }}>
      {/* the site's own campus photography, out of focus */}
      <Img
        src={staticFile('cards/rishihood-website-shot.png')}
        style={{
          ...fill,
          position: 'absolute',
          filter: 'blur(28px) saturate(1.1)',
          transform: 'scale(1.15)',
          opacity: 0.7
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(120deg, #1a0508ee 10%, ${CRIMSON}55 60%, #1a0508cc 100%)`
        }}
      />
      {/* laptop */}
      <div style={{ position: 'absolute', left: 150, top: 120 }}>
        <div
          style={{
            width: screenW + 36,
            padding: 18,
            paddingBottom: 26,
            borderRadius: '26px 26px 8px 8px',
            background: '#0d0d0f',
            boxShadow: '0 0 0 2px #2a2a2e, 0 60px 120px rgba(0,0,0,0.6)'
          }}
        >
          <div
            style={{
              width: screenW,
              height: screenH,
              overflow: 'hidden',
              borderRadius: 6,
              background: '#000'
            }}
          >
            <Shot
              src="cards/rishihood-website-shot.png"
              video={live && 'cards/rishihood-website-clip.mp4'}
              style={{ objectPosition: 'top' }}
            />
          </div>
        </div>
        <div
          style={{
            width: screenW + 200,
            height: 26,
            marginLeft: -82,
            borderRadius: '0 0 22px 22px',
            background: 'linear-gradient(180deg, #d8d8dc, #9c9ca2)',
            boxShadow: '0 18px 40px rgba(0,0,0,0.5)'
          }}
        />
      </div>
      {/* phone with the mobile site */}
      <div
        style={{
          position: 'absolute',
          left: 1150,
          top: 300,
          width: 300,
          height: 632,
          padding: 12,
          borderRadius: 48,
          background: '#0b0b0d',
          boxShadow: '0 0 0 2px #2c2c30, 0 50px 110px rgba(0,0,0,0.65)'
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 38,
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          <Img
            src={staticFile('cards/rishihood-mobile.png')}
            style={{ ...fill, objectPosition: 'top' }}
          />
          <div
            style={{
              position: 'absolute',
              top: 10,
              left: '50%',
              width: 92,
              height: 26,
              marginLeft: -46,
              borderRadius: 14,
              background: '#000'
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  )
}

/* ---------------------------------------------------------------- Rishi Pariksha ---------- */

const ROSE = '#e8577a'
/** Dashboard capture is 3024×1654 (username blurred). Tiles are crops of it, enlarged. */
const RP_W = 3024
const RP_H = 1654

function Crop({
  x,
  y,
  w,
  h,
  scale,
  style
}: {
  readonly x: number
  readonly y: number
  readonly w: number
  readonly h: number
  readonly scale: number
  readonly style: CSSProperties
}) {
  return (
    <div
      style={{
        position: 'absolute',
        width: w * scale,
        height: h * scale,
        overflow: 'hidden',
        borderRadius: 18,
        boxShadow: `0 0 0 1px #ffffff1f, 0 40px 80px rgba(0,0,0,0.65), 0 0 60px ${ROSE}22`,
        ...style
      }}
    >
      <Img
        src={staticFile('cards/rishi-pariksha-safe.png')}
        style={{
          position: 'absolute',
          left: -x * scale,
          top: -y * scale,
          width: RP_W * scale,
          height: RP_H * scale,
          maxWidth: 'none'
        }}
      />
    </div>
  )
}

export function RishiParikshaPoster(_: PosterProps) {
  const winW = 1300
  const s = winW / RP_W
  return (
    <AbsoluteFill
      style={{
        background: '#0e0a0c',
        backgroundImage: `radial-gradient(ellipse 55% 60% at 8% 0%, ${ROSE}55 0%, transparent 70%), radial-gradient(ellipse 50% 50% at 100% 100%, ${ROSE}33 0%, transparent 70%)`,
        overflow: 'hidden'
      }}
    >
      {/* the admin dashboard, bleeding off the right and bottom */}
      <div
        style={{
          position: 'absolute',
          left: 330,
          top: 150,
          width: winW,
          borderRadius: 20,
          overflow: 'hidden',
          boxShadow: '0 0 0 1px #ffffff1a, 0 60px 140px rgba(0,0,0,0.7)'
        }}
      >
        <Img
          src={staticFile('cards/rishi-pariksha-safe.png')}
          style={{ width: winW, height: RP_H * s, display: 'block' }}
        />
      </div>
      {/* three of its own tiles, brought forward */}
      <Crop x={777} y={601} w={372} h={342} scale={0.78} style={{ left: 90, top: 210 }} />
      <Crop x={1971} y={601} w={372} h={342} scale={0.78} style={{ left: 150, top: 520 }} />
      <Crop x={2024} y={1351} w={720} h={303} scale={0.72} style={{ left: 980, top: 700 }} />
    </AbsoluteFill>
  )
}

/* ---------------------------------------------------------------- shared: the Rishi Pariksha layout ---------- */

interface Layer {
  /** File in public/cards and its natural size. */
  readonly src: string
  readonly w: number
  readonly h: number
  /** Optional crop of that file, in its pixels. */
  readonly crop?: readonly [number, number, number, number]
  readonly left: number
  readonly top: number
  /** Width on the poster. */
  readonly width: number
  readonly radius?: number
}

function Plate({
  layer,
  glow,
  edge = '#ffffff1f'
}: {
  readonly layer: Layer
  readonly glow: string
  readonly edge?: string
}) {
  const [cx, cy, cw, ch] = layer.crop ?? [0, 0, layer.w, layer.h]
  const s = layer.width / cw
  return (
    <div
      style={{
        position: 'absolute',
        left: layer.left,
        top: layer.top,
        width: layer.width,
        height: ch * s,
        overflow: 'hidden',
        borderRadius: layer.radius ?? 18,
        boxShadow: `0 0 0 1px ${edge}, 0 40px 90px rgba(0,0,0,0.6), 0 0 70px ${glow}22`
      }}
    >
      <Img
        src={staticFile(`cards/${layer.src}`)}
        style={{
          position: 'absolute',
          left: -cx * s,
          top: -cy * s,
          width: layer.w * s,
          height: layer.h * s,
          maxWidth: 'none'
        }}
      />
    </div>
  )
}

/** A main screen bleeding off the right and bottom, with a few of its own pieces lifted forward. */
function BleedPoster({
  ground,
  glow,
  main,
  tiles,
  children
}: {
  readonly ground: string
  readonly glow: string
  readonly main: Layer
  readonly tiles: readonly Layer[]
  readonly children?: ReactNode
}) {
  return (
    <AbsoluteFill
      style={{
        background: ground,
        backgroundImage: `radial-gradient(ellipse 55% 60% at 8% 0%, ${glow}55 0%, transparent 70%), radial-gradient(ellipse 50% 50% at 100% 100%, ${glow}33 0%, transparent 70%)`,
        overflow: 'hidden'
      }}
    >
      <Plate layer={main} glow={glow} />
      {children}
      {tiles.map((t) => (
        <Plate key={`${t.src}-${t.left}`} layer={t} glow={glow} />
      ))}
    </AbsoluteFill>
  )
}

/* ---------------------------------------------------------------- AlgoLedger ---------- */

export function AlgoLedgerPoster(_: PosterProps) {
  return (
    <BleedPoster
      ground="#060d08"
      glow="#3fb950"
      main={{ src: 'algo-onboarding.png', w: 1800, h: 1170, left: 400, top: 150, width: 1240 }}
      tiles={[
        { src: 'algo-readme.png', w: 1082, h: 612, left: 80, top: 250, width: 560 },
        { src: 'algo-heatmap.png', w: 1076, h: 612, left: 150, top: 620, width: 520 }
      ]}
    />
  )
}

/* ---------------------------------------------------------------- BlackBox ---------- */

export function BlackBoxPoster(_: PosterProps) {
  return (
    <BleedPoster
      ground="#06201c"
      glow="#2bb39a"
      main={{
        src: 'bb-c.png',
        w: 2880,
        h: 1800,
        crop: [0, 0, 2880, 1150],
        left: 340,
        top: 210,
        width: 1300
      }}
      tiles={[
        { src: 'bb-feat-growth.png', w: 715, h: 326, left: 90, top: 230, width: 470, radius: 20 },
        { src: 'bb-org.png', w: 518, h: 505, left: 150, top: 510, width: 330, radius: 20 }
      ]}
    />
  )
}

/* ---------------------------------------------------------------- India AQI ---------- */

export function AqiPoster(_: PosterProps) {
  return (
    <BleedPoster
      ground="#121315"
      glow="#e8833a"
      main={{
        src: 'aqi-dash-1.png',
        w: 2798,
        h: 1598,
        left: 330,
        top: 160,
        width: 1300,
        radius: 16
      }}
      tiles={[
        {
          src: 'aqi-dash-3.png',
          w: 2840,
          h: 1574,
          crop: [330, 500, 1170, 470],
          left: 80,
          top: 230,
          width: 560,
          radius: 14
        },
        { src: 'aqi-wind.png', w: 640, h: 480, left: 130, top: 570, width: 400, radius: 14 }
      ]}
    />
  )
}

/* ---------------------------------------------------------------- MailSender ---------- */

/** MailSender has no screens: its poster is its own documented config, template and run. */
const MS_INK = '#7b86ff'

function Placeholder({ children }: { readonly children: ReactNode }) {
  return (
    <span
      style={{ color: '#ffffff', background: `${MS_INK}cc`, borderRadius: 6, padding: '0 6px' }}
    >
      {children}
    </span>
  )
}

export function MailSenderPoster(_: PosterProps) {
  const card: CSSProperties = {
    position: 'absolute',
    borderRadius: 18,
    overflow: 'hidden',
    boxShadow: `0 0 0 1px #ffffff1f, 0 40px 90px rgba(0,0,0,0.6), 0 0 70px ${MS_INK}22`
  }
  return (
    <AbsoluteFill
      style={{
        background: '#0c0d1c',
        backgroundImage: `radial-gradient(ellipse 55% 60% at 8% 0%, ${MS_INK}55 0%, transparent 70%), radial-gradient(ellipse 50% 50% at 100% 100%, ${MS_INK}33 0%, transparent 70%)`,
        overflow: 'hidden'
      }}
    >
      {/* the run: the script prints its config before sending */}
      <div
        style={{ ...card, left: 420, top: 150, width: 1240, height: 900, background: '#0f1020' }}
      >
        <div
          style={{
            height: 46,
            display: 'flex',
            alignItems: 'center',
            padding: '0 20px',
            background: '#171933'
          }}
        >
          <Dots />
          <div
            style={{
              flex: 1,
              textAlign: 'center',
              fontFamily: GEIST_MONO,
              fontSize: 15,
              color: '#8a90c8',
              marginRight: 52
            }}
          >
            zsh · mailsender
          </div>
        </div>
        <div
          style={{
            padding: '26px 32px 26px 230px',
            fontFamily: GEIST_MONO,
            fontSize: 21,
            lineHeight: 1.65,
            color: '#d7daf5',
            whiteSpace: 'pre'
          }}
        >
          <div>
            <span style={{ color: MS_INK }}>$ </span>python mailsender.py
          </div>
          {[
            '{',
            '  "csv_file": "csv/recipients.csv",',
            '  "template_file": "template/welcome_email.html",'
          ].map((l) => (
            <div key={l}>{l}</div>
          ))}
          <div>
            {'  "subject": "Welcome to Our Platform - '}
            <Placeholder>{'{{Name}}'}</Placeholder>
            {'",'}
          </div>
          {[
            '  "log_file": "logs/campaign_log.txt",',
            '  "retry_count": 3,',
            '  "send_time": "2025-12-15 10:00:00"',
            '}'
          ].map((l) => (
            <div key={l}>{l}</div>
          ))}
        </div>
      </div>
      {/* the template, with its placeholders */}
      <div
        style={{
          ...card,
          left: 80,
          top: 250,
          width: 520,
          background: '#f6f4ef',
          padding: '26px 30px',
          boxSizing: 'border-box'
        }}
      >
        <div style={{ fontFamily: GEIST_MONO, fontSize: 15, color: '#7a756c', marginBottom: 14 }}>
          template/welcome_email.html
        </div>
        <div
          style={{
            fontFamily: GEIST_MONO,
            fontSize: 19,
            lineHeight: 1.75,
            color: '#2a2724',
            whiteSpace: 'pre'
          }}
        >
          <div>
            {'<h1>Hello '}
            <Placeholder>{'{{Name}}'}</Placeholder>
            {'</h1>'}
          </div>
          <div>{'<p>Welcome to our service!</p>'}</div>
          <div>
            {'<p>Your email: '}
            <Placeholder>{'{{Email}}'}</Placeholder>
            {'</p>'}
          </div>
        </div>
      </div>
      {/* every row of the CSV gets its own copy: three letters fanned out */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            ...card,
            left: 140 + i * 26,
            top: 600 + i * 22,
            width: 440,
            height: 230,
            background: '#ffffff',
            transform: `rotate(${(i - 1) * 4}deg)`,
            padding: 26,
            boxSizing: 'border-box'
          }}
        >
          <div style={{ fontFamily: SANS, fontSize: 15, color: '#8a857c' }}>Subject</div>
          <div
            style={{
              fontFamily: SANS,
              fontSize: 21,
              fontWeight: 600,
              color: '#2a2724',
              marginTop: 4
            }}
          >
            Welcome to Our Platform - <Placeholder>{'{{Name}}'}</Placeholder>
          </div>
          <div
            style={{
              marginTop: 22,
              height: 10,
              width: '80%',
              borderRadius: 5,
              background: '#ece9e3'
            }}
          />
          <div
            style={{
              marginTop: 10,
              height: 10,
              width: '62%',
              borderRadius: 5,
              background: '#ece9e3'
            }}
          />
        </div>
      ))}
    </AbsoluteFill>
  )
}
